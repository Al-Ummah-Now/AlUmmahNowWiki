/**
 * A strict YAML subset for help frontmatter and help/_meta files. Dependency-free on purpose: the
 * wiki has no package install, and a small known grammar gives writers clear errors instead of
 * YAML's surprises (`no` becoming false, `1.10` becoming 1.1).
 *
 * Supported:
 *   key: scalar                 "double", 'single', plain text, null, true, false, integers
 *   key: [a, "b", 3]            a flow list of scalars
 *   key: { a: 1, b: "x" }       a flow map of scalars (may span lines until the braces close)
 *   key:                        followed by a more indented block:
 *     - item                    a list (items are scalars, flow maps or block maps)
 *     - id: x                   a list item that is a block map
 *       other: y
 *     sub: value                or a nested map
 *   # comments, on their own line or after a value
 *
 * Anything else (anchors, tags, multi-line plain strings, `|` blocks) is an error with its line.
 */

export class YamlError extends Error {
  constructor(message, line) {
    super(line ? `line ${line}: ${message}` : message);
    this.line = line;
  }
}

/** Strips a trailing comment that is outside quotes. */
function stripComment(s) {
  let quote = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      if (c === '\\' && quote === '"') i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    else if (c === '#' && (i === 0 || /\s/.test(s[i - 1]))) return s.slice(0, i).trimEnd();
  }
  return s.trimEnd();
}

function parseScalar(raw, line) {
  const s = raw.trim();
  if (s === '' || s === 'null' || s === '~') return null;
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (/^-?\d+$/.test(s)) return Number(s);
  if (s.startsWith('"')) {
    if (!s.endsWith('"') || s.length < 2) throw new YamlError(`unclosed "string": ${s}`, line);
    try {
      return JSON.parse(s);
    } catch {
      throw new YamlError(`bad "string": ${s}`, line);
    }
  }
  if (s.startsWith("'")) {
    if (!s.endsWith("'") || s.length < 2) throw new YamlError(`unclosed 'string': ${s}`, line);
    return s.slice(1, -1).replace(/''/g, "'");
  }
  if (/^[&*!|>%@`]/.test(s)) throw new YamlError(`unsupported YAML: ${s} (quote the text)`, line);
  if (/^[[{]/.test(s)) throw new YamlError(`a list or map is not allowed here: ${s}`, line);
  if (/:\s/.test(s)) throw new YamlError(`text with ": " must be quoted: ${s}`, line);
  return s;
}

/** Splits a flow body on top-level commas, honoring quotes. */
function splitFlow(body, line) {
  const parts = [];
  let cur = '';
  let quote = null;
  let depth = 0;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (quote) {
      cur += c;
      if (c === '\\' && quote === '"') cur += body[++i] ?? '';
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    if (c === '[' || c === '{') depth++;
    if (c === ']' || c === '}') depth--;
    if (c === ',' && depth === 0) {
      parts.push(cur);
      cur = '';
      continue;
    }
    cur += c;
  }
  if (quote) throw new YamlError('unclosed quote in a flow value', line);
  if (cur.trim() !== '') parts.push(cur);
  return parts.map((p) => p.trim()).filter((p) => p !== '');
}

function parseFlowValue(s, line) {
  const t = s.trim();
  if (t.startsWith('[')) {
    if (!t.endsWith(']')) throw new YamlError(`unclosed [list]: ${t}`, line);
    return splitFlow(t.slice(1, -1), line).map((p) => {
      if (/^[[{]/.test(p)) throw new YamlError('nested lists or maps inside [ ] are not supported', line);
      return parseScalar(p, line);
    });
  }
  if (t.startsWith('{')) {
    if (!t.endsWith('}')) throw new YamlError(`unclosed {map}: ${t}`, line);
    const out = {};
    for (const p of splitFlow(t.slice(1, -1), line)) {
      const m = p.match(/^([A-Za-z0-9_.-]+)\s*:\s*([\s\S]*)$/);
      if (!m) throw new YamlError(`bad map entry: ${p}`, line);
      if (m[1] in out) throw new YamlError(`duplicate key "${m[1]}"`, line);
      if (/^[[{]/.test(m[2].trim())) out[m[1]] = parseFlowValue(m[2], line);
      else out[m[1]] = parseScalar(m[2], line);
    }
    return out;
  }
  return parseScalar(t, line);
}

function balance(s) {
  let d = 0;
  let quote = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      if (c === '\\' && quote === '"') i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    else if (c === '{' || c === '[') d++;
    else if (c === '}' || c === ']') d--;
  }
  return d;
}

/** Pre-processes lines: drops blanks and comments, joins multi-line flow values, records indent. */
function tokenize(text, firstLine) {
  const raw = text.replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  for (let i = 0; i < raw.length; i++) {
    const lineNo = firstLine + i;
    if (/\t/.test(raw[i].match(/^\s*/)[0])) throw new YamlError('use spaces, not tabs, to indent', lineNo);
    let s = stripComment(raw[i]);
    if (s.trim() === '') continue;
    const indent = s.match(/^ */)[0].length;
    s = s.trim();
    let d = balance(s);
    while (d > 0 && i + 1 < raw.length) {
      i++;
      const next = stripComment(raw[i]).trim();
      s += ' ' + next;
      d = balance(s);
    }
    if (d !== 0) throw new YamlError('unbalanced brackets', lineNo);
    out.push({ indent, text: s, line: lineNo });
  }
  return out;
}

function parseBlock(tokens, pos, indent) {
  const first = tokens[pos];
  if (first.text.startsWith('- ') || first.text === '-') return parseList(tokens, pos, indent);
  return parseMap(tokens, pos, indent);
}

function parseMap(tokens, pos, indent, seed) {
  const out = seed ?? {};
  let i = pos;
  while (i < tokens.length && tokens[i].indent === indent) {
    const tk = tokens[i];
    if (tk.text.startsWith('- ')) throw new YamlError('a list item where a key was expected', tk.line);
    const m = tk.text.match(/^([A-Za-z0-9_.-]+)\s*:(?:\s+([\s\S]*))?$/);
    if (!m) throw new YamlError(`expected "key: value", got: ${tk.text}`, tk.line);
    const key = m[1];
    if (key in out) throw new YamlError(`duplicate key "${key}"`, tk.line);
    const rest = (m[2] ?? '').trim();
    i++;
    if (rest !== '') {
      out[key] = parseFlowValue(rest, tk.line);
    } else if (i < tokens.length && tokens[i].indent > indent) {
      const [val, next] = parseBlock(tokens, i, tokens[i].indent);
      out[key] = val;
      i = next;
    } else if (i < tokens.length && tokens[i].indent === indent && tokens[i].text.startsWith('- ')) {
      // A list at the same indent as its key (allowed by YAML, common by hand)
      const [val, next] = parseList(tokens, i, indent);
      out[key] = val;
      i = next;
    } else {
      out[key] = null;
    }
  }
  if (i < tokens.length && tokens[i].indent > indent) throw new YamlError('unexpected indent', tokens[i].line);
  return [out, i];
}

function parseList(tokens, pos, indent) {
  const out = [];
  let i = pos;
  while (i < tokens.length && tokens[i].indent === indent && (tokens[i].text.startsWith('- ') || tokens[i].text === '-')) {
    const tk = tokens[i];
    const rest = tk.text === '-' ? '' : tk.text.slice(2).trim();
    i++;
    if (rest === '') {
      if (i < tokens.length && tokens[i].indent > indent) {
        const [val, next] = parseBlock(tokens, i, tokens[i].indent);
        out.push(val);
        i = next;
      } else out.push(null);
      continue;
    }
    const km = rest.match(/^([A-Za-z0-9_.-]+)\s*:(?:\s+([\s\S]*))?$/);
    if (km && !/^["'{[]/.test(rest)) {
      // "- key: value" starts a block map whose other keys are indented under it
      const itemIndent = indent + 2;
      const first = { indent: itemIndent, text: rest, line: tk.line };
      const sub = [first];
      while (i < tokens.length && tokens[i].indent >= itemIndent) sub.push(tokens[i++]);
      const [val, next] = parseMap(sub, 0, itemIndent);
      if (next !== sub.length) throw new YamlError('bad indentation in a list item', sub[next].line);
      out.push(val);
      continue;
    }
    out.push(parseFlowValue(rest, tk.line));
  }
  return [out, i];
}

/** Parses the YAML subset. `firstLine` numbers errors from the file's real line. */
export function parseYaml(text, firstLine = 1) {
  const tokens = tokenize(text, firstLine);
  if (!tokens.length) return {};
  if (tokens[0].indent !== 0) throw new YamlError('the first key must not be indented', tokens[0].line);
  const [val, next] = parseMap(tokens, 0, 0);
  if (next !== tokens.length) throw new YamlError('unexpected content', tokens[next].line);
  return val;
}

/** Splits `---` frontmatter from a Markdown file. */
export function splitFrontmatter(text) {
  const src = text.replace(/\r\n?/g, '\n');
  if (!src.startsWith('---\n')) throw new YamlError('a help page starts with --- frontmatter', 1);
  const end = src.indexOf('\n---', 4);
  if (end < 0) throw new YamlError('the frontmatter has no closing ---', 1);
  const yaml = src.slice(4, end + 1);
  const after = src.slice(end + 4);
  const nl = after.indexOf('\n');
  const body = nl < 0 ? '' : after.slice(nl + 1);
  const bodyLine = src.slice(0, end + 4).split('\n').length + 1;
  return { data: parseYaml(yaml, 2), body, bodyLine };
}
