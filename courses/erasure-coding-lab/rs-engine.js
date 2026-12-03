// Arithmetic in GF(2^8). Repeated multiplication by x visits all 255
// nonzero bytes modulo x^8 + x^4 + x^3 + x^2 + 1 (0x11d).
const powers = new Uint8Array(510);
const logs = new Uint8Array(256);
let power = 1;
for (let i = 0; i < 255; i++) {
  powers[i] = power;
  powers[i + 255] = power;
  logs[power] = i;
  power <<= 1;
  if (power & 0x100) power ^= 0x11d;
}

function byte(value) {
  if (!Number.isInteger(value) || value < 0 || value > 255) {
    throw new RangeError('A field element must be an integer from 0 to 255.');
  }
  return value;
}

function product(a, b) {
  return a === 0 || b === 0 ? 0 : powers[logs[a] + logs[b]];
}

export function add(a, b) {
  return byte(a) ^ byte(b);
}

export function mul(a, b) {
  return product(byte(a), byte(b));
}

export function log(a) {
  if (byte(a) === 0) throw new RangeError('Zero has no field logarithm.');
  return logs[a];
}

export function exp(n) {
  if (!Number.isSafeInteger(n)) throw new RangeError('Expected an integer exponent.');
  return powers[((n % 255) + 255) % 255];
}

export function inv(a) {
  if (byte(a) === 0) throw new RangeError('Zero has no multiplicative inverse.');
  return powers[255 - logs[a]];
}

// The empty product is 1, including when a is zero.
export function pow(a, n) {
  byte(a);
  if (!Number.isSafeInteger(n)) throw new RangeError('Expected an integer exponent.');
  if (n === 0) return 1;
  if (a !== 0) return exp(logs[a] * (n % 255));
  if (n < 0) throw new RangeError('Zero has no negative power.');
  return 0;
}

function byteRow(row) {
  if (row instanceof Uint8Array) return row;
  if (!Array.isArray(row)) throw new TypeError('Expected a row of bytes.');
  return Uint8Array.from(row, byte);
}

function identity(size) {
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => Number(r === c)));
}

// Add coefficient times source into target, one byte position at a time.
function addScaled(target, source, coefficient) {
  if (coefficient === 0) return;
  for (let i = 0; i < target.length; i++) {
    target[i] ^= product(coefficient, source[i]);
  }
}

function elimination(matrix, steps) {
  const size = matrix.length;
  const unit = identity(size);
  const rows = Array.from(matrix, (row, i) => {
    const values = byteRow(row);
    if (values.length !== size) throw new RangeError('The matrix must be square.');
    return [...values, ...unit[i]];
  });
  function record(label) {
    if (steps) steps.push({ label, matrix: rows.map(row => row.slice()) });
  }
  record('Start with the surviving rows on the left and the identity on the right.');
  for (let col = 0; col < size; col++) {
    const pivot = rows.findIndex((row, i) => i >= col && row[col] !== 0);
    if (pivot < 0) throw new RangeError('Singular matrix: the surviving rows do not give enough independent equations.');
    if (pivot !== col) {
      [rows[col], rows[pivot]] = [rows[pivot], rows[col]];
      record(`Swap rows ${col + 1} and ${pivot + 1}.`);
    }
    const scale = inv(rows[col][col]);
    if (scale !== 1) {
      rows[col] = rows[col].map(value => product(value, scale));
      record(`Multiply row ${col + 1} by ${scale} to make its pivot 1.`);
    }
    rows.forEach((row, i) => {
      const coefficient = row[col];
      if (i === col || coefficient === 0) return;
      addScaled(row, rows[col], coefficient);
      record(`Add ${coefficient} times row ${col + 1} to row ${i + 1} to clear column ${col + 1}.`);
    });
  }
  record('Left side is the identity. Read the inverse on the right.');
  return rows.map(row => row.slice(size));
}

export function invert(matrix) {
  if (!Array.isArray(matrix) || matrix.length === 0) {
    throw new RangeError('Expected a nonempty square matrix.');
  }
  return elimination(matrix);
}

function dimensions(k, m, kind) {
  if (!Number.isInteger(k) || !Number.isInteger(m) || k < 1 || m < 1 || k + m > 256) {
    throw new RangeError('Use at least one data and one parity shard, up to 256 total.');
  }
  if (kind === 'xor' && m !== 1) throw new RangeError('Single XOR parity uses m = 1.');
  if ((kind === 'raid6' || kind === 'duplicate') && m !== 2) {
    throw new RangeError('This example uses two parity shards.');
  }
}

function combine(coefficients, inputs) {
  const output = new Uint8Array(inputs[0].length);
  coefficients.forEach((weight, i) => addScaled(output, inputs[i], weight));
  return output;
}

export function generator(k, m, kind = 'vandermonde') {
  dimensions(k, m, kind);
  const top = identity(k);
  const parity = Array.from({ length: m }, () => Array(k).fill(1));
  switch (kind) {
    case 'xor':
    case 'duplicate':
      return top.concat(parity);
    case 'raid6':
      parity[1] = parity[1].map((_, c) => exp(c));
      return top.concat(parity);
    case 'cauchy':
      // Disjoint point sets ensure every denominator is nonzero.
      return top.concat(parity.map((row, r) => row.map((_, c) => inv((k + r) ^ c))));
    case 'vandermonde': {
      const evaluation = point => Array.from({ length: k }, (_, c) => pow(point, c));
      // Right-multiply every evaluation row by the same inverse. This gives
      // the first k rows the identity and preserves every k-row determinant's
      // nonzero status.
      const basis = invert(top.map((_, r) => evaluation(r)));
      return top.concat(parity.map((_, r) => Array.from(combine(evaluation(k + r), basis))));
    }
    default:
      throw new RangeError(`Unknown generator: ${kind}.`);
  }
}

function sameWidth(rows) {
  if (rows.some(row => row.length !== rows[0].length)) {
    throw new RangeError('All present shards must have equal byte length.');
  }
}

function encodeRows(data, matrix) {
  const parity = matrix.slice(data.length).map(row => combine(row, data));
  return data.map(row => Uint8Array.from(row)).concat(parity);
}

export function encode(data, m, kind = 'vandermonde') {
  if (!Array.isArray(data)) throw new TypeError('Expected an array of data shards.');
  const matrix = generator(data.length, m, kind);
  const rows = Array.from(data, byteRow);
  sameWidth(rows);
  return encodeRows(rows, matrix);
}

// Each input row spans the same byte offsets. Pass null for a known erasure.
// For a sector failure, call this on the affected offset(s) independently.
export function recover(shards, k, m, kind = 'vandermonde', trace = false) {
  const matrix = generator(k, m, kind);
  if (!Array.isArray(shards) || shards.length !== k + m) {
    throw new RangeError('Expected one shard or null for every generator row.');
  }
  const rows = Array.from(shards, row => row === null ? null : byteRow(row));
  const present = rows.flatMap((row, i) => row === null ? [] : [i]);
  if (present.length < k) {
    throw new RangeError(`Only ${present.length} readable shards. Need at least ${k} to recover uniquely.`);
  }
  const selected = present.slice(0, k);
  sameWidth(present.map(i => rows[i]));
  const steps = [];
  const inverse = elimination(selected.map(i => matrix[i]), trace ? steps : null);
  const survivors = selected.map(i => rows[i]);
  const data = inverse.map(row => combine(row, survivors));
  const rebuilt = encodeRows(data, matrix);
  // k survivors alone always fit a full-rank system. Additional survivors
  // can expose a contradiction. Trusted checksums are still needed when
  // corruption happens to fit the equations.
  for (const i of present) {
    if (rows[i].some((value, j) => value !== rebuilt[i][j])) {
      throw new Error('Surviving shards disagree with the rebuilt codeword. Check trusted checksums.');
    }
  }
  return { shards: rebuilt, selected, inverse, steps };
}

// CRC-32/ISO-HDLC, reflected polynomial 0xedb88320.
export function crc32(bytes) {
  let crc = 0xffffffff;
  for (const value of byteRow(bytes)) {
    crc ^= value;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// Checksums come from a trusted copy made before damage. Null is an already
// located erasure; the return value identifies only newly discovered damage.
export function verify(shards, checksums) {
  if (!Array.isArray(shards) || !checksums || checksums.length !== shards.length) {
    throw new RangeError('Expected one trusted checksum per shard.');
  }
  const mismatches = [];
  for (let i = 0; i < shards.length; i++) {
    const checksum = checksums[i];
    if (!Number.isInteger(checksum) || checksum < 0 || checksum > 0xffffffff) {
      throw new RangeError('Expected an unsigned 32-bit checksum.');
    }
    if (shards[i] !== null && crc32(shards[i]) !== checksum) mismatches.push(i);
  }
  return mismatches;
}

// Residuals = recomputed parity XOR stored parity. With one bad data byte
// at position i, residual Q is 2^i times residual P in the field.
export function syndromes(shards, k) {
  const matrix = generator(k, 2, 'raid6');
  if (!Array.isArray(shards) || shards.length !== k + 2) {
    throw new RangeError('Expected all k data shards and both RAID-6 parity shards.');
  }
  const rows = Array.from(shards, byteRow);
  sameWidth(rows);
  const data = rows.slice(0, k);
  const p = combine(matrix[k], data);
  const q = combine(matrix[k + 1], data);
  addScaled(p, rows[k], 1);
  addScaled(q, rows[k + 1], 1);
  return { p, q };
}
