#!/usr/bin/env node
/**
 * Checks the admin help (help/README.md). Runs on every pull request (.github/workflows/help.yml).
 *
 *   node scripts/help/check.mjs [--used <file-or-https-url>] [--offline]
 *
 * --used names the help ids the admin code uses on main (AlUmmahNow publishes
 * packages/admin-help/used-ids.json); a page that defines one of them can't be removed. By default
 * it is read from AlUmmahNow's main branch; --offline skips that.
 * Prints one GitHub annotation per problem and exits 1 when there is any.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkApp, listApps, loadApp } from './lib.mjs';

const root = resolve(fileURLToPath(import.meta.url), '../../..');
const USED_IDS_URL = 'https://raw.githubusercontent.com/Al-Ummah-Now/AlUmmahNow/main/packages/admin-help/used-ids.json';

/**
 * The help ids the admin's code uses on its main branch. Only a 404 (the list is not published yet) skips
 * the check; any other failure fails it, since a pull request could otherwise remove an id the admin shows.
 * --offline skips it on purpose (local runs).
 */
async function readUsed(arg) {
  const src = arg ?? USED_IDS_URL;
  if (!/^https:\/\//.test(src)) return JSON.parse(readFileSync(src, 'utf8'));
  let res;
  try {
    res = await fetch(src);
  } catch (e) {
    throw new Error(`could not read the admin's help ids from ${src} (${e.message}); run again, or pass --offline to skip that check locally`);
  }
  if (res.status === 404) {
    console.warn(`::notice::${src} does not exist yet; skipping the check that pages the admin uses are kept`);
    return null;
  }
  if (!res.ok) throw new Error(`could not read the admin's help ids from ${src} (HTTP ${res.status}); run again, or pass --offline to skip that check locally`);
  return JSON.parse(await res.text());
}

const args = process.argv.slice(2);
const usedArg = args.includes('--used') ? args[args.indexOf('--used') + 1] : undefined;
const used = args.includes('--offline') ? null : await readUsed(usedArg);

let total = 0;
let pages = 0;
for (const app of listApps(root)) {
  const loaded = loadApp(root, app);
  const appUsed = used?.apps?.[app] ?? null;
  const problems = checkApp(root, loaded, appUsed);
  pages += loaded.pages.en.size;
  for (const p of problems) console.error(`::error file=${p.file}${p.line ? `,line=${p.line}` : ''}::${p.message}`);
  total += problems.length;
}
if (total) {
  console.error(`admin help: ${total} problem(s)`);
  process.exit(1);
}
console.warn(`admin help: ${pages} pages, each in English and Arabic, all checks pass`);
