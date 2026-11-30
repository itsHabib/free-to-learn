// Shared arithmetic, arm64 NZCV flag, frame-layout, and coverage model
// used identically by lab.mjs and bench/bench.mjs.

export const MAX_PAYLOAD_LIMIT = 64;
export const DIAG_ARENA_SIZE = 32;
export const FRAME_LAYOUT = {
  structSize: 12,
  fields: [
    { name: 'payload[8]', offset: 0, size: 8, kind: 'buffer' },
    { name: 'role_tag', offset: 8, size: 2, kind: 'control' },
    { name: 'status', offset: 10, size: 2, kind: 'control' },
  ],
  callerFrame: [
    { name: 'saved x29 (fp)', offset: 16, size: 8, kind: 'frame' },
    { name: 'saved x30 (lr)', offset: 24, size: 8, kind: 'frame' },
  ],
};

export const DIAG_ARENA_LAYOUT = {
  structSize: 32,
  fields: [
    { name: 'payload[8]', offset: 0, size: 8, kind: 'buffer' },
    { name: 'role_tag', offset: 8, size: 2, kind: 'control' },
    { name: 'status', offset: 10, size: 2, kind: 'control' },
    { name: 'pad', offset: 12, size: 4, kind: 'pad' },
    { name: 'saved_fp_slot', offset: 16, size: 8, kind: 'frame' },
    { name: 'saved_lr_slot', offset: 24, size: 8, kind: 'frame' },
  ],
  sentinels: {
    role_tag: 0x1001,
    status: 0x0001,
    pad: 0x00000000,
    saved_fp_slot: 0x7ffee0001020n,
    saved_lr_slot: 0x1000008a4n,
  },
};

export function initDiagArenaBytes() {
  const bytes = new Array(DIAG_ARENA_SIZE).fill(0);
  bytes[8] = 0x01;
  bytes[9] = 0x10;
  bytes[10] = 0x01;
  bytes[11] = 0x00;
  let fp = DIAG_ARENA_LAYOUT.sentinels.saved_fp_slot;
  for (let i = 0; i < 8; i++) {
    bytes[16 + i] = Number(fp & 0xffn);
    fp >>= 8n;
  }
  let lr = DIAG_ARENA_LAYOUT.sentinels.saved_lr_slot;
  for (let i = 0; i < 8; i++) {
    bytes[24 + i] = Number(lr & 0xffn);
    lr >>= 8n;
  }
  return bytes;
}

export function toInt16(n) {
  const u = n & 0xffff;
  return u >= 0x8000 ? u - 0x10000 : u;
}

export function toUint16(n) {
  return n & 0xffff;
}

export function parseHeaderInput(raw) {
  if (typeof raw === 'number' && Number.isInteger(raw)) {
    if (raw < -32768 || raw > 65535) {
      throw new RangeError(`16-bit header value out of range: ${raw}`);
    }
    return toInt16(raw);
  }
  const s = String(raw).trim();
  if (!/^-?(?:0x[0-9a-f]+|\d+)$/i.test(s)) {
    throw new Error(`invalid 16-bit header value: ${raw}`);
  }
  const parsed = Number.parseInt(s, s.toLowerCase().startsWith('0x') || s.toLowerCase().startsWith('-0x') ? 16 : 10);
  if (!Number.isInteger(parsed) || parsed < -32768 || parsed > 65535) {
    throw new RangeError(`16-bit header value out of range: ${raw}`);
  }
  return toInt16(parsed);
}

export function encodeLittleEndian16(len) {
  const i16 = toInt16(len);
  const u16 = toUint16(i16);
  const lo = u16 & 0xff;
  const hi = (u16 >> 8) & 0xff;
  const hexByte = b => b.toString(16).padStart(2, '0');
  const bits = Array.from({ length: 16 }, (_, idx) => (u16 >> (15 - idx)) & 1);
  return {
    i16,
    u16,
    lo,
    hi,
    wireHex: `${hexByte(lo)} ${hexByte(hi)}`,
    u16Hex: `0x${u16.toString(16).padStart(4, '0')}`,
    bits,
    signBit: bits[0],
  };
}

export function buggyPlanCopy(len) {
  const i16 = toInt16(len);
  if (i16 > MAX_PAYLOAD_LIMIT) return 0;
  return toUint16(i16);
}

export function fixedPlanCopy(len) {
  const u16 = toUint16(len);
  if (u16 > MAX_PAYLOAD_LIMIT) return 0;
  return u16;
}

// Exact 32-bit arm64 NZCV computation for `cmp w0, #0x40` (`w0 = sxth(len)`).
export function arm64FlagsForCmp64(len) {
  const i16 = toInt16(len);
  const w0 = i16 >>> 0;
  const imm = MAX_PAYLOAD_LIMIT >>> 0;
  const res = (w0 - imm) >>> 0;
  const N = (res >>> 31) & 1;
  const Z = res === 0 ? 1 : 0;
  const C = w0 >= imm ? 1 : 0;
  const V = (((w0 ^ imm) & (w0 ^ res)) >>> 31) & 1;
  const gt = Z === 0 && N === V;
  const hi = C === 1 && Z === 0;
  return {
    i16,
    w0Hex: `0x${w0.toString(16).padStart(8, '0')}`,
    resHex: `0x${res.toString(16).padStart(8, '0')}`,
    N,
    Z,
    C,
    V,
    gt,
    hi,
    buggySelectsZero: gt,
    fixedSelectsZero: hi,
    buggyResult: gt ? 0 : toUint16(i16),
    fixedResult: hi ? 0 : toUint16(i16),
  };
}

function overlapBytes(planned, start, size) {
  if (planned <= start) return 0;
  const avail = planned - start;
  return avail < size ? avail : size;
}

export function auditFrameBounds(plannedBytes) {
  const planned = Math.max(0, Math.trunc(plannedBytes));
  const payloadOk = Math.min(planned, 8);
  const pastPayload = planned > 8 ? planned - 8 : 0;
  const roleTagOverlap = overlapBytes(planned, 8, 2);
  const statusOverlap = overlapBytes(planned, 10, 2);
  const pastFrame = planned > 12 ? planned - 12 : 0;
  return {
    planned,
    payloadOk,
    pastPayload,
    roleTagOverlap,
    statusOverlap,
    pastFrame,
  };
}

export function classifyEdge(len) {
  const i16 = toInt16(len);
  if (i16 === 0) return 0;
  if (i16 >= 1 && i16 <= 63) return 1;
  if (i16 === 64) return 2;
  if (i16 < 0) return 3;
  return -1;
}

export function runCoverageAudit() {
  const happyTests = [4, 16, 32, 60];
  let happyMask = 0;
  let happyUnsafe = 0;
  for (const len of happyTests) {
    const edge = classifyEdge(len);
    if (edge >= 0) happyMask |= 1 << edge;
    if (buggyPlanCopy(len) > MAX_PAYLOAD_LIMIT) happyUnsafe++;
  }

  const specialMasks = [0x0000, 0x0040, 0x0041, 0x8000, 0xffff, 0xfffc];
  let rng = 0x5a17c0de >>> 0;
  let mutMask = happyMask;
  let mutUnsafe = 0;
  let mutIters = 0;
  let firstUnsafe = null;

  for (let step = 0; step < 64; step++) {
    const seed = happyTests[step % 4];
    const base = toUint16(seed);
    let candidate = 0;
    if (step < specialMasks.length) {
      candidate = base ^ specialMasks[step];
      if (step === 0) candidate = 0x0000;
      if (step === 1) candidate = 0x0040;
      if (step === 5) candidate = 0xfffc;
    } else {
      let x = rng;
      x = (x ^ (x << 13)) >>> 0;
      x = (x ^ (x >>> 17)) >>> 0;
      x = (x ^ (x << 5)) >>> 0;
      rng = x;
      const bit = 1 << (x & 15);
      candidate = (base ^ bit) & 0xffff;
      if ((x & 0x100) !== 0) candidate = (candidate ^ 0xffff) & 0xffff;
    }
    const mlen = toInt16(candidate);
    const edge = classifyEdge(mlen);
    if (edge >= 0) mutMask |= 1 << edge;
    const plan = buggyPlanCopy(mlen);
    if (plan > MAX_PAYLOAD_LIMIT) {
      mutUnsafe++;
      if (!firstUnsafe) firstUnsafe = { len: mlen, plan };
    }
    mutIters++;
    if ((mutMask & 0xf) === 0xf && firstUnsafe) break;
  }

  let buggyUnsafe = 0;
  let fixedUnsafe = 0;
  let fixedMaxPlan = 0;
  for (let u = 0; u <= 0xffff; u++) {
    const len = toInt16(u);
    const b = buggyPlanCopy(len);
    const f = fixedPlanCopy(len);
    if (b > MAX_PAYLOAD_LIMIT) buggyUnsafe++;
    if (f > MAX_PAYLOAD_LIMIT) fixedUnsafe++;
    if (f > fixedMaxPlan) fixedMaxPlan = f;
  }

  const countBits = m => [0, 1, 2, 3].filter(i => (m & (1 << i)) !== 0).length;
  return {
    happy: { corpus: happyTests, edgesHit: countBits(happyMask), edgesMask: happyMask, unsafe: happyUnsafe },
    mutator: { iterations: mutIters, edgesHit: countBits(mutMask), edgesMask: mutMask, unsafeFound: mutUnsafe, example: firstUnsafe },
    exhaustive: { total: 65536, buggyUnsafe, fixedUnsafe, fixedMaxPlan },
  };
}

function buildVariantSteps(flags, isFixed) {
  const w0Val = toInt16(flags.i16) >>> 0;
  const condTrue = isFixed ? flags.hi : flags.gt;
  const w8Val = condTrue ? 0 : w0Val;
  const planned = isFixed ? flags.fixedResult : flags.buggyResult;
  const nzcvRawNum = (((flags.N << 31) | (flags.Z << 30) | (flags.C << 29) | (flags.V << 28)) >>> 0);
  const w0Hex = `0x${w0Val.toString(16).padStart(8, '0')}`;
  const w8Hex = `0x${w8Val.toString(16).padStart(8, '0')}`;
  const x0Entry = `0x${w0Val.toString(16).padStart(16, '0')}`;
  const x0Planned = `0x${planned.toString(16).padStart(16, '0')}`;
  const nzcvHex = `0x${nzcvRawNum.toString(16).padStart(8, '0')}`;
  const nzcvActive = { N: flags.N, Z: flags.Z, C: flags.C, V: flags.V };
  const nzcvZero = { N: 0, Z: 0, C: 0, V: 0 };

  const cleanBytes = initDiagArenaBytes();
  const clamped = Math.min(planned, DIAG_ARENA_SIZE);
  const pastArena = Math.max(0, planned - DIAG_ARENA_SIZE);
  const sinkBytes = cleanBytes.slice();
  for (let i = 0; i < clamped; i++) {
    sinkBytes[i] = 0xaa;
  }

  const formatFields = bytes => {
    const u16 = off => bytes[off] | (bytes[off + 1] << 8);
    const u32 = off => (bytes[off] | (bytes[off + 1] << 8) | (bytes[off + 2] << 16) | (bytes[off + 3] << 24)) >>> 0;
    const u64 = off => {
      let v = 0n;
      for (let i = 7; i >= 0; i--) v = (v << 8n) | BigInt(bytes[off + i]);
      return v;
    };
    return {
      role_tag: `0x${u16(8).toString(16).padStart(4, '0')}`,
      status: `0x${u16(10).toString(16).padStart(4, '0')}`,
      pad: `0x${u32(12).toString(16).padStart(8, '0')}`,
      saved_fp_slot: `0x${u64(16).toString(16).padStart(16, '0')}`,
      saved_lr_slot: `0x${u64(24).toString(16).padStart(16, '0')}`,
    };
  };

  const overwrittenFor = fill => ({
    payload: Math.min(fill, 8),
    role_tag: fill > 8,
    status: fill > 10,
    pad: fill > 12,
    saved_fp_slot: fill > 16,
    saved_lr_slot: fill > 24,
  });

  return {
    cond: isFixed ? 'hi' : 'gt',
    condTrue,
    planned,
    steps: [
      {
        step: 0,
        stage: 'entry',
        w0: w0Hex,
        w8: '0x00000000',
        x0: x0Entry,
        nzcvRaw: '0x00000000',
        nzcv: nzcvZero,
        planned: 0,
        clampedFill: 0,
        pastArena: 0,
        fields: formatFields(cleanBytes),
        overwritten: overwrittenFor(0),
        bytes: cleanBytes.slice(),
      },
      {
        step: 1,
        stage: 'cmp',
        w0: w0Hex,
        w8: '0x00000000',
        x0: x0Entry,
        nzcvRaw: nzcvHex,
        nzcv: nzcvActive,
        planned: 0,
        clampedFill: 0,
        pastArena: 0,
        fields: formatFields(cleanBytes),
        overwritten: overwrittenFor(0),
        bytes: cleanBytes.slice(),
      },
      {
        step: 2,
        stage: 'csel',
        w0: w0Hex,
        w8: w8Hex,
        x0: x0Entry,
        nzcvRaw: nzcvHex,
        nzcv: nzcvActive,
        planned: 0,
        clampedFill: 0,
        pastArena: 0,
        fields: formatFields(cleanBytes),
        overwritten: overwrittenFor(0),
        bytes: cleanBytes.slice(),
      },
      {
        step: 3,
        stage: 'and',
        w0: w0Hex,
        w8: w8Hex,
        x0: x0Planned,
        nzcvRaw: nzcvHex,
        nzcv: nzcvActive,
        planned,
        clampedFill: 0,
        pastArena: 0,
        fields: formatFields(cleanBytes),
        overwritten: overwrittenFor(0),
        bytes: cleanBytes.slice(),
      },
      {
        step: 4,
        stage: 'sink',
        w0: w0Hex,
        w8: w8Hex,
        x0: x0Planned,
        nzcvRaw: nzcvHex,
        nzcv: nzcvActive,
        planned,
        clampedFill: clamped,
        pastArena,
        fields: formatFields(sinkBytes),
        overwritten: overwrittenFor(clamped),
        bytes: sinkBytes,
      },
    ],
  };
}

export function simulateTraceGate(len) {
  const enc = encodeLittleEndian16(len);
  const flags = arm64FlagsForCmp64(enc.i16);
  return {
    signed: enc.i16,
    unsigned: enc.u16,
    wireLe: enc.wireHex,
    buggy: buildVariantSteps(flags, false),
    fixed: buildVariantSteps(flags, true),
  };
}
