// A two-player dash room. Both machines advance the same game, each with its own
// input arrivals and saved states. World units in fixed mode are integer sixteenths.
import { hash, SUB } from '../../game/core.mjs';

export const ROOM = { wall: 976, thickness: 36, width: 6, ticks: 48, hz: 60 };
export const PRESSES = [36, 38];
export const RESIDUE = 1 / 4096;
export const FIELDS = ['x', 'height', 'speed', 'rise'];
export const inputAt = (player, frame) => Number(frame === PRESSES[player]);
export const flightFrames = ping => Math.ceil(ping / 2 * ROOM.hz / 1000);

function startingState(peer, fixed, residue) {
  const units = fixed ? SUB : 1;
  const store = value => fixed ? Math.round(value * units) : value;
  return { frame: 0, players: [28, 4].map((start, index) => ({
    x: store(start), height: 0,
    speed: store(20 + (peer === 1 && index === 0 ? residue : 0)),
    rise: 0,
  })) };
}

function advancePlayer(previous, press, u) {
  let { x, height, speed, rise } = previous;
  if (press && height === 0) rise = 4 * u;
  height = Math.max(0, height + rise);
  rise = height === 0 ? 0 : rise - u / 2;

  const rightEdge = x + speed + ROOM.width * u;
  const depth = rightEdge - ROOM.wall * u;
  if (speed > 0 && x < ROOM.wall * u && depth > 0) {
    if (depth > ROOM.thickness * u / 2) x = (ROOM.wall + ROOM.thickness) * u;
    else { x = (ROOM.wall - ROOM.width) * u; speed = 0; }
  } else x += speed;
  return { x, height, speed, rise };
}

function advance(state, inputs, units) {
  return { frame: state.frame + 1, players: state.players.map((p, i) => advancePlayer(p, inputs[i], units)) };
}

// Ordered bytes for the whole simulation. A change of peer, display tick or camera
// does not change these bytes. A float residue smaller than one drawn pixel does.
export function checksum(state, fixed) {
  const bytes = new Uint8Array(4 + 2 * FIELDS.length * (fixed ? 4 : 8));
  const view = new DataView(bytes.buffer);
  view.setUint32(0, state.frame, true);
  let offset = 4;
  for (const player of state.players) {
    for (const key of FIELDS) {
      if (fixed) view.setInt32(offset, player[key], true);
      else view.setFloat64(offset, player[key], true);
      offset += fixed ? 4 : 8;
    }
  }
  return hash({ ram: bytes }).toString(16).padStart(8, '0');
}

export function makeTape({ mode = 'rollback', fixed = false, ping = 90, residue = RESIDUE } = {}) {
  const lag = flightFrames(ping);
  const units = fixed ? SUB : 1;
  const machines = [0, 1].map(i => ({
    states: [startingState(i, fixed, residue)], used: [],
  }));
  const rows = [];
  for (let tick = 0; tick <= ROOM.ticks + lag; tick++) {
    const confirmed = Math.min(ROOM.ticks, Math.max(0, tick - lag));
    const frame = mode === 'delay' ? confirmed : Math.min(ROOM.ticks, tick);
    const peers = machines.map(({ states, used }, local) => {
      const remote = 1 - local;
      // Exactly one earlier remote input can arrive per clock tick on this link.
      const wrong = confirmed > 0 && tick - lag === confirmed &&
        confirmed < states.length && used[confirmed] !== inputAt(remote, confirmed);
      const restored = wrong ? confirmed - 1 : null;
      if (wrong) states.length = confirmed;
      for (let f = states.length; f <= frame; f++) {
        const inputs = [0, 0];
        inputs[local] = inputAt(local, f);
        inputs[remote] = inputAt(remote, Math.min(f, confirmed));
        used[f] = inputs[remote];
        states.push(advance(states[f - 1], inputs, units));
      }
      return { shown: states[frame], settled: states[confirmed], restored,
        replayed: wrong ? Math.min(frame, tick - 1) - restored : 0,
        remoteJump: Boolean(used[frame]), guessing: frame > confirmed };
    });
    rows.push({ tick, frame, confirmed, peers });
  }
  return { rows, lag, units, fixed, mode, ping, residue };
}
