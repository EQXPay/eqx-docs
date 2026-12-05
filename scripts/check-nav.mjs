#!/usr/bin/env node
// Structure check for the Mintlify portal (016/007 FR-004, FR-005). No dependencies.
// Fails when: an .mdx file is not reachable from docs.json navigation, a nav entry has no file,
// a page is listed twice, or mint.json exists.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? new URL('..', import.meta.url).pathname);
const problems = [];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'node_modules') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.mdx')) out.push(relative(root, p).replace(/\.mdx$/, ''));
  }
  return out;
}

function collect(node, out) {
  if (typeof node === 'string') out.push(node);
  else if (Array.isArray(node)) node.forEach((n) => collect(n, out));
  else if (node && typeof node === 'object') {
    if (node.pages) collect(node.pages, out);
    for (const k of ['versions', 'tabs', 'anchors', 'groups', 'dropdowns']) if (node[k]) collect(node[k], out);
  }
}

const docs = JSON.parse(readFileSync(join(root, 'docs.json'), 'utf8'));
const nav = [];
collect(docs.navigation, nav);
const disk = walk(root);

for (const p of disk) if (!nav.includes(p)) problems.push(`orphan page (not in docs.json): ${p}`);
for (const p of nav) if (!existsSync(join(root, `${p}.mdx`))) problems.push(`nav entry without file: ${p}`);
const seen = new Set();
for (const p of nav) {
  if (seen.has(p)) problems.push(`duplicate nav entry: ${p}`);
  seen.add(p);
}
if (existsSync(join(root, 'mint.json'))) problems.push('mint.json must be retired; docs.json is the sole nav source');

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s)`);
  process.exit(1);
}
console.log(`ok: ${disk.length} pages, ${nav.length} nav entries, no orphans`);
