/**
 * Tests for the admin help tooling: node --test scripts/help/
 * Each test that needs pages writes its own temporary wiki and deletes it afterwards.
 */
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { arabicProblems, buildApp, checkApp, definedIds, latinDigits, loadApp } from './lib.mjs';
import { parseInline, parseMarkdown } from './markdown.mjs';
import { parseYaml, splitFrontmatter } from './yaml.mjs';

const repo = resolve(fileURLToPath(import.meta.url), '../../..');
const temps = [];
after(() => temps.forEach((d) => rmSync(d, { recursive: true, force: true })));

/** A temporary wiki with the real _meta and the given pages ({ 'en/x.md': text }). */
function wiki(pages) {
  const root = mkdtempSync(join(tmpdir(), 'aun-help-'));
  temps.push(root);
  cpSync(join(repo, 'help/_meta'), join(root, 'help/_meta'), { recursive: true });
  for (const [rel, text] of Object.entries(pages)) {
    if (text === undefined) continue;
    const p = join(root, 'help/videos-admin', rel);
    mkdirSync(join(p, '..'), { recursive: true });
    writeFileSync(p, text);
  }
  return root;
}

const EN_PAGE = `---
id: costs.overview
kind: page
area: operations
route: /costs
roles: [admin, super_admin]
title: "Costs: Overview"
summary: "What the platform costs this month."
tips:
  costs.overview.budget: { anchor: budget, kind: card, text: "Month to date against the monthly budget." }
references:
  - { id: cf-pricing, provider: cloudflare, title: "Workers pricing", url: "https://developers.cloudflare.com/workers/platform/pricing/", why: "What included usage means." }
screenshots:
  - { id: costs-overview, route: /costs }
see_also: [term.estimate]
---

The Overview tab of [Costs](overview.md) shows an [estimate](../glossary/estimate.md).

## Budget {#budget}

Spent so far counts Cloudflare as billed[^cf-pricing], see [admin](admin:/costs).
`;
const AR_PAGE = `---
id: costs.overview
title: "التكاليف: نظرة عامة"
summary: "ما تكلّفه المنصة هذا الشهر."
tips:
  costs.overview.budget: { text: "ما أُنفق حتى الآن مقابل الميزانية الشهرية." }
references:
  - { id: cf-pricing, title: "أسعار Workers", why: "معنى الاستخدام المشمول." }
screenshots:
  - { id: costs-overview }
---

يعرض تبويب نظرة عامة في [التكاليف](overview.md) [تقديرًا](../glossary/estimate.md).

## الميزانية {#budget}

يحتسب ما أُنفق حتى الآن Cloudflare كما في الفاتورة[^cf-pricing]، انظر [الإدارة](admin:/costs).
`;
const EN_TERM = `---
id: term.estimate
kind: glossary
area: operations
roles: [moderator, admin, super_admin]
title: Estimate
summary: "A figure from our own records, priced at the list price."
badges: [badge.cost.estimate]
---

## What it looks like {#looks}

[Estimate](badge:warning) is amber.
`;
const AR_TERM = `---
id: term.estimate
title: تقدير
summary: "رقم من سجلاتنا بسعر القائمة."
---

## كيف تبدو {#looks}

[تقدير](badge:warning) بلون كهرماني.
`;
const GOOD = { 'en/costs/overview.md': EN_PAGE, 'ar/costs/overview.md': AR_PAGE, 'en/glossary/estimate.md': EN_TERM, 'ar/glossary/estimate.md': AR_TERM };
const messages = (root) => checkApp(root, loadApp(root, 'videos-admin')).map((p) => p.message);

describe('yaml subset', () => {
  test('maps, flow lists and maps, block lists, comments', () => {
    const v = parseYaml(`a: 1\nb: "x: y" # note\nc: [p, "q", 3]\nd: { e: f, g: "h, i" }\nlist:\n  - one\n  - id: two\n    k: v\nnested:\n  x: null\n  y: true\nmulti: { a: 1,\n  b: 2 }\n`);
    assert.deepEqual(v, { a: 1, b: 'x: y', c: ['p', 'q', 3], d: { e: 'f', g: 'h, i' }, list: ['one', { id: 'two', k: 'v' }], nested: { x: null, y: true }, multi: { a: 1, b: 2 } });
  });
  test('rejects what it does not support, with the line', () => {
    assert.throws(() => parseYaml('a: |\n  text'), /line 1/);
    assert.throws(() => parseYaml('a: 1\na: 2'), /duplicate key/);
    assert.throws(() => parseYaml('a: b: c'), /quoted/);
    assert.throws(() => splitFrontmatter('no frontmatter'), /starts with ---/);
  });
});

describe('markdown subset', () => {
  test('headings need anchors; blocks parse', () => {
    const b = parseMarkdown('## Budget {#budget}\n\nText **bold** and `code`.\n\n- one\n- two\n  - nested\n\n1. first\n2. second\n\n> [!WARNING]\n> Careful.\n\n| a | b |\n|---|---|\n| 1 | 2 |\n');
    assert.deepEqual(b.map((x) => x.t), ['h', 'p', 'ul', 'ol', 'callout', 'table']);
    assert.equal(b[0].id, 'budget');
    assert.equal(b[2].items[1].sub.items[0].c[0], 'nested');
    assert.equal(b[4].kind, 'warning');
    assert.throws(() => parseMarkdown('## No anchor'), /needs an anchor/);
    assert.throws(() => parseMarkdown('# Title {#t}'), /no # title/);
    assert.throws(() => parseMarkdown('<div>x</div>'), /raw HTML/);
    assert.throws(() => parseMarkdown('![pic](x.png)'), /images are not allowed/);
  });
  test('lines it cannot read are errors, never an endless loop', () => {
    // A | line with no separator row after it, and a list indented 1–3 spaces at the top level
    assert.throws(() => parseMarkdown('Text\n\n| a | b |\nnot a separator\n'), /must be a table/);
    assert.throws(() => parseMarkdown('| only one row |'), /must be a table/);
    assert.throws(() => parseMarkdown('  - indented item\n  - another'), /left margin/);
    assert.throws(() => parseMarkdown(' 1. indented'), /left margin/);
    assert.throws(() => parseMarkdown('Some text\n<!-- note -->'), /raw HTML/);
    assert.throws(() => parseInline('a <!-- b --> c', 1), /raw HTML/);
    assert.throws(() => parseInline('a <?php x ?> c', 1), /raw HTML/);
  });
  test('a badge in backticks is an error, not code', () => {
    assert.throws(() => parseInline('`[Estimate](badge:warning)` is amber', 4), /badge in backticks/);
    assert.equal(parseInline('`[x](y.md)` stays code', 1)[0].t, 'code');
  });
  test('inline: links, references, badges, emphasis', () => {
    const n = parseInline('See [the *page*](a.md#b)[^ref-1] and [Estimate](badge:warning), _em_ here.', 1);
    assert.equal(n[1].t, 'link');
    assert.equal(n[1].href, 'a.md#b');
    assert.equal(n[2].t, 'ref');
    assert.equal(n[4].t, 'badge');
    assert.equal(n[6].t, 'i');
    assert.throws(() => parseInline('[x](badge:pink)', 3), /badge tone/);
    assert.equal(parseInline('snake_case_word stays', 1)[0], 'snake_case_word stays');
  });
});

describe('Arabic rules', () => {
  test('digits, grouping, separators and the word for video', () => {
    assert.deepEqual(latinDigits('من ٧ إلى 90 يومًا عبر R2 و AES-256'), ['90']);
    assert.match(arabicProblems('١٬٤١٢ صفحة').join(), /grouped/);
    assert.match(arabicProblems('١,٤١٢ صفحة').join(), /grouped/);
    assert.match(arabicProblems('أ · ب').join(), /«·»/);
    assert.match(arabicProblems('فيديو جديد').join(), /مرئي/);
    assert.match(arabicProblems('التكاليف, الأخطاء').join(), /«،»/);
    assert.deepEqual(arabicProblems('١٤١٢ صفحة، و٩٠ يومًا'), []);
    assert.match(arabicProblems('فديو جديد').join(), /مرئي/);
    assert.match(arabicProblems('«التكاليف», الأخطاء').join(), /«،»/);
  });
});

describe('checks', () => {
  test('a good app passes', () => {
    assert.deepEqual(messages(wiki(GOOD)), []);
  });
  test('the real help passes', () => {
    assert.deepEqual(checkApp(repo, loadApp(repo, 'videos-admin')), []);
  });
  test('a missing Arabic page, different sections and Latin digits fail', () => {
    const root = wiki({ ...GOOD, 'ar/costs/overview.md': AR_PAGE.replace('{#budget}', '{#money}').replace('هذا الشهر', 'في 30 يومًا') });
    const m = messages(root).join('\n');
    assert.match(m, /sections differ/);
    assert.match(m, /0–9 in Arabic/);
    assert.match(m, /tip costs.overview.budget: anchor/);
    const root2 = wiki({ ...GOOD, 'ar/costs/overview.md': undefined });
    assert.match(messages(root2).join('\n'), /no Arabic page/);
  });
  test('links, citations, tips, references and pictures are checked', () => {
    const bad = EN_PAGE.replace('(overview.md)', '(missing.md)')
      .replace('[^cf-pricing]', '[^nope]')
      .replace('Month to date against the monthly budget.', 'x'.repeat(230))
      .replace('provider: cloudflare', 'provider: nobody')
      .replace('screenshots:\n  - { id: costs-overview, route: /costs }\n', '');
    const m = messages(wiki({ ...GOOD, 'en/costs/overview.md': bad })).join('\n');
    assert.match(m, /no page costs\/missing.md/);
    assert.match(m, /\[\^nope\] cites a reference/);
    assert.match(m, /a tooltip allows 220/);
    assert.match(m, /provider "nobody"/);
    assert.match(m, /list at least one picture/);
    assert.match(m, /screenshots differ/);
  });
  test('admin links, routes and outside links cannot leave the admin', () => {
    for (const [from, to] of [
      ['(admin:/costs)', '(admin://evil.com)'],
      ['(admin:/costs)', '(admin:/\\evil.com)'],
      ['(admin:/costs)', '(javascript:alert(1))'],
      ['(admin:/costs)', '(https://user:pw@example.com/x)'],
      ['(admin:/costs)', '(https://localhost/x)'],
      ['(admin:/costs)', '(http://example.com/x)'],
      ['route: /costs\nroles', 'route: //evil.com\nroles'],
      ['{ id: costs-overview, route: /costs }', '{ id: costs-overview, route: "//evil.com" }'],
      ['url: "https://developers.cloudflare.com/workers/platform/pricing/"', 'url: "https://user@developers.cloudflare.com/x"'],
    ]) {
      const page = EN_PAGE.replace(from, to);
      assert.notEqual(page, EN_PAGE, from);
      assert.notDeepEqual(messages(wiki({ ...GOOD, 'en/costs/overview.md': page })), [], to);
    }
  });
  test('one owner per help id; see_also names pages; pictures and references are not repeated or unused', () => {
    const dupTip = EN_TERM.replace('badges: [badge.cost.estimate]', 'badges: [costs.overview.budget]');
    assert.match(messages(wiki({ ...GOOD, 'en/glossary/estimate.md': dupTip })).join('\n'), /badge costs.overview.budget is already the tip id of costs\/overview.md/);
    const toTip = EN_PAGE.replace('see_also: [term.estimate]', 'see_also: [costs.overview.budget]');
    assert.match(messages(wiki({ ...GOOD, 'en/costs/overview.md': toTip })).join('\n'), /see_also: no help page has the id costs.overview.budget/);
    const twoShots = EN_PAGE.replace('  - { id: costs-overview, route: /costs }', '  - { id: costs-overview, route: /costs }\n  - { id: costs-overview, route: /costs }');
    assert.match(messages(wiki({ ...GOOD, 'en/costs/overview.md': twoShots })).join('\n'), /listed twice on this page/);
    const uncited = EN_PAGE.replace('billed[^cf-pricing]', 'billed');
    assert.match(messages(wiki({ ...GOOD, 'en/costs/overview.md': uncited })).join('\n'), /reference cf-pricing is never cited/);
  });
  test('a Latin comma after Arabic is caught across a link', () => {
    const ar = AR_PAGE.replace('كما في الفاتورة[^cf-pricing]،', 'كما في [الفاتورة](admin:/costs)[^cf-pricing],');
    assert.match(messages(wiki({ ...GOOD, 'ar/costs/overview.md': ar })).join('\n'), /Latin comma/);
  });
  test('structure in the Arabic page must match English', () => {
    const m = messages(wiki({ ...GOOD, 'ar/costs/overview.md': AR_PAGE.replace('title:', 'route: /other\ntitle:') })).join('\n');
    assert.match(m, /route differs from the English page/);
  });
  test('ids the admin uses cannot disappear', () => {
    const root = wiki(GOOD);
    const p = checkApp(root, loadApp(root, 'videos-admin'), ['costs.overview.budget', 'costs.gone']);
    assert.deepEqual(p.map((x) => x.message), ['the admin uses the help id costs.gone on main, but no page defines it (keep it, or add it to a page\'s aliases)']);
  });
});

describe('build', () => {
  test('bundles resolve links, number references, compute backlinks and list pictures', () => {
    const root = wiki(GOOD);
    const loaded = loadApp(root, 'videos-admin');
    const pictures = Object.fromEntries(['en', 'ar'].flatMap((l) => ['desktop', 'phone'].flatMap((d) => ['dark', 'light'].map((s) => [`costs-overview.${l}.${d}.${s}.webp`, 'abc']))));
    const { bundles } = buildApp(root, loaded, { commit: 'c'.repeat(40), history: () => ({ sha: 'deadbeef', date: '2026-12-08T10:00:00Z', pr: 418 }), pictures });
    const page = bundles.en.pages.find((p) => p.id === 'costs.overview');
    const term = bundles.ar.pages.find((p) => p.id === 'term.estimate');
    const links = JSON.stringify(page.body);
    assert.match(links, /"to":"term","id":"term.estimate"/);
    assert.match(links, /"to":"admin","path":"\/costs"/);
    assert.match(links, /"t":"ref","id":"cf-pricing","n":1/);
    assert.deepEqual(term.backlinks, ['costs.overview']);
    assert.equal(term.title, 'تقدير');
    assert.equal(page.updated.pr, 418);
    assert.equal(page.tips['costs.overview.budget'].kind, 'card');
    assert.equal(page.screenshots[0].files['desktop.dark'].file, 'pictures/costs-overview.en.desktop.dark.webp');
    assert.equal(bundles.ar.pages.find((p) => p.id === 'costs.overview').references[0].title, 'أسعار Workers');
    assert.equal(bundles.ar.roles.super_admin, 'المشرفون العامّون');
    assert.ok(definedIds(loaded).has('badge.cost.estimate'));
  });
});
