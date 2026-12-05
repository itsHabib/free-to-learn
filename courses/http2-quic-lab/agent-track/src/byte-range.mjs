// A model event carries at most 64 KiB. A distant valid offset costs no memory by itself.
export const maxEventBytes = 65536;

export function count(value, maximum = Number.MAX_SAFE_INTEGER) {
  if (!Number.isSafeInteger(value) || value < 0 || value > maximum) {
    throw new RangeError('count outside model range');
  }
  return value;
}

export function endOffset(offset, length) {
  count(offset);
  count(length, maxEventBytes);
  return count(offset + length);
}
