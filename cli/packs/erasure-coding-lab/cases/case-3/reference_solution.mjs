import { createHash } from "node:crypto";

// On-disk profile: values at labels 0..3 are the original pieces. Values at
// labels 4 and 5 extend the same degree-at-most-three polynomial at each offset.
const DATA = 4;
const TOTAL = 6;
const coordinates = [0, 1, 2, 3];

function multiply(a, b) {
  let value = 0;
  while (b !== 0) {
    if (b & 1) value ^= a;
    a <<= 1;
    if (a & 256) a ^= 0x11d;
    b >>>= 1;
  }
  return value;
}

function reciprocal(value) {
  if (value === 0) throw new Error("zero coefficient has no inverse");
  let power = value;
  let result = 1;
  for (let exponent = 254; exponent > 0; exponent >>>= 1) {
    if (exponent & 1) result = multiply(result, power);
    power = multiply(power, power);
  }
  return result;
}

// Interpolate at x from the four labels whose values are known.
function weightsAt(x, labels) {
  return labels.map(label => {
    let weight = 1;
    for (const other of labels) {
      if (other === label) continue;
      weight = multiply(weight, multiply(x ^ other, reciprocal(label ^ other)));
    }
    return weight;
  });
}

const rows = Array.from({ length: TOTAL }, (_, slot) => weightsAt(slot, coordinates));

function project(weights, shards, width) {
  const result = Buffer.alloc(width);
  weights.forEach((weight, slot) => {
    for (let offset = 0; offset < width; offset++) {
      result[offset] ^= multiply(weight, shards[slot][offset]);
    }
  });
  return result;
}

function digest(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

function completeStripe(data, width) {
  return [...data, ...rows.slice(DATA).map(weights => project(weights, data, width))];
}

// Store this stripe's manifest separately under the same trusted version.
export function encodeStripe(file) {
  if (!(file instanceof Uint8Array)) throw new TypeError("file must contain bytes");
  const width = Math.ceil(file.length / DATA);
  const data = coordinates.map(slot => {
    const shard = Buffer.alloc(width);
    shard.set(file.subarray(slot * width, (slot + 1) * width));
    return shard;
  });
  const shards = completeStripe(data, width);
  const manifest = { length: file.length, digests: shards.map(digest) };
  return { manifest, shards };
}

// The caller supplies the trusted manifest and reads indexed by physical slot.
// Omitted or null slots are offline. Returned slots stay in logical order.
export function verifyAndFilterShards(manifest, reads) {
  if (!Number.isSafeInteger(manifest.length) || manifest.length < 0 ||
      !Array.isArray(manifest.digests) || manifest.digests.length !== TOTAL ||
      !Array.isArray(reads) || reads.length > TOTAL) {
    throw new Error("invalid stripe metadata");
  }
  const width = Math.ceil(manifest.length / DATA);
  const goodSlots = [];
  const erasures = [];
  for (let slot = 0; slot < TOTAL; slot++) {
    const bytes = reads[slot];
    if (bytes instanceof Uint8Array && bytes.length === width &&
        digest(bytes) === manifest.digests[slot]) {
      goodSlots.push(slot);
    } else {
      erasures.push(slot);
    }
  }
  return { goodSlots, erasures };
}

export function reconstructAndScrubStripe(manifest, reads) {
  const { goodSlots, erasures } = verifyAndFilterShards(manifest, reads);
  if (goodSlots.length < DATA) throw new Error("insufficient verified shards");
  const chosen = goodSlots.slice(0, DATA);
  const observations = chosen.map(slot => reads[slot]);
  const width = Math.ceil(manifest.length / DATA);
  const data = coordinates.map(slot => project(weightsAt(slot, chosen), observations, width));
  const shards = completeStripe(data, width);
  if (verifyAndFilterShards(manifest, shards).erasures.length) {
    throw new Error("reconstructed stripe failed final scrub");
  }
  return { file: Buffer.concat(data).subarray(0, manifest.length), shards, repaired: erasures };
}
