// On disk, slots 0 through k-1 store data. Each later slot stores a
// Cauchy-weighted sum of those data shards, byte by byte over GF(256).
const powers = new Uint8Array(510);
const logs = new Uint8Array(256);
let value = 1;
for (let exponent = 0; exponent < 255; exponent++) {
  powers[exponent] = powers[exponent + 255] = value;
  logs[value] = exponent;
  value <<= 1;
  if (value & 0x100) value ^= 0x11d;
}

function multiply(a, b) {
  if (a === 0 || b === 0) return 0;
  return powers[logs[a] + logs[b]];
}

function inverse(a) {
  if (a === 0) throw new RangeError("zero has no multiplicative inverse");
  return powers[255 - logs[a]];
}

function equation(slot, bytes, k) {
  // The first k entries describe this shard's equation. Append the actual
  // bytes so every elimination step also runs on the right-hand side.
  const row = new Uint8Array(k + bytes.length);
  if (slot < k) {
    row[slot] = 1;
  } else {
    for (let j = 0; j < k; j++) row[j] = inverse(slot ^ j);
  }
  row.set(bytes, k);
  return row;
}

function solve(rows, k) {
  for (let col = 0; col < k; col++) {
    const pivot = rows.findIndex((row, i) => i >= col && row[col] !== 0);
    if (pivot === -1) throw new Error("singular survivor matrix");
    [rows[col], rows[pivot]] = [rows[pivot], rows[col]];
    const pivotRow = rows[col];
    const scale = inverse(pivotRow[col]);
    for (let i = col; i < pivotRow.length; i++) {
      pivotRow[i] = multiply(pivotRow[i], scale);
    }
    for (const row of rows) {
      if (row === pivotRow || row[col] === 0) continue;
      const factor = row[col];
      for (let i = col; i < row.length; i++) {
        row[i] ^= multiply(factor, pivotRow[i]);
      }
    }
  }
  return rows.map(row => row.slice(k));
}

// The caller supplies verified shards. A null slot is a known erasure.
export function rebuild(slots, k) {
  if (!Array.isArray(slots) || !Number.isInteger(k) || k < 1 || k > slots.length || slots.length > 256) {
    throw new RangeError("expected k data slots in a stripe of at most 256 shards");
  }
  const rows = [];
  let width;
  for (const [slot, bytes] of slots.entries()) {
    if (bytes === null) continue;
    if (!(bytes instanceof Uint8Array)) throw new TypeError("expected shard bytes or null");
    width ??= bytes.length;
    if (width !== bytes.length) throw new RangeError("shard widths differ");
    if (rows.length < k) rows.push(equation(slot, bytes, k));
  }
  if (rows.length < k) throw new Error("insufficient survivors");
  return solve(rows, k);
}
