// Rung 3 reference: grouped-query attention (GQA) and signed 4-bit (INT4) KV storage.
// GQA: several query heads share one key/value head, so the cache stores fewer heads.
// INT4: each group of numbers keeps one shared scale (the "yardstick") and a
// signed whole number from -8 to 7 per value, two values packed per byte.
import { attend } from './core.mjs';

export const INT4_MIN = -8;
export const INT4_MAX = 7;

/** Query head h reads key/value head floor(h / groupSize), groupSize = nHeads / nKvHeads. */
export function kvHeadFor(h, nHeads, nKvHeads) {
  return Math.floor(h / (nHeads / nKvHeads));
}

export function attendGqa(model, q, keys, values) {
  return attend(model, q, keys, values, kvHeadFor);
}

/** Cache bytes for `len` tokens: only the KV heads are stored. */
export function kvCacheBytes(model, len, bytesPerNumber = 8) {
  return len * 2 * model.nKvHeads * model.headDim * bytesPerNumber;
}

/** Quantize one group symmetrically. scale = largest magnitude / 7. An all-zero group has scale 0. */
export function quantizeGroup(values) {
  let maxAbs = 0;
  for (const v of values) maxAbs = Math.max(maxAbs, Math.abs(v));
  if (maxAbs === 0) return { codes: new Array(values.length).fill(0), scale: 0 };
  const scale = maxAbs / INT4_MAX;
  const codes = Array.from(values, (v) => Math.max(INT4_MIN, Math.min(INT4_MAX, Math.round(v / scale))));
  return { codes, scale };
}

export function dequantizeGroup(codes, scale) {
  return Float64Array.from(codes, (c) => c * scale);
}

/** Two signed codes per byte: even index in the low nibble, odd index in the high nibble. */
export function packNibbles(codes) {
  const out = new Uint8Array(Math.ceil(codes.length / 2));
  for (let i = 0; i < codes.length; i++) out[i >> 1] |= (codes[i] & 0xf) << ((i & 1) * 4);
  return out;
}

/** Read nibbles back and sign-extend: stored 8..15 mean -8..-1 (two's complement). */
export function unpackNibbles(bytes, length) {
  const codes = new Array(length);
  for (let i = 0; i < length; i++) {
    const nibble = (bytes[i >> 1] >> ((i & 1) * 4)) & 0xf;
    codes[i] = nibble >= 8 ? nibble - 16 : nibble;
  }
  return codes;
}

export function quantizeInt4(values, groupSize = 8) {
  const data = Float64Array.from(values);
  const nGroups = Math.ceil(data.length / groupSize);
  const scales = new Float64Array(nGroups);
  const codes = [];
  for (let g = 0; g < nGroups; g++) {
    const group = quantizeGroup(data.subarray(g * groupSize, (g + 1) * groupSize));
    scales[g] = group.scale;
    codes.push(...group.codes);
  }
  return { packed: packNibbles(codes), scales, length: data.length, groupSize };
}

export function dequantizeInt4(qt) {
  const codes = unpackNibbles(qt.packed, qt.length);
  return Float64Array.from(codes, (c, i) => c * qt.scales[Math.floor(i / qt.groupSize)]);
}

/** Storage for n numbers: half a byte each plus one scale per group (16-bit scales by default). */
export function int4Bytes(n, groupSize = 8, bytesPerScale = 2) {
  return Math.ceil(n / 2) + Math.ceil(n / groupSize) * bytesPerScale;
}
