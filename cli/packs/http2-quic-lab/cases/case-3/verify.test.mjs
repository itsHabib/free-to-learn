import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { createEndpoint, receiveDatagram, validatePathChallenge, flushResponseBytes } from "./solution.mjs";

// Test-owned helpers: a seeded generator and small builders. Nothing here reads endpoint internals.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (rand, n) => Math.floor(rand() * n);
function text(rand, length) {
  let out = "";
  for (let i = 0; i < length; i++) out += String.fromCharCode(97 + pick(rand, 26));
  return out;
}
const stream = (id, offset, data) => ({ type: "STREAM", id, offset, data });
const open = (seed, streamWindow = 4096, connectionWindow = 16384) =>
  createEndpoint({ clientAddress: "198.51.100.7:4433", streamWindow, connectionWindow, seed });
const HOME = "198.51.100.7:4433";
const CELL = "203.0.113.20:50112";
const CAFE = "192.0.2.61:61001";
// A challenge datagram is padded to 1,200 bytes, or to the path's remaining allowance if smaller.
const CHALLENGE = 1200;
const PROBES = [
  () => [{ type: "PADDING" }],
  () => [{ type: "NEW_CONNECTION_ID", sequence: 3 }],
  () => [{ type: "PATH_CHALLENGE", token: "from-peer" }, { type: "PADDING" }],
  () => [{ type: "PATH_RESPONSE", token: "never-issued" }],
];

test("[INV-1] baseline: in-order data is delivered, a validated path sends freely, and a challenged move validates", () => {
  const ep = open(1);
  const first = receiveDatagram(ep, { from: HOME, bytes: 1200, packetNumber: 0, frames: [stream(0, 0, "GET /feed")] });
  assert.deepEqual(first, { status: "ok", active: HOME, readable: [{ id: 0, data: "GET /feed" }], challenge: null });
  assert.deepEqual(flushResponseBytes(ep, 90000), { to: HOME, sent: 90000, backlog: 0, validated: true });
  assert.throws(() => flushResponseBytes(ep, -1), RangeError);
  assert.throws(() => createEndpoint({ clientAddress: HOME, streamWindow: -5, connectionWindow: 10, seed: 1 }), RangeError);

  const moved = receiveDatagram(ep, { from: CELL, bytes: 1200, packetNumber: 1, frames: [stream(0, 9, " HTTP/3")] });
  assert.equal(moved.status, "ok");
  assert.equal(moved.active, CELL, "the send path follows the newest non-probing packet");
  assert.deepEqual(moved.readable, [{ id: 0, data: " HTTP/3" }]);
  assert.equal(moved.challenge.to, CELL);
  assert.equal(typeof moved.challenge.token, "string");
  assert.equal(moved.challenge.bytes, CHALLENGE);
  assert.deepEqual(flushResponseBytes(ep, 2000), { to: CELL, sent: 2000, backlog: 0, validated: false });
  assert.equal(validatePathChallenge(ep, moved.challenge.token), CELL);
  assert.deepEqual(flushResponseBytes(ep, 50000), { to: CELL, sent: 50000, backlog: 0, validated: true });
});

test("[INV-2] each stream is reassembled on its own: a gap holds back only the stream that owns it", () => {
  for (const seed of [11, 29, 73]) {
    const rand = rng(seed);
    const ep = open(seed);
    const messages = new Map([[0, text(rand, 180)], [4, text(rand, 240)], [8, text(rand, 95)]]);
    const frames = [];
    for (const [id, message] of messages) {
      for (let offset = 0; offset < message.length; ) {
        const length = 1 + pick(rand, 40);
        frames.push(stream(id, offset, message.slice(offset, offset + length)));
        offset += length;
      }
    }
    for (let i = frames.length - 1; i > 0; i--) {
      const j = pick(rand, i + 1);
      [frames[i], frames[j]] = [frames[j], frames[i]];
    }
    frames.splice(5, 0, frames[2], frames[frames.length - 1]); // two retransmissions
    const got = new Map([[0, ""], [4, ""], [8, ""]]);
    const arrived = new Map([[0, new Set()], [4, new Set()], [8, new Set()]]);
    frames.forEach((frame, packetNumber) => {
      const result = receiveDatagram(ep, { from: HOME, bytes: 40 + frame.data.length, packetNumber, frames: [frame] });
      assert.equal(result.status, "ok");
      for (const piece of result.readable) {
        assert.equal(piece.id, frame.id, "a frame releases bytes of its own stream only");
        got.set(piece.id, got.get(piece.id) + piece.data);
      }
      const seen = arrived.get(frame.id);
      for (let i = 0; i < frame.data.length; i++) seen.add(frame.offset + i);
      let prefix = 0;
      while (seen.has(prefix)) prefix++;
      assert.equal(got.get(frame.id), messages.get(frame.id).slice(0, prefix), `seed ${seed}: stream ${frame.id} delivers exactly its contiguous prefix`);
    });
    for (const [id, message] of messages) assert.equal(got.get(id), message);
  }
});

test("[INV-3] stream and connection credit both bind: the sum of stream high-water marks stays inside the connection window", () => {
  const ep = open(3, 100, 250);
  const send = (packetNumber, frame) => receiveDatagram(ep, { from: HOME, bytes: 300, packetNumber, frames: [frame] }).status;
  assert.equal(send(0, stream(0, 0, "x".repeat(100))), "ok");
  assert.equal(send(1, stream(4, 90, "y".repeat(10))), "ok", "a gap is charged up to the frame end: 100 more");
  assert.equal(send(2, stream(4, 90, "y".repeat(10))), "ok", "a retransmitted range is charged once");
  assert.equal(send(3, stream(8, 0, "z".repeat(50))), "ok", "exactly 250 charged");
  assert.equal(send(4, stream(12, 0, "!")), "flow_control_error", "byte 251 was never advertised");
  assert.equal(send(5, stream(0, 0, "x")), "closed");
  assert.deepEqual(flushResponseBytes(ep, 700), { to: HOME, sent: 0, backlog: 0, validated: true });
  const narrow = open(4, 100, 250);
  assert.equal(receiveDatagram(narrow, { from: HOME, bytes: 300, packetNumber: 0, frames: [stream(0, 60, "q".repeat(41))] }).status, "flow_control_error");

  for (const seed of [5, 17, 41]) {
    const rand = rng(seed);
    const model = open(seed, 300, 900);
    const high = new Map();
    let charged = 0;
    for (let packetNumber = 0; packetNumber < 60; packetNumber++) {
      const id = 4 * pick(rand, 6);
      const offset = pick(rand, 280);
      const data = "d".repeat(1 + pick(rand, 60));
      const end = offset + data.length;
      const growth = Math.max(0, end - (high.get(id) ?? 0));
      const fits = end <= 300 && charged + growth <= 900;
      const status = receiveDatagram(model, { from: HOME, bytes: 100, packetNumber, frames: [stream(id, offset, data)] }).status;
      assert.equal(status, fits ? "ok" : "flow_control_error", `seed ${seed} packet ${packetNumber}`);
      if (!fits) break;
      charged += growth;
      high.set(id, Math.max(high.get(id) ?? 0, end));
    }
  }
});

test("[INV-4] every byte sent to an unvalidated address, the path challenge included, is charged against three times the bytes received from it", () => {
  // The paged flow: one 1,200-byte packet from a new address, then fifteen turns of the send loop.
  const paged = open(40);
  receiveDatagram(paged, { from: HOME, bytes: 1200, packetNumber: 0, frames: [stream(0, 0, "hello")] });
  const moved = receiveDatagram(paged, { from: CELL, bytes: 1200, packetNumber: 1, frames: [{ type: "PING" }] });
  assert.equal(moved.challenge.bytes, CHALLENGE, "the allowance of 3,600 covers a full-size challenge");
  let onWire = moved.challenge.bytes;
  for (let turn = 0; turn < 15; turn++) onWire += flushResponseBytes(paged, 3600).sent;
  assert.equal(onWire, 3600, "challenge plus response bytes total three times the 1,200 received, however often the loop runs");
  assert.deepEqual(flushResponseBytes(paged, 0), { to: CELL, sent: 0, backlog: 51600, validated: false }, "the challenge already used 1,200 of the 3,600");
  receiveDatagram(paged, { from: CELL, bytes: 100, packetNumber: 2, frames: [{ type: "PADDING" }] });
  assert.deepEqual(flushResponseBytes(paged, 0), { to: CELL, sent: 300, backlog: 51300, validated: false }, "every received byte, probing or not, earns three more");

  // A small first packet cannot pay for a full-size challenge: the challenge takes the whole allowance.
  const small = open(41);
  const thin = receiveDatagram(small, { from: CAFE, bytes: 300, packetNumber: 0, frames: [{ type: "PING" }] });
  assert.equal(thin.challenge.bytes, 900, "a challenge shrinks to the allowance that is left");
  assert.deepEqual(flushResponseBytes(small, 500), { to: CAFE, sent: 0, backlog: 500, validated: false });

  for (const seed of [2, 19, 57, 88]) {
    const rand = rng(seed);
    const ep = open(seed);
    receiveDatagram(ep, { from: HOME, bytes: 1200, packetNumber: 0, frames: [stream(0, 0, "hello")] });
    let received = 0;
    let sent = 0;
    let response = 0;
    let backlog = 0;
    for (let step = 1; step <= 24; step++) {
      if (step === 1 || rand() < 0.3) {
        const bytes = step === 1 ? 500 + pick(rand, 700) : 60 + pick(rand, 1140);
        const result = receiveDatagram(ep, { from: CELL, bytes, packetNumber: step, frames: [stream(4, step - 1, "k")] });
        assert.equal(result.active, CELL);
        assert.equal(result.challenge !== null, step === 1, "one challenge when the path moves, none for later packets on it");
        received += bytes;
        if (step === 1) {
          assert.equal(result.challenge.bytes, Math.min(CHALLENGE, 3 * bytes), `seed ${seed}: challenge size`);
          sent += result.challenge.bytes;
        }
      }
      const queued = pick(rand, 5000);
      backlog += queued;
      const expected = Math.min(backlog, 3 * received - sent);
      const flushed = flushResponseBytes(ep, queued);
      sent += expected;
      response += expected;
      backlog -= expected;
      assert.deepEqual(flushed, { to: CELL, sent: expected, backlog, validated: false }, `seed ${seed} step ${step}`);
      assert.ok(sent <= 3 * received, "cumulative cap");
    }
    assert.ok(response > 0, "the send path moves at once; it is capped, not frozen");
  }
});

test("[INV-5] only the token issued for a path validates that path; wrong, stale and replayed tokens leave the cap in place", () => {
  const ep = open(77);
  receiveDatagram(ep, { from: HOME, bytes: 1200, packetNumber: 0, frames: [stream(0, 0, "a")] });
  const toCell = receiveDatagram(ep, { from: CELL, bytes: 800, packetNumber: 1, frames: [stream(0, 1, "b")] });
  assert.equal(toCell.challenge.bytes, CHALLENGE, "1,200 of the 2,400 allowance goes to the challenge");
  assert.deepEqual(flushResponseBytes(ep, 5000), { to: CELL, sent: 1200, backlog: 3800, validated: false });
  assert.equal(validatePathChallenge(ep, "not-a-token-we-issued"), null);
  assert.equal(flushResponseBytes(ep, 0).sent, 0, "a wrong token lifts nothing");

  const toCafe = receiveDatagram(ep, { from: CAFE, bytes: 500, packetNumber: 2, frames: [stream(0, 2, "c")] });
  assert.equal(toCafe.active, CAFE);
  assert.notEqual(toCafe.challenge.token, toCell.challenge.token, "every challenge carries fresh data");
  assert.deepEqual(flushResponseBytes(ep, 0), { to: CAFE, sent: 300, backlog: 3500, validated: false }, "1,500 allowed, 1,200 spent on the challenge");

  // The echo of the first challenge arrives late. It proves the first address, not the current one.
  const late = receiveDatagram(ep, { from: CELL, bytes: 80, packetNumber: 3, frames: [{ type: "PATH_RESPONSE", token: toCell.challenge.token }] });
  assert.equal(late.active, CAFE, "a probing-only packet does not move the send path");
  assert.deepEqual(flushResponseBytes(ep, 0), { to: CAFE, sent: 0, backlog: 3500, validated: false });

  receiveDatagram(ep, { from: CAFE, bytes: 50, packetNumber: 4, frames: [{ type: "PATH_RESPONSE", token: toCafe.challenge.token }] });
  assert.deepEqual(flushResponseBytes(ep, 0), { to: CAFE, sent: 3500, backlog: 0, validated: true });
  assert.equal(validatePathChallenge(ep, toCafe.challenge.token), null, "a token is spent once");

  const back = receiveDatagram(ep, { from: CELL, bytes: 60, packetNumber: 5, frames: [stream(0, 3, "d")] });
  assert.equal(back.challenge, null, "the late echo already validated the first address");
  assert.deepEqual(flushResponseBytes(ep, 64000), { to: CELL, sent: 64000, backlog: 0, validated: true });

  const other = open(78);
  const move = receiveDatagram(other, { from: CELL, bytes: 500, packetNumber: 9, frames: [{ type: "PING" }] });
  assert.notEqual(move.challenge.token, toCell.challenge.token, "tokens differ between connections");
  assert.equal(validatePathChallenge(other, toCell.challenge.token), null, "a token from another connection is unknown here");
  assert.equal(validatePathChallenge(other, move.challenge.token), CELL);
});

test("[INV-6] only the highest-numbered non-probing packet moves the send path; late, replayed and probing packets do not, and a probe never outranks later data", () => {
  const ep = open(6);
  receiveDatagram(ep, { from: HOME, bytes: 1200, packetNumber: 0, frames: [stream(0, 0, "ab")] });
  receiveDatagram(ep, { from: CELL, bytes: 1200, packetNumber: 5, frames: [stream(0, 4, "ef")] });
  const late = receiveDatagram(ep, { from: HOME, bytes: 1200, packetNumber: 3, frames: [stream(0, 2, "cd")] });
  assert.deepEqual(late, { status: "ok", active: CELL, readable: [{ id: 0, data: "cdef" }], challenge: null }, "late data is still delivered, but the path stays put");
  assert.equal(flushResponseBytes(ep, 10).to, CELL);
  const probe = receiveDatagram(ep, { from: CAFE, bytes: 1200, packetNumber: 9, frames: [{ type: "PATH_CHALLENGE", token: "c1" }, { type: "PADDING" }] });
  assert.deepEqual(probe, { status: "ok", active: CELL, readable: [], challenge: null });
  const spareId = receiveDatagram(ep, { from: CAFE, bytes: 1200, packetNumber: 11, frames: [{ type: "NEW_CONNECTION_ID", sequence: 2 }] });
  assert.deepEqual(spareId, { status: "ok", active: CELL, readable: [], challenge: null }, "a spare connection ID is a probing frame too");
  const replay = receiveDatagram(ep, { from: CAFE, bytes: 1200, packetNumber: 5, frames: [stream(0, 4, "ef")] });
  assert.deepEqual(replay, { status: "duplicate", active: CELL, readable: [], challenge: null });

  // Probes 9 and 11 arrived first. Packet 8 carries data and is numbered above every earlier
  // data packet (0, 3, 5), so it is the newest word on where the client is: the path moves.
  const reordered = receiveDatagram(ep, { from: CAFE, bytes: 1200, packetNumber: 8, frames: [stream(0, 6, "gh")] });
  assert.equal(reordered.active, CAFE, "a higher-numbered probe must not suppress a real move");
  assert.deepEqual(reordered.readable, [{ id: 0, data: "gh" }]);
  assert.equal(reordered.challenge.to, CAFE);
  const stale = receiveDatagram(ep, { from: CELL, bytes: 1200, packetNumber: 7, frames: [{ type: "PING" }] });
  assert.deepEqual(stale, { status: "ok", active: CAFE, readable: [], challenge: null }, "data older than packet 8 does not move it back");
  const home = receiveDatagram(ep, { from: HOME, bytes: 1200, packetNumber: 12, frames: [{ type: "PING" }] });
  assert.deepEqual(home, { status: "ok", active: HOME, readable: [], challenge: null }, "the handshake address is already validated");

  const addresses = [HOME, CELL, CAFE];
  for (const seed of [7, 31, 64]) {
    const rand = rng(seed);
    const model = open(seed);
    const numbers = Array.from({ length: 40 }, (_, i) => i);
    for (let i = numbers.length - 1; i > 0; i--) {
      const j = Math.min(i, Math.max(0, i - pick(rand, 4)));
      [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
    }
    let active = HOME;
    let highestData = -1; // probing packets never advance this
    for (const packetNumber of numbers) {
      const from = addresses[pick(rand, 3)];
      const probing = rand() < 0.35;
      const frames = probing ? PROBES[pick(rand, PROBES.length)]() : [{ type: "PING" }];
      const result = receiveDatagram(model, { from, bytes: 200, packetNumber, frames });
      if (!probing && packetNumber > highestData) {
        highestData = packetNumber;
        active = from;
      }
      assert.equal(result.active, active, `seed ${seed} packet ${packetNumber} from ${from}`);
      assert.equal(flushResponseBytes(model, 1).to, active);
    }
  }
});

test("[INV-7] a runtime-seeded mix of moves, probes, echoes and flushes matches an independent path ledger at every step", () => {
  const seed = crypto.randomInt(1, 0x7fffffff);
  const rand = rng(seed);
  const addresses = [HOME, CELL, CAFE];
  for (let round = 0; round < 4; round++) {
    const ep = open(seed + round);
    // Test-owned ledger: one row per address, kept without reading the endpoint.
    const ledger = new Map(addresses.map((address) => [address, { validated: address === HOME, received: 0, sent: 0, token: null }]));
    const room = (row) => (row.validated ? Infinity : Math.max(0, 3 * row.received - row.sent));
    const spent = [];
    let active = HOME;
    let highestData = -1;
    let backlog = 0;
    let nextNumber = 0;
    const waiting = [];
    for (let step = 0; step < 70; step++) {
      const where = `seed=${seed} round=${round} step=${step}`;
      const roll = rand();
      if (roll < 0.55) {
        // Packet numbers are handed out in order and delivered up to three places late.
        while (waiting.length < 4) waiting.push(nextNumber++);
        const packetNumber = waiting.splice(pick(rand, waiting.length), 1)[0];
        const from = addresses[pick(rand, 3)];
        const row = ledger.get(from);
        const bytes = 40 + pick(rand, 1160);
        const kind = rand();
        let frames;
        let echoed = null;
        if (kind < 0.25) frames = PROBES[pick(rand, PROBES.length)]();
        else if (kind < 0.45) {
          const live = [...ledger.values()].map((r) => r.token).filter((token) => token !== null);
          echoed = live.length > 0 && rand() < 0.7 ? live[pick(rand, live.length)] : spent.length > 0 ? spent[pick(rand, spent.length)] : "unknown-token";
          frames = [{ type: "PATH_RESPONSE", token: echoed }];
        } else frames = [{ type: "PING" }];
        const nonProbing = frames[0].type === "PING";
        const result = receiveDatagram(ep, { from, bytes, packetNumber, frames });
        row.received += bytes;
        if (echoed !== null) {
          for (const proven of ledger.values()) {
            if (proven.token === echoed) {
              proven.validated = true;
              proven.token = null;
              spent.push(echoed);
            }
          }
        }
        let expectChallenge = null;
        if (nonProbing && packetNumber > highestData) {
          highestData = packetNumber;
          if (from !== active) {
            active = from;
            if (!row.validated) {
              expectChallenge = Math.min(CHALLENGE, room(row));
              row.sent += expectChallenge;
            }
          }
        }
        assert.equal(result.status, "ok", where);
        assert.equal(result.active, active, `${where}: send path after packet ${packetNumber} from ${from}`);
        if (expectChallenge === null) assert.equal(result.challenge, null, `${where}: no challenge expected`);
        else {
          assert.ok(result.challenge, `${where}: a move to an unproven address is challenged`);
          assert.equal(result.challenge.to, from, where);
          assert.equal(result.challenge.bytes, expectChallenge, `${where}: challenge bytes charged to the path`);
          assert.ok(!spent.includes(result.challenge.token) && result.challenge.token !== row.token, `${where}: fresh token`);
          if (row.token !== null) spent.push(row.token);
          row.token = result.challenge.token;
        }
      } else if (roll < 0.65) {
        const live = [...ledger.entries()].filter(([, r]) => r.token !== null);
        const useLive = live.length > 0 && rand() < 0.6;
        const [address, row] = useLive ? live[pick(rand, live.length)] : [null, null];
        const token = useLive ? row.token : spent.length > 0 ? spent[pick(rand, spent.length)] : "unknown-token";
        assert.equal(validatePathChallenge(ep, token), address, `${where}: direct echo of ${useLive ? "an outstanding" : "a spent or unknown"} token`);
        if (useLive) {
          row.validated = true;
          row.token = null;
          spent.push(token);
        }
      } else {
        const queued = pick(rand, 4000);
        const row = ledger.get(active);
        backlog += queued;
        const expected = Math.min(backlog, room(row));
        row.sent += expected;
        backlog -= expected;
        assert.deepEqual(flushResponseBytes(ep, queued), { to: active, sent: expected, backlog, validated: row.validated }, `${where}: flush of ${queued} queued bytes`);
        assert.ok(row.validated || row.sent <= 3 * row.received, `${where}: cumulative cap`);
      }
    }
  }
});
