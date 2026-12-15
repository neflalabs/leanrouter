#!/usr/bin/env node
// fat-budget.mjs — leanness gate. Reports LOC, structural duplication, and dead
// files so refactors can be measured before/after. No dependencies.
//
//   node scripts/fat-budget.mjs            # human report
//   node scripts/fat-budget.mjs --json     # machine report
//
// Exits 1 if dead-code LOC or duplication regresses past the committed budget
// (scripts/fat-budget.baseline.json), so CI fails on regrowth.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOTS = ["src", "open-sse", "cli"];
const SKIP = new Set(["node_modules", ".git", ".next", ".next-cli-build"]);
const EXTS = /\.(js|jsx|mjs)$/;
// Generated/static data modules: counted as files, not as code volume or duplication.
const DATA_MODULES = new Set(["open-sse/config/provider-entries.js"]);
// Files that are entry points by convention, not by import — never "dead".
const ENTRY = /\/(page|route|layout|proxy|instrumentation|manifest)\.jsx?$|\/(index|cli|server|custom-server)\.jsx?$|\.mjs$|REGISTRY_TEMPLATE/;

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (EXTS.test(e.name)) out.push(path.relative(ROOT, p));
  }
  return out;
}

const files = ROOTS.flatMap((r) => walk(path.join(ROOT, r)));
const norm = (p) => path.normalize(p);
const fileSet = new Set(files.map(norm));
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");

// --- resolve a module specifier to one of our files, or null (external) ---
function resolveSpec(spec, from) {
  let base;
  if (spec.startsWith("@/")) base = path.join("src", spec.slice(2));
  else if (spec.startsWith("open-sse/")) base = path.join("open-sse", spec.slice(9));
  else if (spec.startsWith("./") || spec.startsWith("../")) base = path.join(path.dirname(from), spec);
  else return null;
  base = norm(base);
  for (const c of [base + ".js", base + ".jsx", base + ".mjs", path.join(base, "index.js"), base])
    if (fileSet.has(c)) return c;
  return null;
}

const IMPORT_RE = /(?:import|export)[^'"]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]|require\(\s*['"]([^'"]+)['"]\s*\)|import\(\s*['"]([^'"]+)['"]\s*\)/g;

// String literals / spawn targets / package.json scripts can keep a file alive
// without an import (e.g. src/lib/updater/updater.js spawned by path, cli scripts
// run via npm). A file is alive if its basename or path appears in any string
// literal outside itself. This errs toward "alive" — safe for a deletion gate.
const STRING_RE = /['"`]([^'"`]{2,120})['"`]/g;
const liveStrings = new Set();
for (const f of files) {
  let sm;
  STRING_RE.lastIndex = 0;
  const txt = read(f);
  while ((sm = STRING_RE.exec(txt))) liveStrings.add(sm[1]);
}
for (const p of ["package.json", "cli/package.json"]) {
  try {
    let sm;
    STRING_RE.lastIndex = 0;
    while ((sm = STRING_RE.exec(read(p)))) liveStrings.add(sm[1]);
  } catch {}
}
function mentionedInString(f) {
  const base = path.basename(f, path.extname(f));
  const withExt = base + path.extname(f);
  for (const s of liveStrings) {
    if (s.includes(f) || s.includes(withExt) || s.endsWith("/" + base) || s === base) return true;
  }
  return false;
}

const indeg = new Map(files.map((f) => [f, 0]));
const dupMap = new Map(); // W-line window -> [file,…]
const W = 8;
const locByBucket = {};
let totalLoc = 0;

for (const f of files) {
  const src = read(f);
  const isData = DATA_MODULES.has(f);
  const loc = src.split("\n").length;
  if (!isData) {
    totalLoc += loc;
    const bucket = f.split(path.sep).slice(0, 3).join("/");
    locByBucket[bucket] = (locByBucket[bucket] || 0) + loc;
  }
  // import graph
  let m;
  IMPORT_RE.lastIndex = 0;
  while ((m = IMPORT_RE.exec(src))) {
    const r = resolveSpec(m[1] || m[2] || m[3] || m[4], f);
    if (r && indeg.has(r)) indeg.set(r, indeg.get(r) + 1);
  }
  if (isData) continue;
  // duplication windows (meaningful lines only)
  const lines = src.split("\n").map((l) => l.replace(/\/\/.*$/, "").trim()).filter((l) => l && l !== "{" && l !== "}" && l !== "};");
  for (let i = 0; i + W <= lines.length; i++) {
    const k = lines.slice(i, i + W).join("\n");
    let a = dupMap.get(k);
    if (!a) dupMap.set(k, (a = []));
    a.push(f);
  }
}

let dupWindows = 0;
const dupBucket = {};
for (const [, v] of dupMap) {
  if (v.length < 2) continue;
  dupWindows += v.length - 1;
  for (const f of v) {
    const b = f.split(path.sep).slice(0, 3).join("/");
    dupBucket[b] = (dupBucket[b] || 0) + 1;
  }
}

const dead = files.filter((f) => indeg.get(f) === 0 && !ENTRY.test(f) && !f.startsWith(`open-sse${path.sep}providers${path.sep}registry${path.sep}`) && !mentionedInString(f));
const deadLoc = dead.reduce((s, f) => s + read(f).split("\n").length, 0);

const report = {
  totalLoc,
  fileCount: files.length,
  dupWindows,
  dupRatio: +(dupWindows / Math.max(1, dupMap.size)).toFixed(4),
  deadFiles: dead.length,
  deadLoc,
  dead: dead.sort((a, b) => read(b).length - read(a).length),
  topDupBuckets: Object.entries(dupBucket).sort((a, b) => b[1] - a[1]).slice(0, 12),
  topLocBuckets: Object.entries(locByBucket).sort((a, b) => b[1] - a[1]).slice(0, 12),
};

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

console.log(`fat-budget  files=${report.fileCount}  loc=${totalLoc}`);
console.log(`  duplication: ${dupWindows} windows (${(report.dupRatio * 100).toFixed(1)}%) across ${dupMap.size}`);
console.log(`  dead code:   ${report.deadFiles} files, ${deadLoc} loc`);
console.log("\nTop duplication buckets:");
for (const [b, n] of report.topDupBuckets) console.log(String(n).padStart(6), b);
console.log("\nDead files:");
for (const f of report.dead) console.log(String(read(f).split("\n").length).padStart(5), f);

// --- budget gate ---
const basePath = path.join(ROOT, "scripts", "fat-budget.baseline.json");
if (fs.existsSync(basePath)) {
  const base = JSON.parse(fs.readFileSync(basePath, "utf8"));
  const fails = [];
  if (deadLoc > base.deadLoc) fails.push(`dead-loc ${deadLoc} > ${base.deadLoc}`);
  if (dupWindows > base.dupWindows) fails.push(`dup-windows ${dupWindows} > ${base.dupWindows}`);
  if (totalLoc > base.totalLoc) fails.push(`loc ${totalLoc} > ${base.totalLoc}`);
  if (fails.length) {
    console.error("\nBUDGET EXCEEDED: " + fails.join("; "));
    process.exit(1);
  }
  console.log("\nbudget OK vs baseline");
}
