// Shared test harness for the agent track.
// Each rung file hands runChecks() a table of checks. Every check runs
// against src/reference/ (or against FP_IMPL, a folder relative to
// agent-track/). Without FP_IMPL, the trap-catching checks also run against
// src/traps/ and must fail there.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const TRACK = fileURLToPath(new URL('..', import.meta.url));

async function loadFrom(dir, moduleName) {
  return import(pathToFileURL(join(dir, moduleName)).href);
}

// deps: sibling modules (such as arena.mjs) loaded from the same folder and
// handed to every check as its second argument.
async function loadDeps(dir, deps) {
  const out = {};
  for (const name of deps) out[name.replace(".mjs", "")] = await loadFrom(dir, name);
  return out;
}

export async function runChecks(rung, moduleName, checks, trapCatchers, deps = []) {
  const own = process.env.FP_IMPL;
  const dir = resolve(TRACK, own || 'src/reference');
  const impl = await loadFrom(dir, moduleName);
  const implDeps = await loadDeps(dir, deps);
  for (const [name, check] of Object.entries(checks)) {
    test(`${rung} ${name}`, () => check(impl, implDeps));
  }
  if (own) return;
  const trapDir = resolve(TRACK, 'src/traps');
  const trap = await loadFrom(trapDir, moduleName);
  const trapDeps = await loadDeps(trapDir, deps);
  for (const name of trapCatchers) {
    if (!checks[name]) throw new Error(`unknown trap catcher: ${name}`);
    test(`${rung} trap is caught by: ${name}`, () => {
      assert.throws(() => checks[name](trap, trapDeps), `"${name}" passed on src/traps/${moduleName}; it should catch the trap`);
    });
  }
}

// Mulberry32: a small seeded generator, so every run sees the same inputs.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LEFT = 1;
const RIGHT = 2;
const UP = 4;
const ATTACK = 8;

function nextHeld(rand, toward) {
  let held = 0;
  if (rand() < 0.55) held |= toward;
  if (rand() < 0.2) held |= toward === RIGHT ? LEFT : RIGHT;
  if (rand() < 0.15) held |= UP;
  if (rand() < 0.3) held |= ATTACK;
  return held;
}

// Sticky, human-like input script: [p0, p1] per frame. Player 0 tends to
// walk right and player 1 left, so they meet and trade hits.
export function inputScript(seed, frames) {
  const rand = rng(seed);
  const out = [];
  let p0 = 0;
  let p1 = 0;
  for (let f = 0; f < frames; f++) {
    if (rand() < 0.25) p0 = nextHeld(rand, RIGHT);
    if (rand() < 0.25) p1 = nextHeld(rand, LEFT);
    out.push([p0, p1]);
  }
  return out;
}

export function shuffle(rand, items) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
