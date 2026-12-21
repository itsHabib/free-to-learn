#!/usr/bin/env node
// Standalone contract-lock harness (Node >= 18, no dependencies).
//   node lock.mjs seal contract.mjs
//   node lock.mjs verify contract.mjs impl.mjs [more files] --pin LOCK_SHA [--seed S] [--cases N]
//   node lock.mjs cases contract.mjs --n 5
// Exit 0 = passed, 1 = counterexample or escape hatch, 2 = refused (vacuous, survivor, tampered).
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HATCHES = [
  ["swallowed-exception", /except\b[^:\n]*:\s*(pass|\.\.\.|continue)\b/g],
  ["bare-except", /except\s*:/g],
  ["empty-catch", /catch\s*(\([^)]*\))?\s*\{\s*\}|\.catch\(\s*\(\s*\w*\s*\)\s*=>\s*\{\s*\}\s*\)/g],
  ["skip", /\.skip\(|@pytest\.mark\.skip|@unittest\.skip|\bxit\(|\bxdescribe\(|#\[ignore\]/g],
  ["suppression", /@ts-ignore|@ts-expect-error|@ts-nocheck|eslint-disable|#\s*type:\s*ignore|#\s*noqa/g],
  ["exit", /\b(?:SystemExit|sys\.exit|os\._exit|process\.exit)\b/g],
  ["module-tamper", /\bsys\.modules\b/g],
  ["contract-import", /(?:from|import)\s+['"]?(?:\.\/)?(?:river-|arena-|thinking-)?contract(?:\.m?js)?\b/g],
];

class Rng { // mulberry32; same stream as lock.py and tests/contract_lock.rs
  constructor(seed, i) { this.s = (seed + Math.imul(i, 0x9e3779b9)) >>> 0; }
  u32() {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  }
  below(n) { return this.u32() % n; }
}

const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex");
const load = (p) => import(pathToFileURL(resolve(p)).href);
const clone = (x) => JSON.parse(JSON.stringify(x));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const lineOf = (src, at) => src.slice(0, at).split("\n").length;
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function* eachCase(c, seed, n) { for (let i = 0; i < n; i++) yield [i, c.generate_case(new Rng(seed, i), i)]; }

function finiteJSON(_key, value) {
  const nonPlain = value !== null && typeof value === "object" && !Array.isArray(value) &&
    ![Object.prototype, null].includes(Object.getPrototypeOf(value));
  if (nonPlain || (typeof value === "number" && !Number.isFinite(value)) ||
      ["bigint", "undefined", "function", "symbol"].includes(typeof value)) {
    throw new TypeError("non-JSON or non-finite value");
  }
  return value;
}

// Only false is a concrete rejection. null means the trial itself failed.
function trial(fn, c, x) {
  try {
    let got = fn(...clone(x));
    try { got = JSON.parse(JSON.stringify(got, finiteJSON)); }
    catch { return [null, "non-JSON or non-finite output (" + typeof got + ")"]; }
    const accepted = c.ensures(x, got);
    if (typeof accepted !== "boolean") return [null, "ensures must return a boolean"];
    return [accepted, got];
  } catch { return [null, "implementation or ensures threw"]; }
}

// Candidates strictly smaller than v. The top-level argument list keeps arity; nested arrays lose chunks.
function* smaller(v, fixed = false) {
  if (typeof v === "boolean") { if (v) yield false; return; }
  if (typeof v === "number") {
    for (const c of new Set([0, Math.trunc(v / 2), v - Math.sign(v)])) if (Math.abs(c) < Math.abs(v)) yield c;
    return;
  }
  if (!Array.isArray(v)) return;
  for (let size = fixed ? 0 : v.length; size > 0; size = Math.trunc(size / 2)) {
    for (let start = 0; start < v.length; start += size) yield [...v.slice(0, start), ...v.slice(start + size)];
  }
  for (let k = 0; k < v.length; k++) for (const c of smaller(v[k])) yield [...v.slice(0, k), c, ...v.slice(k + 1)];
}

function shrink(x, fn, c) {
  let steps = 0;
  for (let progress = true; progress;) {
    progress = false;
    for (const cand of smaller(x, true)) {
      steps++;
      if (c.requires(cand) && !trial(fn, c, cand)[0]) { x = cand; progress = true; break; }
    }
  }
  return [x, steps];
}

function scan(paths, forbidden) {
  const found = new Map();
  for (const p of paths) {
    const src = readFileSync(p, "utf8");
    const lines = src.split("\n");
    const add = (at, kind) => { const ln = lineOf(src, at); found.set(`${p}:${ln}:${kind}`, { file: p, line: ln, kind, text: lines[ln - 1].trim() }); };
    for (const [kind, re] of HATCHES) for (const m of src.matchAll(re)) add(m.index, kind);
    for (const lit of forbidden) for (const m of src.matchAll(new RegExp(`(?<!\\w)${escapeRe(lit)}(?!\\w)`, "g"))) add(m.index, "fixture-literal");
  }
  return [...found.values()];
}

async function seal(a) {
  const c = await load(a.contract);
  const seed = c.SEED ?? 0, n = c.CASES ?? 1000;
  const valid = [...eachCase(c, seed, n)].filter(([, x]) => c.requires(x));
  const problems = [];
  if (valid.length < (c.MIN_WITNESSES ?? 50)) problems.push(`VACUOUS: ${valid.length} of ${n} generated cases satisfy requires`);
  for (const [name, [x, y]] of Object.entries(c.EXAMPLES ?? {})) if (!(c.requires(x) && c.ensures(x, y))) problems.push(`EXAMPLE_REJECTED: ${name}`);
  const kills = Object.fromEntries(Object.entries(c.MUTANTS).map(([name, m]) =>
    [name, valid.find(([, x]) => trial(m, c, x)[0] === false)?.[0] ?? null]));
  const count = Object.keys(kills).length;
  if (count < 3 || count > 5) problems.push(`MUTANT_COUNT: ${count} (need 3-5)`);
  const survivors = Object.keys(kills).filter((k) => kills[k] === null);
  if (survivors.length) problems.push(`MUTANT_SURVIVED: ${JSON.stringify(survivors)}`);
  if (problems.length) { console.error(problems.join("\n")); return 2; }
  const lock = { contract: basename(a.contract), contract_sha256: sha(a.contract), harness_sha256: sha(fileURLToPath(import.meta.url)),
    seed, cases: n, valid_witnesses: valid.length, mutants: kills, mutant_kill_rate: 1.0 };
  const lockPath = a.lock ?? join(dirname(a.contract), ".contract-lock.json");
  writeFileSync(lockPath, JSON.stringify(lock, null, 2) + "\n");
  console.log(JSON.stringify({ sealed: lockPath, lock_sha256: sha(lockPath), ...lock }));
  return 0;
}

function emit(a, vbom, code) {
  const text = JSON.stringify(vbom, finiteJSON, 2);
  if (a.out) writeFileSync(a.out, text + "\n");
  console.log(text);
  return code;
}

async function verify(a) {
  const lockPath = a.lock ?? join(dirname(a.contract), ".contract-lock.json");
  const vbom = { passed: false, failures: [], contract: a.contract, lock_sha256: sha(lockPath) };
  const lock = JSON.parse(readFileSync(lockPath, "utf8"));
  if (vbom.lock_sha256 !== a.pin) vbom.failures.push("TAMPERED_LOCK: .contract-lock.json does not match the pinned sha256");
  if (sha(a.contract) !== lock.contract_sha256) vbom.failures.push("TAMPERED_CONTRACT: contract sha256 differs from the lock");
  if (sha(fileURLToPath(import.meta.url)) !== lock.harness_sha256) vbom.failures.push("TAMPERED_HARNESS: lock.mjs sha256 differs from the lock");
  const seed = a.seed ?? lock.seed, n = a.cases ?? lock.cases;
  if (!Number.isSafeInteger(n) || n < 1) vbom.failures.push("INVALID_CASES: expected a positive integer");
  if (!Number.isSafeInteger(seed)) vbom.failures.push("INVALID_SEED: expected an integer");
  if (vbom.failures.length) return emit(a, vbom, 2); // refuse cold
  const c = await load(a.contract);
  const files = [a.impl, ...a.extra];
  const minimum = Math.min(c.MIN_WITNESSES ?? 50, Math.max(1, Math.floor(n / 4)));
  Object.assign(vbom, { contract_sha256: lock.contract_sha256, seed, cases: n, valid_cases: 0,
    implementation: Object.fromEntries(files.map((f) => [f, sha(f)])),
    escape_hatches: scan(files, c.FIXTURE_FORBIDDEN_LITERALS ?? []), counterexample: null });
  if (vbom.escape_hatches.length) {
    vbom.failures.push("ESCAPE_HATCH");
    return emit(a, vbom, 1);
  }
  const fn = (await load(a.impl))[c.ENTRY];
  for (const [name, [x, y]] of Object.entries(c.EXAMPLES ?? {})) {
    const [ok, got] = trial(fn, c, x);
    if (!ok || !same(got, y)) vbom.failures.push(`EXAMPLE_FAILED: ${name}`);
  }
  let valid = 0;
  for (const [i, x] of eachCase(c, seed, n)) {
    if (!c.requires(x)) continue;
    valid++;
    if (!trial(fn, c, x)[0]) {
      const [small, steps] = shrink(x, fn, c);
      const [accepted, got] = trial(fn, c, small);
      vbom.counterexample = { case: i, input: x, shrunk: small, got, shrink_steps: steps, error: accepted === null ? got : null };
      vbom.failures.push("COUNTEREXAMPLE");
      break;
    }
  }
  vbom.valid_cases = valid;
  if (vbom.counterexample === null && valid < minimum) {
    vbom.failures.push(`VACUOUS: seed ${seed} yielded ${valid} valid cases, need ${minimum}`);
    return emit(a, vbom, 2);
  }
  vbom.passed = vbom.failures.length === 0;
  return emit(a, vbom, vbom.passed ? 0 : 1);
}

async function cases(a) {
  const c = await load(a.contract);
  console.log(JSON.stringify([...eachCase(c, a.seed ?? c.SEED ?? 0, a.n ?? 5)].map(([, x]) => x)));
  return 0;
}

function parse(argv) {
  const a = { extra: [] }, pos = [];
  for (let k = 0; k < argv.length; k++) {
    const flag = argv[k].match(/^--(pin|lock|seed|cases|out|n)$/);
    if (flag) a[flag[1]] = ["seed", "cases", "n"].includes(flag[1]) ? Number(argv[++k]) : argv[++k];
    else pos.push(argv[k]);
  }
  [a.cmd, a.contract, a.impl, ...a.extra] = pos;
  return a;
}

const a = parse(process.argv.slice(2));
const commands = { seal, verify, cases };
if (!commands[a.cmd] || !a.contract || (a.cmd === "verify" && (!a.impl || !a.pin))) {
  console.error("usage: node lock.mjs seal|verify|cases CONTRACT [IMPL FILES...] [--pin SHA] [--seed S] [--cases N] [--n N]");
  process.exitCode = 2;
} else {
  process.exitCode = await commands[a.cmd](a);
}
