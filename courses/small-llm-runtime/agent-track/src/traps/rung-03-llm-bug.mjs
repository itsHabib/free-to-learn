// Rung 3 trap: two bugs an unguided agent commonly ships together.
// 1. unpackNibbles returns 0..15 and forgets that 8..15 encode -8..-1,
//    so a loud negative value comes back as a large positive one.
// 2. quantizeGroup divides by a zero scale for an all-zero group, giving NaN codes.
//    Bitwise packing happens to turn NaN into 0, which hides it in the packed path;
//    any float path (an error profiler, a fused kernel) sees NaN.
import { packNibbles, INT4_MIN, INT4_MAX } from '../reference/rung-03-gqa-int4.mjs';
export { INT4_MIN, INT4_MAX, kvHeadFor, attendGqa, kvCacheBytes, packNibbles, dequantizeGroup, int4Bytes } from '../reference/rung-03-gqa-int4.mjs';

export function quantizeGroup(values) {
  let maxAbs = 0;
  for (const v of values) maxAbs = Math.max(maxAbs, Math.abs(v));
  const scale = maxAbs / INT4_MAX; // BUG: no guard for maxAbs === 0
  const codes = Array.from(values, (v) => Math.max(INT4_MIN, Math.min(INT4_MAX, Math.round(v / scale))));
  return { codes, scale };
}

export function unpackNibbles(bytes, length) {
  const codes = new Array(length);
  for (let i = 0; i < length; i++) codes[i] = (bytes[i >> 1] >> ((i & 1) * 4)) & 0xf; // BUG: no sign extension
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
