// Input is one JSON object per independently sampled player, one match per player.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { implementation } from './test/implementation.mjs';
const { assess, snap } = await implementation('04');

function upper95(reviewed, players) {
  const fraction = reviewed / players;
  if (reviewed === 0) return -Math.expm1(Math.log(0.05) / players);
  if (reviewed === players) return 1;
  // Invert the one-sided binomial Chernoff bound; upper is conservative.
  let low = fraction;
  let high = 1;
  for (let i = 0; i < 56; i++) {
    const p = (low + high) / 2;
    const divergence = fraction * Math.log(fraction / p) + (1 - fraction) * Math.log((1 - fraction) / (1 - p));
    if (players * divergence >= -Math.log(0.05)) high = p;
    else low = p;
  }
  return high;
}

export function audit(rows) {
  const players = new Set();
  let reviewed = 0;
  for (const { player, shots } of rows) {
    if (typeof player !== 'string' || !player || players.has(player)) throw new Error('expected one anonymous row per player');
    if (!Array.isArray(shots) || !shots.length) throw new Error('empty or invalid match');
    players.add(player);
    const decision = assess(shots.map(({ yaw, intervalMs }) => snap(yaw, intervalMs)));
    if (decision.decision === 'review') reviewed++;
  }
  if (!players.size) throw new Error('no labelled sessions supplied');
  const upper = upper95(reviewed, players.size);
  return { players: players.size, reviewed, upper95: upper, meetsBudget: upper <= 0.0001 };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2]) throw new Error('usage: node audit-cohort.mjs path/to/labelled-sessions.jsonl');
  const lines = (await readFile(process.argv[2], 'utf8')).split(/\r?\n/).filter(line => line.trim().length);
  console.log(JSON.stringify(audit(lines.map(line => JSON.parse(line))), null, 2));
}
