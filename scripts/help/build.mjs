#!/usr/bin/env node
/**
 * Builds help-dist, the checked copy of the admin help that each admin syncs (help/README.md).
 * Runs on every push to main (.github/workflows/help.yml), which publishes the output to the
 * help-dist branch, readable without a token at
 * https://raw.githubusercontent.com/Al-Ummah-Now/AlUmmahNowWiki/help-dist/<app>/manifest.json
 *
 *   node scripts/help/build.mjs [--out dist/help] [--no-history]
 *
 * Per app: bundle.en.json and bundle.ar.json (every page, links resolved, backlinks, references
 * numbered, last update from git), the pictures, and manifest.json naming the wiki commit and each
 * file's SHA-256 so the admin can check what it downloaded. It refuses to build if the check fails.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildApp, checkApp, definedIds, listApps, loadApp, PICTURE_VARIANTS, SCHEMA } from './lib.mjs';

const root = resolve(fileURLToPath(import.meta.url), '../../..');
const REPO = 'Al-Ummah-Now/AlUmmahNowWiki';
const args = process.argv.slice(2);
const out = resolve(root, args.includes('--out') ? args[args.indexOf('--out') + 1] : 'dist/help');
const withHistory = !args.includes('--no-history');

const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8' }).trim();
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

const commit = withHistory ? git('rev-parse', 'HEAD') : '0000000000000000000000000000000000000000';
const commitDate = withHistory ? git('log', '-1', '--format=%cI', 'HEAD') : new Date(0).toISOString();

/**
 * The PR that brought a commit to main ("Updated … in wiki #N"), from GitHub's API: the wiki merges by
 * rebase, so commit subjects carry no number. With GITHUB_TOKEN (CI) every lookup must succeed, or the build
 * stops: a guessed number would change the bundles' bytes for the same commit. Without it (a local build)
 * no page names a PR.
 */
const prCache = new Map();
const token = process.env.GITHUB_TOKEN;
if (!token && withHistory) console.warn('::notice::GITHUB_TOKEN is not set: pages will not name the pull request they came in');
async function prFor(sha) {
  if (!token) return null;
  if (prCache.has(sha)) return prCache.get(sha);
  const res = await fetch(`https://api.github.com/repos/${REPO}/commits/${sha}/pulls`, { headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'aun-help-build' } });
  if (!res.ok) throw new Error(`GitHub answered ${res.status} for the pull request of ${sha}; run the build again`);
  const list = await res.json();
  const pr = list.find((x) => x.merged_at)?.number ?? null;
  prCache.set(sha, pr);
  return pr;
}

const historyRaw = new Map();
function lastChange(file) {
  if (!withHistory) return { sha: null, date: null };
  if (!historyRaw.has(file)) {
    const line = git('log', '-1', '--format=%H%x09%cI', '--', file);
    const [sha, date] = line.split('\t');
    historyRaw.set(file, { sha: sha || null, date: date || null });
  }
  return historyRaw.get(file);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
// No build time anywhere: the same commit builds the same bytes (the admin compares SHA-256s)
const index = { schema: SCHEMA, commit, commitDate, apps: [] };
let failed = 0;

for (const app of listApps(root)) {
  const loaded = loadApp(root, app);
  const problems = checkApp(root, loaded, null);
  if (problems.length) {
    for (const p of problems) console.error(`::error file=${p.file}${p.line ? `,line=${p.line}` : ''}::${p.message}`);
    failed += problems.length;
    continue;
  }
  // Last change of every page, and the PR it came in
  const files = [...loaded.pages.en.values(), ...loaded.pages.ar.values()].map((p) => p.file);
  const history = new Map();
  for (const f of files) {
    const { sha, date } = lastChange(f);
    history.set(f, { sha, date, pr: sha ? await prFor(sha) : null });
  }

  const dir = join(out, app);
  mkdirSync(join(dir, 'pictures'), { recursive: true });
  const picDir = join(root, 'help', app, '_pictures');
  const pictures = {};
  if (existsSync(picDir)) {
    for (const name of readdirSync(picDir).filter((n) => n.endsWith('.webp')).sort()) {
      pictures[name] = sha256(readFileSync(join(picDir, name))).slice(0, 16);
      copyFileSync(join(picDir, name), join(dir, 'pictures', name));
    }
  }
  // A declared picture is complete (all 8 versions) or absent until the next capture run
  for (const pg of loaded.pages.en.values()) {
    for (const s of pg.data.screenshots ?? []) {
      const have = PICTURE_VARIANTS.filter((v) => pictures[`${s.id}.${v}.webp`]);
      if (have.length && have.length < PICTURE_VARIANTS.length) {
        console.error(`::error file=${pg.file}::picture ${s.id} has ${have.length} of ${PICTURE_VARIANTS.length} versions`);
        failed++;
      } else if (!have.length) console.warn(`::notice file=${pg.file}::picture ${s.id} has not been captured yet`);
    }
  }

  const { bundles } = buildApp(root, loaded, { commit, history: (f) => history.get(f) ?? { sha: null, date: null, pr: null }, pictures });
  const manifest = { schema: SCHEMA, app, commit, commitDate, repo: REPO, pages: loaded.pages.en.size, bundles: {}, pictures, ids: [...definedIds(loaded)].sort() };
  for (const [locale, bundle] of Object.entries(bundles)) {
    const text = JSON.stringify(bundle);
    const file = `bundle.${locale}.json`;
    writeFileSync(join(dir, file), text);
    manifest.bundles[locale] = { file, sha256: sha256(text), bytes: Buffer.byteLength(text) };
  }
  writeFileSync(join(dir, 'manifest.json'), JSON.stringify(manifest, null, 1));
  index.apps.push({ app, pages: manifest.pages });
  console.warn(`help-dist: ${app}: ${manifest.pages} pages, ${Object.keys(pictures).length} pictures, from ${commit.slice(0, 7)}`);
}
writeFileSync(join(out, 'index.json'), JSON.stringify(index, null, 1));
if (failed) {
  console.error(`help-dist: not built, ${failed} problem(s)`);
  process.exit(1);
}
