/**
 * Admin help (help/<app>/{en,ar}/…): loading, the checks and the build. Dependency-free; used by
 * check.mjs (every pull request) and build.mjs (every push to main, which publishes help-dist).
 * The rules are in help/README.md.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, posix, relative } from 'node:path';
import { inlineText, parseInline, parseMarkdown, visibleTexts, walkInline } from './markdown.mjs';
import { parseYaml, splitFrontmatter } from './yaml.mjs';

export const LOCALES = ['en', 'ar'];
export const KINDS = ['page', 'task', 'runbook', 'glossary', 'guide', 'whats-new'];
/** Kinds that must show the admin page they explain (owner decision 2026-12-09: pictures on every page article and task guide). */
export const PICTURE_KINDS = ['page', 'task'];
export const TIP_KINDS = ['card', 'setting', 'badge', 'chart', 'progress', 'field'];
export const PICTURE_VARIANTS = ['en', 'ar'].flatMap((l) => ['desktop', 'phone'].flatMap((d) => ['dark', 'light'].map((s) => `${l}.${d}.${s}`)));
export const TIP_MAX = 220;
export const SUMMARY_MAX = 240;
export const CAUTION_MAX = 130;
export const SCHEMA = 1;

const ID = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:\.[a-z0-9][A-Za-z0-9]*(?:-[a-z0-9]+)*)*$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Text fields an Arabic page writes itself; every other frontmatter field comes from the English page. */
const TEXT_FIELDS = ['title', 'short', 'summary'];
const STRUCTURE_FIELDS = ['kind', 'area', 'route', 'roles', 'feature', 'job', 'parent', 'order', 'aliases', 'see_also', 'badges'];
const KNOWN_FIELDS = ['id', ...TEXT_FIELDS, ...STRUCTURE_FIELDS, 'tips', 'references', 'screenshots'];

// ── Arabic rules (guides/numbers-and-dates.md, the glossary's «مرئي / مرئيات») ────────────────────

/** 0–9 a reader would see in Arabic text: not in a URL or a Latin word like OAuth2, R2 or AES-256. */
export function latinDigits(text) {
  const stripped = text.replace(/https?:\/\/\S+/g, ' ').replace(/[A-Za-z][A-Za-z0-9._:/-]*/g, ' ');
  return stripped.match(/[0-9]+/g) ?? [];
}

/** Problems with one Arabic string a reader sees (code spans are already left out). */
export function arabicProblems(text) {
  const out = [];
  const digits = latinDigits(text);
  if (digits.length) out.push(`0–9 in Arabic (${digits.join(', ')}): write ٠–٩`);
  if (/٬/.test(text) || /[٠-٩][,،][٠-٩]{3}(?![٠-٩])/.test(text)) out.push('a grouped number: Arabic numbers are never grouped (١٤١٢, not ١٬٤١٢)');
  if (/·/.test(text)) out.push('«·» between values: separate them with «،»');
  if (/في?ديو/.test(text)) out.push('«فيديو»: the word for video is «مرئي / مرئيات»');
  if (LATIN_COMMA_AFTER_ARABIC.test(text)) out.push(LATIN_COMMA_MESSAGE);
  return out;
}

const LATIN_COMMA_AFTER_ARABIC = /[\u0600-\u06FF][^\S\n]*[»"”)\]]*[^\S\n]*,/;
const LATIN_COMMA_MESSAGE = 'a Latin comma after Arabic text: use «،»';

// ── Links and paths ───────────────────────────────────────────────────────────────────────────────

/** A path on the admin: /costs, /help/costs/overview#budget. Never //host, a backslash, spaces or control characters. */
export function isAdminPath(path) {
  return typeof path === 'string' && /^\/(?!\/)/.test(path) && !/[\\\s\u0000-\u001f\u007f]/.test(path);
}

/** An outside page the admin may link to: https, a dotted host name, no user name or password. */
export function externalUrlProblem(url) {
  if (typeof url !== 'string' || /[\s\u0000-\u001f\u007f\\]/.test(url)) return 'must be an https:// link with no spaces';
  let u;
  try {
    u = new URL(url);
  } catch {
    return 'is not a valid link';
  }
  if (u.protocol !== 'https:') return 'must be an https:// link';
  if (u.username || u.password) return 'must not carry a user name or password';
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(u.hostname)) return 'must name a host like example.com';
  return null;
}

// ── Loading ───────────────────────────────────────────────────────────────────────────────────────

function walkMd(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walkMd(p, out);
    else if (name.endsWith('.md')) out.push(p);
  }
  return out;
}

export function loadMeta(root) {
  const read = (name) => parseYaml(readFileSync(join(root, 'help/_meta', name), 'utf8'));
  return { areas: read('areas.yml'), providers: read('providers.yml'), roles: read('roles.yml') };
}

/** The apps with help: every folder of help/ with en and ar inside. */
export function listApps(root) {
  const dir = join(root, 'help');
  return readdirSync(dir)
    .filter((n) => !n.startsWith('_') && statSync(join(dir, n)).isDirectory() && existsSync(join(dir, n, 'en')))
    .sort();
}

/** Reads every page of an app in both languages. Parse errors become problems, not exceptions. */
export function loadApp(root, app) {
  const problems = [];
  const pages = { en: new Map(), ar: new Map() };
  for (const locale of LOCALES) {
    const base = join(root, 'help', app, locale);
    for (const abs of walkMd(base)) {
      const file = relative(root, abs).split('\\').join('/');
      const rel = relative(base, abs).split('\\').join('/');
      try {
        const { data, body, bodyLine } = splitFrontmatter(readFileSync(abs, 'utf8'));
        const blocks = parseMarkdown(body, bodyLine);
        pages[locale].set(rel, { file, rel, locale, data, blocks });
      } catch (e) {
        problems.push({ file, line: e.line, message: e.message.replace(/^line \d+: /, '') });
      }
    }
  }
  return { app, pages, problems };
}

// ── Checks ────────────────────────────────────────────────────────────────────────────────────────

const isText = (v) => typeof v === 'string' && v.trim() !== '';

function headingsOf(blocks) {
  return blocks.filter((b) => b.t === 'h').map((b) => ({ id: b.id, level: b.level, text: inlineText(b.c), line: b.line }));
}

/** Resolves a link target written in `fromRel` to a page and anchor, or an admin or web link. */
export function resolveLink(href, fromRel, byPath) {
  if (/^https?:/i.test(href)) {
    const bad = externalUrlProblem(href);
    return bad ? { error: `link "${href}" ${bad}` } : { to: 'external', url: href };
  }
  if (href.startsWith('admin:')) {
    const path = href.slice(6);
    if (!isAdminPath(path)) return { error: `admin links look like admin:/costs (one leading /, no spaces or backslashes), not ${href}` };
    return { to: 'admin', path };
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return { error: `link "${href}": only https://, admin:/ and help page links are allowed` };
  if (href.startsWith('#')) return { to: 'page', rel: fromRel, anchor: href.slice(1) };
  const [path, anchor] = href.split('#');
  if (!path.endsWith('.md')) return { error: `link "${href}": link to another help page (…/page.md), an admin page (admin:/path) or an https:// page` };
  const target = posix.normalize(posix.join(posix.dirname(fromRel), path));
  if (target.startsWith('..')) return { error: `link "${href}" leaves this app's help; only help pages reach the admin` };
  if (!byPath.has(target)) return { error: `link "${href}": no page ${target}` };
  return { to: 'page', rel: target, anchor: anchor ?? null };
}

function checkPage(page, meta, ctx, p) {
  const { data, blocks, locale } = page;
  const en = locale === 'en' ? null : ctx.pages.en.get(page.rel);
  for (const k of Object.keys(data)) if (!KNOWN_FIELDS.includes(k)) p(page, `unknown frontmatter field "${k}"`);
  if (typeof data.id !== 'string' || !ID.test(data.id)) p(page, 'id must be dotted lower-case words, like costs.overview');
  for (const k of ['title', 'summary']) if (!isText(data[k])) p(page, `${k} is required`);
  if (data.short !== undefined && !isText(data.short)) p(page, 'short must be text');
  if (isText(data.summary) && data.summary.length > SUMMARY_MAX) p(page, `summary is ${data.summary.length} characters; at most ${SUMMARY_MAX}`);

  const s = en ? { ...data, ...pick(en.data, STRUCTURE_FIELDS) } : data;
  if (en) {
    if (data.id !== en.data.id) p(page, `id "${data.id}" differs from the English page's "${en.data.id}"`);
    for (const k of STRUCTURE_FIELDS) if (k in data && JSON.stringify(data[k]) !== JSON.stringify(en.data[k])) p(page, `${k} differs from the English page; leave it out of the Arabic page (it comes from English)`);
  } else {
    if (!KINDS.includes(data.kind)) p(page, `kind must be one of ${KINDS.join(', ')}`);
    if (!meta.areaIds.has(data.area)) p(page, `area "${data.area}" is not in help/_meta/areas.yml`);
    if (!Array.isArray(data.roles) || !data.roles.length || data.roles.some((r) => !meta.roleIds.has(r))) p(page, `roles must list who can use the page: ${[...meta.roleIds].join(', ')}`);
    if (data.feature !== undefined && data.feature !== null && !(typeof data.feature === 'string' && SLUG.test(data.feature.replace(/[A-Z]/g, (c) => c.toLowerCase())))) p(page, 'feature is a feature switch id, or null');
    if (['page', 'task'].includes(data.kind) && !isAdminPath(data.route)) p(page, `a ${data.kind} names the admin page it explains: route: /path`);
    else if (data.route !== undefined && data.route !== null && !isAdminPath(data.route)) p(page, 'route is a path on the admin: one leading /, no spaces or backslashes');
    if (data.kind === 'runbook' && !(typeof data.job === 'string' && ID.test(data.job))) p(page, 'a runbook names its job: job: costs.collector');
    if (data.kind !== 'runbook' && data.job !== undefined && data.job !== null) p(page, 'only runbooks have a job');
    if (data.kind === 'glossary' && !data.id.startsWith('term.')) p(page, 'glossary ids start with term.');
    if (data.kind === 'runbook' && !data.id.startsWith('job.')) p(page, 'runbook ids start with job.');
    if (data.kind === 'task' && !data.id.startsWith('task.')) p(page, 'task ids start with task.');
    if (data.order !== undefined && !Number.isInteger(data.order)) p(page, 'order is a whole number');
    for (const k of ['aliases', 'see_also', 'badges']) {
      if (data[k] === undefined) continue;
      if (!Array.isArray(data[k]) || data[k].some((x) => typeof x !== 'string' || !ID.test(x))) p(page, `${k} is a list of help ids`);
    }
    if (data.badges !== undefined && data.kind !== 'glossary') p(page, 'only glossary pages list badges');
    for (const b of data.badges ?? []) if (!b.startsWith('badge.')) p(page, `badge ids start with badge.: ${b}`);
  }

  // Headings: unique anchors; Arabic has the same sections in the same order
  const heads = headingsOf(blocks);
  const anchors = new Set();
  for (const h of heads) {
    if (anchors.has(h.id)) p(page, `anchor {#${h.id}} is used twice`, h.line);
    anchors.add(h.id);
  }
  if (['references', 'see-also', 'what-links-here', 'live-status', 'page-info'].some((a) => anchors.has(a))) p(page, 'the anchors references, see-also, what-links-here, live-status and page-info are added by the admin; use other anchors');
  if (en) {
    const enHeads = headingsOf(en.blocks).map((h) => `${h.level}:${h.id}`).join(' ');
    const arHeads = heads.map((h) => `${h.level}:${h.id}`).join(' ');
    if (enHeads !== arHeads) p(page, `sections differ from the English page: English has [${enHeads}], Arabic has [${arHeads}]`);
  }

  // Tips: the "!" on cards, the badge, chart and progress tooltips, and settings' "?"
  if (data.tips !== undefined) {
    if (!data.tips || typeof data.tips !== 'object' || Array.isArray(data.tips)) p(page, 'tips is a map of help id → { anchor, kind, text }');
    else {
      const enTips = en?.data.tips ?? {};
      for (const [id, tip] of Object.entries(data.tips)) {
        if (!ID.test(id)) p(page, `tip id "${id}" must be a dotted help id`);
        if (!tip || typeof tip !== 'object') {
          p(page, `tip ${id} needs { anchor, text }`);
          continue;
        }
        const anchor = en ? enTips[id]?.anchor : tip.anchor;
        if (!anchors.has(anchor)) p(page, `tip ${id}: anchor "${anchor}" is not a section of this page`);
        if (!isText(tip.text)) p(page, `tip ${id} needs text`);
        else if (tip.text.length > TIP_MAX) p(page, `tip ${id} is ${tip.text.length} characters; a tooltip allows ${TIP_MAX}`);
        if (tip.caution !== undefined && !(isText(tip.caution) && tip.caution.length <= CAUTION_MAX)) p(page, `tip ${id}: caution is one line of at most ${CAUTION_MAX} characters`);
        if (!en) {
          if (!TIP_KINDS.includes(tip.kind ?? 'card')) p(page, `tip ${id}: kind must be one of ${TIP_KINDS.join(', ')}`);
          for (const k of Object.keys(tip)) if (!['anchor', 'kind', 'text', 'caution'].includes(k)) p(page, `tip ${id}: unknown field ${k}`);
        } else {
          for (const k of Object.keys(tip)) {
            if (k === 'text' || k === 'caution' || (k === 'anchor' && tip.anchor === enTips[id]?.anchor)) continue;
            p(page, `tip ${id}: the Arabic page writes only text and caution (the rest comes from English)`);
          }
          if (!!tip.caution !== !!enTips[id]?.caution) p(page, `tip ${id}: caution must be in both languages or neither`);
        }
      }
      if (en) {
        const a = Object.keys(enTips).sort().join(' ');
        const b = Object.keys(data.tips).sort().join(' ');
        if (a !== b) p(page, `tips differ from the English page: [${a}] vs [${b}]`);
      }
    }
  } else if (en?.data.tips && Object.keys(en.data.tips).length) p(page, 'the English page has tips; write them in Arabic too');

  // References, cited inline as [^id]
  const refIds = new Set();
  const refs = data.references ?? [];
  if (!Array.isArray(refs)) p(page, 'references is a list');
  else {
    const enRefs = new Map((en?.data.references ?? []).map((r) => [r.id, r]));
    for (const r of refs) {
      if (!r || typeof r !== 'object') {
        p(page, 'each reference is { id, provider, title, url, why }');
        continue;
      }
      if (!SLUG.test(r.id ?? '')) p(page, `reference id "${r.id}" must be lower-case words joined by -`);
      if (refIds.has(r.id)) p(page, `reference ${r.id} is listed twice`);
      refIds.add(r.id);
      if (!isText(r.title)) p(page, `reference ${r.id} needs a title`);
      if (r.why !== undefined && !isText(r.why)) p(page, `reference ${r.id}: why must be text`);
      for (const k of Object.keys(r)) if (!['id', 'provider', 'title', 'url', 'why'].includes(k)) p(page, `reference ${r.id}: unknown field ${k}`);
      if (en) {
        const e = enRefs.get(r.id);
        if (!e) p(page, `reference ${r.id} is not on the English page`);
        else {
          if (r.url !== undefined && r.url !== e.url) p(page, `reference ${r.id}: the url comes from the English page`);
          if (r.provider !== undefined && r.provider !== e.provider) p(page, `reference ${r.id}: the provider comes from the English page`);
          if (!!r.why !== !!e.why) p(page, `reference ${r.id}: why must be in both languages or neither`);
        }
      } else {
        if (!meta.providerIds.has(r.provider)) p(page, `reference ${r.id}: provider "${r.provider}" is not in help/_meta/providers.yml`);
        const bad = externalUrlProblem(r.url);
        if (bad) p(page, `reference ${r.id}: the url ${bad}`);
      }
    }
    if (en) {
      const a = [...enRefs.keys()].join(' ');
      const b = refs.map((r) => r?.id).join(' ');
      if (a !== b) p(page, `references differ from the English page (same ids, same order): [${a}] vs [${b}]`);
    }
  }

  // Screenshots: pictures of the real admin, made by the capture run (AlUmmahNow admin-help capture)
  const shots = data.screenshots;
  if (en) {
    const enShots = (en.data.screenshots ?? []).map((x) => x?.id).join(' ');
    const arShots = (shots ?? []).map((x) => x?.id).join(' ');
    if (enShots !== arShots) p(page, `screenshots differ from the English page: [${enShots}] vs [${arShots}]`);
    for (const x of shots ?? []) for (const k of Object.keys(x ?? {})) if (!['id', 'caption'].includes(k)) p(page, `screenshot ${x.id}: the Arabic page writes only id and caption`);
  } else {
    if (PICTURE_KINDS.includes(data.kind) && !(Array.isArray(shots) && shots.length)) p(page, `a ${data.kind} shows the admin page: list at least one picture under screenshots`);
    if (shots !== undefined && !Array.isArray(shots)) p(page, 'screenshots is a list');
    const pageShots = new Set();
    for (const x of Array.isArray(shots) ? shots : []) {
      if (!x || !SLUG.test(x.id ?? '')) {
        p(page, 'each screenshot has an id of lower-case words joined by -');
        continue;
      }
      if (pageShots.has(x.id)) p(page, `screenshot id ${x.id} is listed twice on this page`);
      pageShots.add(x.id);
      if (ctx.shotIds.has(x.id) && ctx.shotIds.get(x.id) !== page.rel) p(page, `screenshot id ${x.id} is also used by ${ctx.shotIds.get(x.id)}`);
      ctx.shotIds.set(x.id, page.rel);
      if (!isAdminPath(x.route)) p(page, `screenshot ${x.id}: route is the admin path to capture (one leading /, no spaces or backslashes)`);
      if (x.anchor !== undefined && !anchors.has(x.anchor)) p(page, `screenshot ${x.id}: anchor "${x.anchor}" is not a section of this page`);
      if (x.focus !== undefined && !(typeof x.focus === 'string' && ID.test(x.focus))) p(page, `screenshot ${x.id}: focus is the help id of the card to outline`);
      for (const k of Object.keys(x)) if (!['id', 'route', 'caption', 'anchor', 'focus', 'scroll'].includes(k)) p(page, `screenshot ${x.id}: unknown field ${k}`);
    }
  }
  for (const x of Array.isArray(shots) ? shots : []) if (x?.caption !== undefined && !isText(x.caption)) p(page, `screenshot ${x.id}: caption must be text`);

  // Links and citations in the body
  const cited = new Set();
  walkInline(blocks, (n) => {
    if (n.t === 'ref') {
      if (!refIds.has(n.id)) p(page, `[^${n.id}] cites a reference that is not in the frontmatter`);
      cited.add(n.id);
    }
    if (n.t === 'link') {
      const r = resolveLink(n.href, page.rel, ctx.pages[locale]);
      if (r.error) p(page, r.error);
      else if (r.to === 'page' && r.anchor) {
        const target = ctx.pages[locale].get(r.rel);
        if (target && !headingsOf(target.blocks).some((h) => h.id === r.anchor)) p(page, `link to ${r.rel}#${r.anchor}: no such section`);
      }
    }
  });

  for (const id of refIds) if (!cited.has(id)) p(page, `reference ${id} is never cited: cite it in the text as [^${id}] or remove it`);

  // Ids this page names must be pages
  for (const k of ['see_also', 'parent']) {
    const ids = k === 'parent' ? (s.parent ? [s.parent] : []) : (s[k] ?? []);
    if (!en) for (const id of ids) if (!ctx.pageIds.has(id)) p(page, `${k}: no help page has the id ${id} (tips and badges are not pages)`);
  }

  // Arabic rules on every text a reader sees
  if (locale === 'ar') {
    const texts = [data.title, data.short, data.summary, ...visibleTexts(blocks)];
    for (const tip of Object.values(data.tips ?? {})) texts.push(tip?.text, tip?.caution);
    for (const r of refs) texts.push(r?.title, r?.why);
    for (const x of shots ?? []) texts.push(x?.caption);
    // A comma can follow Arabic across a link or bold: check each block's text as one line too
    for (const b of blocks) {
      const joined = visibleTexts([b]).join('');
      if (LATIN_COMMA_AFTER_ARABIC.test(joined) && !texts.some((t) => typeof t === 'string' && LATIN_COMMA_AFTER_ARABIC.test(t))) p(page, `${LATIN_COMMA_MESSAGE}: «${joined.slice(0, 80)}»`);
    }
    const seen = new Set();
    for (const t of texts) {
      if (typeof t !== 'string') continue;
      const plain = t.replace(/`[^`]*`/g, ' ');
      for (const m of arabicProblems(plain)) {
        const key = `${m}|${t}`;
        if (seen.has(key)) continue;
        seen.add(key);
        p(page, `${m}: «${t.length > 80 ? t.slice(0, 80) + '…' : t}»`);
      }
    }
  } else {
    // English pages are English
    if (/[\u0600-\u06FF]/.test(`${data.title} ${data.summary}`)) p(page, 'the English title and summary are in English');
  }
}

function pick(o, keys) {
  const out = {};
  for (const k of keys) if (o && k in o) out[k] = o[k];
  return out;
}

/** Every problem in one app's help. `usedIds` are the help ids the admin's code uses on main. */
export function checkApp(root, loaded, usedIds = null) {
  const meta = loadMeta(root);
  const areaIds = new Set((meta.areas.areas ?? []).map((a) => a.id));
  const providerIds = new Set(Object.keys(meta.providers.providers ?? {}));
  const roleIds = new Set(Object.keys(meta.roles.apps?.[loaded.app] ?? {}));
  const m = { areaIds, providerIds, roleIds };
  const problems = [...loaded.problems];
  const p = (page, message, line) => problems.push({ file: page.file, line, message });

  // One owner per help id, whatever it names: a page, an alias, a tip or a badge
  const owners = new Map();
  const pageIds = new Set();
  const own = (page, id, what) => {
    if (owners.has(id)) p(page, `${what} ${id} is already ${owners.get(id)}`);
    else owners.set(id, `the ${what} of ${page.rel}`);
  };
  for (const page of loaded.pages.en.values()) {
    const id = page.data.id;
    if (typeof id !== 'string') continue;
    own(page, id, 'id');
    pageIds.add(id);
    for (const a of page.data.aliases ?? []) {
      own(page, a, 'alias');
      pageIds.add(a);
    }
    for (const t of Object.keys(page.data.tips ?? {})) own(page, t, 'tip id');
    for (const b of page.data.badges ?? []) own(page, b, 'badge');
  }
  const allIds = new Set(owners.keys());
  const ctx = { pages: loaded.pages, allIds, pageIds, shotIds: new Map() };
  for (const page of loaded.pages.en.values()) {
    if (!loaded.pages.ar.has(page.rel)) p(page, `no Arabic page at help/${loaded.app}/ar/${page.rel}`);
    checkPage(page, m, ctx, p);
  }
  for (const page of loaded.pages.ar.values()) {
    if (!loaded.pages.en.has(page.rel)) {
      p(page, `no English page at help/${loaded.app}/en/${page.rel}`);
      continue;
    }
    checkPage(page, m, ctx, p);
  }
  if (usedIds) for (const id of usedIds) if (!allIds.has(id)) problems.push({ file: `help/${loaded.app}`, message: `the admin uses the help id ${id} on main, but no page defines it (keep it, or add it to a page's aliases)` });
  return problems;
}

// ── Build ─────────────────────────────────────────────────────────────────────────────────────────

/** Turns links into what the admin renders: help pages by id, admin paths, external pages. */
function resolveTree(blocks, rel, byPath, idOf, kindOf) {
  const fix = (nodes) =>
    nodes.map((n) => {
      if (typeof n === 'string') return n;
      const c = n.c ? fix(n.c) : undefined;
      if (n.t !== 'link') return c ? { ...n, c } : n;
      const r = resolveLink(n.href, rel, byPath);
      if (r.to === 'external') return { t: 'link', to: 'external', url: r.url, c };
      if (r.to === 'admin') return { t: 'link', to: 'admin', path: r.path, c };
      const id = idOf(r.rel);
      return { t: 'link', to: kindOf(id) === 'glossary' ? 'term' : 'page', id, anchor: r.anchor ?? null, c };
    });
  const walk = (bs) =>
    bs.map((b) => {
      const { line, ...rest } = b;
      if (rest.t === 'h' || rest.t === 'p') return { ...rest, c: fix(rest.c) };
      if (rest.t === 'ul' || rest.t === 'ol') return { ...rest, items: rest.items.map((it) => ({ c: fix(it.c), ...(it.sub ? { sub: walk([it.sub])[0] } : {}) })) };
      if (rest.t === 'quote' || rest.t === 'callout') return { ...rest, c: walk(rest.c) };
      if (rest.t === 'table') return { ...rest, head: rest.head.map(fix), rows: rest.rows.map((r) => r.map(fix)) };
      return rest;
    });
  return walk(blocks);
}

/** Numbers citations by the reference list's order. */
function numberRefs(blocks, refs) {
  const n = new Map(refs.map((r, i) => [r.id, i + 1]));
  walkInline(blocks, (node) => {
    if (node.t === 'ref') node.n = n.get(node.id) ?? null;
  });
}

/**
 * Builds the app's help-dist: one bundle per language with every page's tree, links resolved,
 * backlinks, references numbered, and when and in which change each page was last updated.
 * `history(file)` returns { date, sha, pr } for a wiki file; `pictures` maps a picture file name to its bytes' hash.
 */
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

export function buildApp(root, loaded, { commit, history, pictures }) {
  const meta = loadMeta(root);
  const byId = new Map([...loaded.pages.en.values()].map((pg) => [pg.data.id, pg]));
  const idOf = (rel) => loaded.pages.en.get(rel)?.data.id ?? null;
  const kindOf = (id) => byId.get(id)?.data.kind ?? null;

  // Backlinks: which pages link to which (from the English text; Arabic has the same links)
  const backlinks = new Map();
  for (const pg of loaded.pages.en.values()) {
    const targets = new Set();
    walkInline(pg.blocks, (n) => {
      if (n.t !== 'link') return;
      const r = resolveLink(n.href, pg.rel, loaded.pages.en);
      if (r.to === 'page' && r.rel !== pg.rel) targets.add(idOf(r.rel));
    });
    for (const s of pg.data.see_also ?? []) targets.add(s);
    for (const t of targets) {
      if (!backlinks.has(t)) backlinks.set(t, new Set());
      backlinks.get(t).add(pg.data.id);
    }
  }

  const bundles = {};
  for (const locale of LOCALES) {
    const pages = [];
    for (const en of loaded.pages.en.values()) {
      const pg = loaded.pages[locale].get(en.rel) ?? en;
      const d = { ...pg.data, ...pick(en.data, STRUCTURE_FIELDS) };
      const enRefs = en.data.references ?? [];
      const refs = enRefs.map((r, i) => {
        const l = (pg.data.references ?? []).find((x) => x.id === r.id) ?? r;
        return { id: r.id, n: i + 1, provider: r.provider, url: r.url, title: l.title, why: l.why ?? null };
      });
      const body = resolveTree(pg.blocks, en.rel, loaded.pages[locale], (rel) => loaded.pages.en.get(rel)?.data.id ?? null, kindOf);
      numberRefs(body, refs);
      const tips = {};
      for (const [id, tip] of Object.entries(en.data.tips ?? {})) {
        const l = pg.data.tips?.[id] ?? tip;
        tips[id] = { anchor: tip.anchor, kind: tip.kind ?? 'card', text: l.text, caution: l.caution ?? null };
      }
      const shots = (en.data.screenshots ?? []).map((x) => {
        const l = (pg.data.screenshots ?? []).find((y) => y.id === x.id) ?? x;
        const files = {};
        for (const v of PICTURE_VARIANTS.filter((v) => v.startsWith(`${locale}.`))) {
          const name = `${x.id}.${v}.webp`;
          if (pictures[name]) files[v.slice(locale.length + 1)] = { file: `pictures/${name}`, hash: pictures[name] };
        }
        return { id: x.id, route: x.route, anchor: x.anchor ?? null, focus: x.focus ?? null, caption: l.caption ?? null, files };
      });
      pages.push({
        id: d.id,
        kind: d.kind,
        area: d.area,
        title: pg.data.title,
        short: pg.data.short ?? null,
        summary: pg.data.summary,
        route: d.route ?? null,
        roles: d.roles,
        feature: d.feature ?? null,
        job: d.job ?? null,
        parent: d.parent ?? null,
        order: d.order ?? null,
        aliases: d.aliases ?? [],
        badges: d.badges ?? [],
        see_also: d.see_also ?? [],
        backlinks: [...(backlinks.get(d.id) ?? [])].sort(cmp),
        path: pg.file,
        updated: history(pg.file),
        headings: headingsOf(pg.blocks).map(({ line, ...h }) => h),
        tips,
        references: refs,
        screenshots: shots,
        body,
      });
    }
    // Code-point order: the same bundle bytes on every machine, whatever its locale
    pages.sort((a, b) => cmp(a.area, b.area) || (a.order ?? 999) - (b.order ?? 999) || cmp(a.id, b.id));
    const l = (v) => (v && typeof v === 'object' ? (v[locale] ?? v.en) : v);
    bundles[locale] = {
      schema: SCHEMA,
      app: loaded.app,
      locale,
      commit,
      areas: (meta.areas.areas ?? []).map((a) => ({ id: a.id, order: a.order, icon: a.icon, title: l(a.title), summary: l(a.summary), routes: a.routes ?? [] })),
      providers: Object.fromEntries(Object.entries(meta.providers.providers ?? {}).map(([id, v]) => [id, { name: l(v.name), badge: v.badge, tone: v.tone }])),
      roles: Object.fromEntries(Object.entries(meta.roles.apps?.[loaded.app] ?? {}).map(([id, v]) => [id, l(v)])),
      pages,
    };
  }
  return { bundles };
}

/** The help ids defined by an app (page ids, aliases, tip and badge ids): what the admin may use. */
export function definedIds(loaded) {
  const out = new Set();
  for (const pg of loaded.pages.en.values()) {
    out.add(pg.data.id);
    for (const a of pg.data.aliases ?? []) out.add(a);
    for (const t of Object.keys(pg.data.tips ?? {})) out.add(t);
    for (const b of pg.data.badges ?? []) out.add(b);
  }
  return out;
}

export { dirname, inlineText, parseInline };
