// Rung 1: a deterministic two-fighter arena in fixed-point integers.
// Positions and speeds are whole sub-units: 1 pixel = 256 sub-units.
// step() mutates the state in place and returns it, the way game loops do.

export const SUB = 256;
export const LEFT = 1;
export const RIGHT = 2;
export const UP = 4;
export const ATTACK = 8;
export const WIDTH = 320 * SUB;
export const FIELDS = ['x', 'y', 'vx', 'vy', 'hp', 'facing', 'cooldown', 'hits'];

const WALK = 2 * SUB;
const JUMP = 6 * SUB;
const GRAVITY = 80;
const FRICTION = 32;
const REACH = 36 * SUB;
const HEIGHT_REACH = 24 * SUB;
const DAMAGE = 7;
const KNOCK = 3 * SUB;
const COOLDOWN = 18;
const BODY = 20 * SUB;

function makeFighter(px, facing) {
  return { x: px * SUB, y: 0, vx: 0, vy: 0, hp: 100, facing, cooldown: 0, hits: 0 };
}

export function initialState() {
  return { frame: 0, fighters: [makeFighter(80, 1), makeFighter(240, -1)] };
}

function moveFighter(f, held) {
  const dir = (held & RIGHT ? 1 : 0) - (held & LEFT ? 1 : 0);
  if (dir !== 0) f.facing = dir;
  f.x = Math.max(0, Math.min(WIDTH, f.x + dir * WALK + f.vx));
  f.vx -= Math.sign(f.vx) * Math.min(Math.abs(f.vx), FRICTION);
  if (f.y === 0 && held & UP) f.vy = JUMP;
  f.y += f.vy;
  if (f.y <= 0) {
    f.y = 0;
    f.vy = 0;
  } else {
    f.vy -= GRAVITY;
  }
  if (f.cooldown > 0) f.cooldown -= 1;
}

// Bodies push apart instead of passing through each other.
function separate(a, b) {
  const gap = b.x - a.x;
  const overlap = BODY - Math.abs(gap);
  if (overlap <= 0) return;
  const side = gap >= 0 ? 1 : -1;
  const half = overlap >> 1;
  a.x = Math.max(0, Math.min(WIDTH, a.x - side * (overlap - half)));
  b.x = Math.max(0, Math.min(WIDTH, b.x + side * half));
}

function resolveAttack(att, def, held) {
  if (!(held & ATTACK) || att.cooldown !== 0) return;
  att.cooldown = COOLDOWN;
  const dx = def.x - att.x;
  const facingTarget = dx === 0 || Math.sign(dx) === att.facing;
  if (!facingTarget || Math.abs(dx) > REACH || Math.abs(def.y - att.y) > HEIGHT_REACH) return;
  def.hp = Math.max(0, def.hp - DAMAGE);
  def.vx += att.facing * KNOCK;
  att.hits += 1;
}

export function step(state, inputs) {
  const [a, b] = state.fighters;
  const ia = inputs[0] | 0;
  const ib = inputs[1] | 0;
  moveFighter(a, ia);
  moveFighter(b, ib);
  separate(a, b);
  resolveAttack(a, b, ia);
  resolveAttack(b, a, ib);
  state.frame += 1;
  return state;
}

export function fnv1a(bytes) {
  let h = 0x811c9dc5;
  for (const byte of bytes) {
    h ^= byte;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

// Canonical serialization: frame, then each fighter's FIELDS in order,
// each as a little-endian signed 32-bit integer. Key order never matters.
export function serialize(state) {
  const values = [state.frame];
  for (const f of state.fighters) for (const k of FIELDS) values.push(f[k]);
  const view = new DataView(new ArrayBuffer(values.length * 4));
  values.forEach((v, i) => {
    if (!Number.isInteger(v)) throw new TypeError(`non-integer value ${v} at slot ${i}`);
    view.setInt32(i * 4, v, true);
  });
  return new Uint8Array(view.buffer);
}

export function checksum(state) {
  return fnv1a(serialize(state));
}

export function cloneState(state) {
  return { frame: state.frame, fighters: state.fighters.map((f) => ({ ...f })) };
}

export class SnapshotRing {
  constructor(capacity) {
    if (!Number.isInteger(capacity) || capacity < 1) throw new RangeError('capacity must be a positive integer');
    this.capacity = capacity;
    this.frames = new Array(capacity).fill(-1);
    this.states = new Array(capacity).fill(null);
  }

  save(frame, state) {
    const i = frame % this.capacity;
    this.frames[i] = frame;
    // TRAP: shallow copy. `fighters` (and each fighter object) is shared with
    // the live state, so every later step() rewrites this "saved" history.
    this.states[i] = { ...state };
  }

  has(frame) {
    return Number.isInteger(frame) && frame >= 0 && this.frames[frame % this.capacity] === frame;
  }

  load(frame) {
    if (!this.has(frame)) return undefined;
    return cloneState(this.states[frame % this.capacity]);
  }
}
