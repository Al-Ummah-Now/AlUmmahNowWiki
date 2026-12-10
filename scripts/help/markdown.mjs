/**
 * The Markdown subset help pages are written in, parsed to a small JSON tree the admin renders
 * with its own components. The admin never renders HTML from the wiki, so nothing a page says can
 * run in the admin. Everything outside the subset is an error with its line, so a page that passes
 * the check renders the same in the admin as on GitHub.
 *
 * Blocks: `## Heading {#anchor}` and `### Heading {#anchor}` (anchors are required and are the
 * same in English and Arabic), paragraphs, `-`/`*` and `1.` lists (one nested level), `>` quotes,
 * GitHub alerts (`> [!NOTE]`, TIP, IMPORTANT, WARNING, CAUTION), tables and fenced code.
 * Inline: **bold**, *italic*, `code`, [links](target), [^reference-id] and [Badge text](badge:tone).
 * Not allowed: `#` titles (the title is in the frontmatter), images (pictures come from the
 * frontmatter `screenshots`), raw HTML and footnote definitions (references are in the frontmatter).
 */

export class MarkdownError extends Error {
  constructor(message, line) {
    super(`line ${line}: ${message}`);
    this.line = line;
  }
}

export const ALERTS = { NOTE: 'note', TIP: 'tip', IMPORTANT: 'important', WARNING: 'warning', CAUTION: 'caution' };
export const BADGE_TONES = ['neutral', 'info', 'success', 'warning', 'danger'];

const HEADING = /^(#{1,6})\s+(.*?)\s*(?:\{#([^}\s]*)\})?\s*$/;
const ANCHOR = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UL = /^(\s*)[-*]\s+(.*)$/;
const OL = /^(\s*)(\d+)[.)]\s+(.*)$/;
const FENCE = /^```\s*([A-Za-z0-9_-]*)\s*$/;
const BLOCK_HTML = /^\s*<([A-Za-z/]|[!?])/;
const TABLE_SEP = /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;

function merge(nodes) {
  const out = [];
  for (const n of nodes) {
    if (typeof n === 'string' && typeof out[out.length - 1] === 'string') out[out.length - 1] += n;
    else if (n !== '') out.push(n);
  }
  return out;
}

/** Finds the closing `]` for a `[` at `start`, honoring nesting and code spans. */
function closeBracket(s, start) {
  let depth = 0;
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (c === '\\') {
      i++;
      continue;
    }
    if (c === '`') {
      const end = s.indexOf('`', i + 1);
      if (end < 0) return -1;
      i = end;
      continue;
    }
    if (c === '[') depth++;
    else if (c === ']') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/** Inline Markdown to nodes: strings, {t:'b'|'i', c}, {t:'code', v}, {t:'link', href, c}, {t:'ref', id}, {t:'badge', tone, c}. */
export function parseInline(s, line) {
  const out = [];
  let text = '';
  const flush = () => {
    if (text) out.push(text);
    text = '';
  };
  for (let i = 0; i < s.length; ) {
    const c = s[i];
    if (c === '\\' && i + 1 < s.length && /[\\`*_[\]()#{}<>!|-]/.test(s[i + 1])) {
      text += s[i + 1];
      i += 2;
      continue;
    }
    if (c === '<' && /^<(\/?[A-Za-z]|[!?])/.test(s.slice(i))) throw new MarkdownError(`raw HTML is not allowed: ${s.slice(i, i + 20)}`, line);
    if (c === '!' && s[i + 1] === '[') throw new MarkdownError('images are not allowed in the text; list pictures under "screenshots" in the frontmatter', line);
    if (c === '`') {
      const end = s.indexOf('`', i + 1);
      if (end < 0) throw new MarkdownError('unclosed `code`', line);
      const v = s.slice(i + 1, end);
      // `[Label](badge:tone)` in backticks shows as code, not as a badge
      if (/^\[[^\]]+\]\(badge:/.test(v)) throw new MarkdownError(`a badge in backticks shows as code: write ${v} without the backticks`, line);
      flush();
      out.push({ t: 'code', v });
      i = end + 1;
      continue;
    }
    if (c === '*' && s[i + 1] === '*') {
      const end = s.indexOf('**', i + 2);
      if (end < 0) throw new MarkdownError('unclosed **bold**', line);
      flush();
      out.push({ t: 'b', c: parseInline(s.slice(i + 2, end), line) });
      i = end + 2;
      continue;
    }
    if ((c === '*' || c === '_') && s[i + 1] && !/\s/.test(s[i + 1]) && (c === '*' || i === 0 || /[\s(«"“]/.test(s[i - 1]))) {
      let end = -1;
      for (let j = i + 1; j < s.length; j++) {
        if (s[j] === '\\') {
          j++;
          continue;
        }
        if (s[j] === c && !/\s/.test(s[j - 1]) && (c === '*' ? s[j + 1] !== '*' : !/[\p{L}\p{N}]/u.test(s[j + 1] ?? ''))) {
          end = j;
          break;
        }
      }
      if (end > 0) {
        flush();
        out.push({ t: 'i', c: parseInline(s.slice(i + 1, end), line) });
        i = end + 1;
        continue;
      }
    }
    if (c === '[') {
      const close = closeBracket(s, i);
      if (close > 0 && s[i + 1] === '^') {
        const id = s.slice(i + 2, close);
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new MarkdownError(`bad reference id [^${id}]`, line);
        if (s[close + 1] === ':') throw new MarkdownError('footnote definitions are not allowed; references go in the frontmatter', line);
        flush();
        out.push({ t: 'ref', id });
        i = close + 1;
        continue;
      }
      if (close > 0 && s[close + 1] === '(') {
        let depth = 0;
        let end = -1;
        for (let j = close + 1; j < s.length; j++) {
          if (s[j] === '(') depth++;
          else if (s[j] === ')') {
            depth--;
            if (depth === 0) {
              end = j;
              break;
            }
          }
        }
        if (end < 0) throw new MarkdownError('unclosed link target (…)', line);
        const href = s.slice(close + 2, end).trim();
        if (!href || /\s/.test(href)) throw new MarkdownError(`bad link target "${href}"`, line);
        const label = parseInline(s.slice(i + 1, close), line);
        flush();
        if (href.startsWith('badge:')) {
          const tone = href.slice(6);
          if (!BADGE_TONES.includes(tone)) throw new MarkdownError(`badge tone must be one of ${BADGE_TONES.join(', ')}`, line);
          out.push({ t: 'badge', tone, c: label });
        } else out.push({ t: 'link', href, c: label });
        i = end + 1;
        continue;
      }
    }
    text += c;
    i++;
  }
  flush();
  return merge(out);
}

/** Plain text of inline nodes (for search, outlines and length checks). */
export function inlineText(nodes) {
  return (nodes ?? [])
    .map((n) => {
      if (typeof n === 'string') return n;
      if (n.t === 'code') return n.v;
      if (n.t === 'ref') return '';
      return inlineText(n.c);
    })
    .join('');
}

function splitRow(row) {
  let r = row.trim();
  if (r.startsWith('|')) r = r.slice(1);
  if (r.endsWith('|') && !r.endsWith('\\|')) r = r.slice(0, -1);
  const cells = [];
  let cur = '';
  let code = false;
  for (let i = 0; i < r.length; i++) {
    const c = r[i];
    if (c === '\\' && r[i + 1] === '|') {
      cur += '|';
      i++;
      continue;
    }
    if (c === '`') code = !code;
    if (c === '|' && !code) {
      cells.push(cur.trim());
      cur = '';
      continue;
    }
    cur += c;
  }
  cells.push(cur.trim());
  return cells;
}

/**
 * Parses a page body. `firstLine` is the body's line in the file, so errors point at the file.
 * Returns the block tree.
 */
export function parseMarkdown(body, firstLine = 1) {
  const lines = body.replace(/\r\n?/g, '\n').split('\n');
  let i = 0;
  const ln = () => firstLine + i;

  function parseBlocks(stop) {
    const blocks = [];
    while (i < lines.length) {
      const raw = lines[i];
      if (stop && stop(raw)) break;
      const before = i;
      parseBlock(raw, blocks);
      // Every block consumes at least one line; one that did not would loop for ever
      if (i === before) throw new MarkdownError(`could not read this line: ${raw.slice(0, 40)}`, ln());
    }
    return blocks;
  }

  function parseBlock(raw, blocks) {
    if (raw.trim() === '') {
      i++;
      return;
    }
    const fence = raw.match(FENCE);
    if (fence) {
      const start = ln();
      i++;
      const body = [];
      while (i < lines.length && !/^```\s*$/.test(lines[i])) body.push(lines[i++]);
      if (i >= lines.length) throw new MarkdownError('unclosed ``` code block', start);
      i++;
      blocks.push({ t: 'codeblock', lang: fence[1] || null, v: body.join('\n') });
      return;
    }
    const h = raw.match(HEADING);
    if (h) {
      const level = h[1].length;
      if (level === 1) throw new MarkdownError('no # title: the title is in the frontmatter; start sections with ##', ln());
      if (level > 3) throw new MarkdownError('use ## and ### only', ln());
      const anchor = h[3];
      if (anchor === undefined) throw new MarkdownError(`the heading "${h[2]}" needs an anchor: ${h[1]} ${h[2]} {#some-anchor}`, ln());
      if (!ANCHOR.test(anchor)) throw new MarkdownError(`anchor {#${anchor}} must be lower-case words joined by -`, ln());
      blocks.push({ t: 'h', level, id: anchor, c: parseInline(h[2], ln()), line: ln() });
      i++;
      return;
    }
    if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(raw)) throw new MarkdownError('horizontal rules are not allowed', ln());
    if (BLOCK_HTML.test(raw)) throw new MarkdownError('raw HTML is not allowed', ln());
    if (/^\s*\[\^[^\]]+\]:/.test(raw)) throw new MarkdownError('footnote definitions are not allowed; references go in the frontmatter', ln());
    if (/^\s*>/.test(raw)) {
      const start = ln();
      const inner = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) inner.push(lines[i++].replace(/^\s*> ?/, ''));
      let kind = null;
      const alert = inner[0]?.match(/^\[!([A-Z]+)\]\s*$/);
      if (alert) {
        kind = ALERTS[alert[1]];
        if (!kind) throw new MarkdownError(`unknown alert [!${alert[1]}]; use ${Object.keys(ALERTS).join(', ')}`, start);
        inner.shift();
      }
      const children = parseMarkdown(inner.join('\n'), start + (alert ? 1 : 0));
      if (children.some((b) => b.t === 'h')) throw new MarkdownError('no headings inside a quote', start);
      blocks.push(kind ? { t: 'callout', kind, c: children } : { t: 'quote', c: children });
      return;
    }
    if (/^\s*\|/.test(raw) && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1])) {
      const start = ln();
      const head = splitRow(raw).map((c) => parseInline(c, start));
      const align = splitRow(lines[i + 1]).map((c) => (c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'end' : null));
      if (align.length !== head.length) throw new MarkdownError('the table separator has a different number of columns', start + 1);
      i += 2;
      const rows = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) {
        const cells = splitRow(lines[i]);
        if (cells.length !== head.length) throw new MarkdownError(`this row has ${cells.length} cells; the header has ${head.length}`, ln());
        rows.push(cells.map((c) => parseInline(c, ln())));
        i++;
      }
      blocks.push({ t: 'table', align, head, rows });
      return;
    }
    if (/^\s*\|/.test(raw)) throw new MarkdownError('a line that starts with | must be a table: a header row, then a separator row like |---|---|', ln());
    const li = raw.match(UL) ?? raw.match(OL);
    if (li) {
      if (li[1].length) throw new MarkdownError('a list starts at the left margin (nested items are indented under an item)', ln());
      blocks.push(parseList(0));
      return;
    }
    if (/^\s+\S/.test(raw) && /^ {4,}/.test(raw)) throw new MarkdownError('indented code blocks are not allowed; use ``` fences', ln());
    // Paragraph: until a blank line or another block starts
    const start = ln();
    const para = [];
    while (i < lines.length) {
      const l = lines[i];
      if (para.length && (l.trim() === '' || HEADING.test(l) || FENCE.test(l) || /^\s*>/.test(l) || UL.test(l) || OL.test(l) || /^\s*\|/.test(l) || BLOCK_HTML.test(l))) break;
      if (!para.length && l.trim() === '') break;
      para.push(l.trim());
      i++;
    }
    blocks.push({ t: 'p', c: parseInline(para.join(' '), start) });
  }

  function parseList(indent) {
    const first = lines[i];
    const ordered = !UL.test(first) && OL.test(first);
    const start = ordered ? Number(first.match(OL)[2]) : null;
    const items = [];
    while (i < lines.length) {
      const l = lines[i];
      const m = ordered ? l.match(OL) : l.match(UL);
      if (!m || m[1].length !== indent) break;
      const at = ln();
      const text = [ordered ? m[3] : m[2]];
      i++;
      let sub = null;
      while (i < lines.length) {
        const next = lines[i];
        if (next.trim() === '') {
          // A blank line ends the list unless the next item continues it
          const after = lines[i + 1] ?? '';
          const am = after.match(ordered ? OL : UL);
          if (am && am[1].length === indent) {
            i++;
            break;
          }
          break;
        }
        const nm = next.match(UL) ?? next.match(OL);
        if (nm && nm[1].length > indent) {
          if (sub) throw new MarkdownError('one nested list per item', ln());
          if (indent > 0) throw new MarkdownError('lists nest one level only', ln());
          sub = parseList(nm[1].length);
          continue;
        }
        if (nm) break;
        if (/^\s+\S/.test(next) && !sub) {
          text.push(next.trim());
          i++;
          continue;
        }
        break;
      }
      const item = { c: parseInline(text.join(' '), at) };
      if (sub) item.sub = sub;
      items.push(item);
    }
    return ordered ? { t: 'ol', start, items } : { t: 'ul', items };
  }

  return parseBlocks(null);
}

/** Walks every inline node in a block tree. */
export function walkInline(blocks, fn) {
  const visit = (nodes) => {
    for (const n of nodes ?? []) {
      if (typeof n === 'string') continue;
      fn(n);
      if (n.c) visit(n.c);
    }
  };
  for (const b of blocks) {
    if (b.t === 'h' || b.t === 'p') visit(b.c);
    else if (b.t === 'ul' || b.t === 'ol') {
      for (const it of b.items) {
        visit(it.c);
        if (it.sub) walkInline([it.sub], fn);
      }
    } else if (b.t === 'quote' || b.t === 'callout') walkInline(b.c, fn);
    else if (b.t === 'table') {
      b.head.forEach(visit);
      b.rows.forEach((r) => r.forEach(visit));
    }
  }
}

/** Every text string a reader sees in a block tree, for the Arabic rules (code is left out). */
export function visibleTexts(blocks) {
  const out = [];
  const visit = (nodes) => {
    for (const n of nodes ?? []) {
      if (typeof n === 'string') out.push(n);
      else if (n.t !== 'code' && n.c) visit(n.c);
    }
  };
  for (const b of blocks) {
    if (b.t === 'h' || b.t === 'p') visit(b.c);
    else if (b.t === 'ul' || b.t === 'ol') {
      for (const it of b.items) {
        visit(it.c);
        if (it.sub) out.push(...visibleTexts([it.sub]));
      }
    } else if (b.t === 'quote' || b.t === 'callout') out.push(...visibleTexts(b.c));
    else if (b.t === 'table') {
      b.head.forEach(visit);
      b.rows.forEach((r) => r.forEach(visit));
    }
  }
  return out;
}
