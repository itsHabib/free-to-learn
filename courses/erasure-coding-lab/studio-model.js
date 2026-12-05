// Pure experiment logic for the five-step Watch & Poke studio.
// No DOM here: studio.js draws, this file decides what happened.
import { mul, inv, encode, recover, crc32, verify } from './rs-engine.js';

// Step 1: three full copies versus two check shards, both surviving any two dead drives.
export function copiesVersusChecks(dataDrives) {
  if (!Number.isInteger(dataDrives) || dataDrives < 2 || dataDrives > 12) throw new RangeError('Use 2 to 12 data drives.');
  const copyDrives = dataDrives * 3;
  const checkDrives = dataDrives + 2;
  return {
    copyDrives, checkDrives,
    copyExtra: copyDrives - dataDrives,
    checkExtra: 2,
    copyPairs: countSurvivingPairs(copyDrives, pair => copiesSurvive(pair, dataDrives)),
    checkPairs: countSurvivingPairs(checkDrives, pair => checksSurvive(pair, dataDrives))
  };
}

function countSurvivingPairs(total, survives) {
  let tried = 0, survived = 0;
  for (let a = 0; a < total; a++) {
    for (let b = a + 1; b < total; b++) {
      tried++;
      if (survives([a, b])) survived++;
    }
  }
  return { tried, survived };
}

// Copy c of video v lives on drive c * dataDrives + v, so each video sits on three drives.
function copiesSurvive(dead, dataDrives) {
  for (let video = 0; video < dataDrives; video++) {
    const homes = [0, 1, 2].map(c => c * dataDrives + video);
    if (homes.every(drive => dead.includes(drive))) return false;
  }
  return true;
}

function checksSurvive(dead, dataDrives) {
  const data = Array.from({ length: dataDrives }, (_, i) => [(17 * i + 3) % 256, (29 * i + 11) % 256]);
  const shards = encode(data, 2, 'cauchy');
  const damaged = shards.map((row, i) => dead.includes(i) ? null : row);
  const { shards: rebuilt } = recover(damaged, dataDrives, 2, 'cauchy');
  return rebuilt.every((row, i) => row.every((value, j) => value === shards[i][j]));
}

// Step 2: one sum drive. Values are single digits so the candidate list stays readable.
export const SUM_DRIVES = [4, 7, 1, 6];

export function sumRepair(lostCount) {
  if (lostCount !== 1 && lostCount !== 2) throw new RangeError('Lose one or two drives.');
  const total = SUM_DRIVES.reduce((s, v) => s + v, 0);
  const lost = lostCount === 1 ? [1] : [1, 2];
  const known = SUM_DRIVES.reduce((s, v, i) => lost.includes(i) ? s : s + v, 0);
  const missing = total - known;
  if (lostCount === 1) return { total, lost, missing, candidates: [[missing]] };
  const candidates = [];
  for (let a = 0; a <= 9; a++) {
    const b = missing - a;
    if (b >= 0 && b <= 9) candidates.push([a, b]);
  }
  return { total, lost, missing, candidates };
}

// Step 3: four data points fix one smooth curve; two extra points sit on the same curve.
export const CURVE_DATA = [3, 5, 5, 4];
export const CURVE_XS = [0, 1, 2, 3, 4, 5];
const LOSS_ORDER = [1, 4, 2];

export function lagrange(points, x) {
  let sum = 0;
  for (const [xi, yi] of points) {
    let term = yi;
    for (const [xj] of points) if (xj !== xi) term *= (x - xj) / (xi - xj);
    sum += term;
  }
  return sum;
}

export function curvePoints() {
  const base = CURVE_DATA.map((y, x) => [x, y]);
  return CURVE_XS.map(x => [x, lagrange(base, x)]);
}

export function curveRepair(lostCount) {
  if (!Number.isInteger(lostCount) || lostCount < 0 || lostCount > 3) throw new RangeError('Lose 0 to 3 points.');
  const all = curvePoints();
  const lost = LOSS_ORDER.slice(0, lostCount);
  const survivors = all.filter((_, i) => !lost.includes(i));
  if (survivors.length >= 4) {
    const fit = survivors.slice(0, 4);
    const exact = all.every(([x, y]) => Math.abs(lagrange(fit, x) - y) < 1e-9);
    return { all, lost, survivors, unique: exact, rival: null };
  }
  // Fewer than four survivors: add a bump that is zero at every survivor.
  const rival = x => lagrange(all.slice(0, 4), x) + 0.4 * survivors.reduce((p, [sx]) => p * (x - sx), 1);
  return { all, lost, survivors, unique: false, rival };
}

// Step 4: ordinary products outgrow a byte; the byte wheel keeps every answer inside one byte.
export function byteMath(a, b) {
  if (![a, b].every(v => Number.isInteger(v) && v >= 1 && v <= 255)) throw new RangeError('Use bytes from 1 to 255.');
  const ordinary = a * b;
  const wheel = mul(a, b);
  const undone = mul(wheel, inv(b));
  return { a, b, ordinary, fitsByte: ordinary <= 255, wheel, undone, wheelBigger: wheel > a };
}

// Step 5: one shard silently flips a bit. Rebuild with or without checking fingerprints first.
export const ROT_FILE = 'FREE TO LEARN!!!';

export function bitRot(rotShard, checkFirst) {
  if (!Number.isInteger(rotShard) || rotShard < 0 || rotShard > 5) throw new RangeError('Pick shard 1 to 6.');
  const bytes = Array.from(ROT_FILE, ch => ch.charCodeAt(0));
  const data = [0, 1, 2, 3].map(i => bytes.slice(i * 4, i * 4 + 4));
  const clean = encode(data, 2, 'cauchy');
  const fingerprints = clean.map(row => crc32(row));
  const stored = clean.map(row => Uint8Array.from(row));
  stored[rotShard][1] ^= 0b00000100;
  const flagged = checkFirst ? verify(stored, fingerprints) : [];
  const readable = stored.map((row, i) => flagged.includes(i) ? null : row);
  const used = readable.flatMap((row, i) => row ? [i] : []).slice(0, 4);
  const firstFour = readable.map((row, i) => used.includes(i) ? row : null);
  const { shards } = recover(firstFour, 4, 2, 'cauchy');
  const text = shards.slice(0, 4).flatMap(row => Array.from(row)).map(c => String.fromCharCode(c)).join('');
  return { flagged, used, text, correct: text === ROT_FILE };
}
