import test from "node:test";
import assert from "node:assert/strict";
import { randomInt } from "node:crypto";
import { recordWorldTick, adjudicateFireCommand, redactSnapshotForViewer } from "./solution.mjs";

const player = (id, tile) => ({ id, tile });
const press = (seenTick, direction = 1, sequence = 1) => ({ sequence, direction, seenTick });
const pair = (a, b) => [player("mira", a), player("jo", b)];

test("[INV-1] A legal tap tags the nearest runner and the view lists public tiles", () => {
  const roster = [player("far", 9), player("jo", 7), player("mira", 6)];
  const room = recordWorldTick(null, 12, roster, []);
  assert.deepEqual(adjudicateFireCommand(room, "mira", press(12)), {
    status: "tag", judgedTick: 12, target: "jo"
  });
  assert.deepEqual(redactSnapshotForViewer(room, "mira"), {
    tick: 12, players: [roster[2], roster[1], roster[0]]
  });
});

test("[INV-2] Bounded history owns both positions and gates on the judged turn", () => {
  for (const origin of [1, 7, 19]) {
    const roster = pair(origin, origin + 2);
    const gates = [];
    let room = recordWorldTick(null, 100, roster, gates);
    roster[1].tile += 6;
    gates.push(origin);
    for (let tick = 101; tick <= 104; tick++) recordWorldTick(room, tick, roster, gates);
    assert.deepEqual(adjudicateFireCommand(room, "mira", press(2)), {
      status: "tag", target: "jo", judgedTick: 100
    });
    recordWorldTick(room, 105, roster, gates);
    assert.deepEqual([...room.history.keys()], [101, 102, 103, 104, 105]);
    assert.deepEqual(adjudicateFireCommand(room, "jo", press(1, -1)), {
      status: "miss", judgedTick: 101
    });
  }
});

test("[INV-3] A missing board stays unknown and future time resolves to the present", () => {
  const room = recordWorldTick(null, 90, pair(4, 3), [3]);
  assert.deepEqual(adjudicateFireCommand(room, "mira", press(88, -1)), {
    status: "no-history", judgedTick: 88
  });
  recordWorldTick(room, 91, pair(4, 3), []);
  assert.deepEqual(adjudicateFireCommand(room, "mira", press(200, -1, 2)), {
    status: "tag", judgedTick: 91, target: "jo"
  });
  assert.deepEqual(adjudicateFireCommand(room, "jo", press(90)), {
    status: "miss", judgedTick: 90
  });
});

test("[INV-4] Rest uses server turns for hits and misses and each sequence is single use", () => {
  for (const closed of [false, true]) {
    const ticks = [20, 21, 22, 23];
    const room = recordWorldTick(null, 20, pair(10, 12), closed ? [11] : []);
    const first = adjudicateFireCommand(room, "mira", press(20));
    assert.equal(first.status, closed ? "miss" : "tag");
    for (const now of ticks.slice(1)) {
      recordWorldTick(room, now, pair(10, 12), []);
      const verdict = adjudicateFireCommand(room, "mira", press(500, 1, now));
      assert.deepEqual(verdict, now === 23
        ? { status: "tag", judgedTick: 23, target: "jo" } : { status: "rest" });
      assert.deepEqual(adjudicateFireCommand(room, "mira", press(now, 1, now)), { status: "stale" });
    }
  }
});

test("[INV-5] The present message includes every visible tile and ignores hidden differences", () => {
  for (const offset of [0, 2, 9]) {
    function view(extra) {
      const first = [...pair(offset + 1, offset + 2), player("hidden", offset + 3)];
      const room = recordWorldTick(null, 1, first, []);
      assert.deepEqual(redactSnapshotForViewer(room, "mira"), { tick: 1, players: first });
      const positions = [
        { id: "jo", tile: offset + 6, privateNote: extra },
        player("mira", offset), player("hidden", offset + 8 + extra)
      ];
      if (extra) positions.reverse();
      recordWorldTick(room, 2, positions, [offset + 6]);
      return JSON.stringify(redactSnapshotForViewer(room, "mira"));
    }
    const expected = JSON.stringify({ tick: 2, players: pair(offset, offset + 6) });
    assert.equal(view(0), expected);
    assert.equal(view(2), expected);
  }
});

test("[INV-6] Seeded boards agree with a tile-by-tile walk in each direction", t => {
  const seed = randomInt(2 ** 32);
  t.diagnostic(`board seed ${seed}`);
  let state = seed;
  function next(n) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return Math.floor(state / 2 ** 32 * n);
  }
  function walk(board, actor, direction, range) {
    const origin = board.roster.find(row => row.id === actor).tile;
    const visible = [];
    for (let step = 1; step <= range; step++) {
      const tile = origin + direction * step;
      if (tile < 0 || tile > 31 || board.gates.includes(direction > 0 ? tile - 1 : tile)) break;
      const occupant = board.roster.find(row => row.tile === tile);
      if (occupant) visible.push(occupant);
    }
    return visible;
  }
  for (let trial = 0; trial < 24; trial++) {
    const firstTick = 10 + next(1_000_000);
    const boards = [];
    let room = null;
    for (let turn = 0; turn < 6; turn++) {
      const tiles = Array.from({ length: 32 }, (_, tile) => tile);
      const roster = [];
      for (let id = 0; id < 8; id++) {
        const [tile] = tiles.splice(next(tiles.length), 1);
        roster.push(player("p" + id, tile));
      }
      const gates = [];
      for (let edge = 0; edge < 31; edge++) {
        if (next(5) === 0) gates.push(edge);
      }
      const tick = firstTick + turn;
      boards.push({ tick, roster, gates });
      room = recordWorldTick(room, tick, roster.map(row => ({ ...row })), [...gates]);
    }
    const current = boards[5];
    // Cover a future request, all four saved past turns and a request older than the window.
    const age = trial % 6;
    const requested = age === 0 ? current.tick + 1 : current.tick - age;
    const judged = boards[5 - Math.min(age, 4)];
    for (const [actor, direction] of [["p0", -1], ["p1", 1]]) {
      const [nearest] = walk(judged, actor, direction, 3);
      const expected = nearest
        ? { status: "tag", judgedTick: judged.tick, target: nearest.id }
        : { status: "miss", judgedTick: judged.tick };
      assert.deepEqual(adjudicateFireCommand(room, actor, press(requested, direction)), expected);
      const viewer = current.roster.find(row => row.id === actor);
      const players = [...walk(current, actor, -1, 6).reverse(), viewer, ...walk(current, actor, 1, 6)];
      assert.deepEqual(redactSnapshotForViewer(room, actor), { tick: current.tick, players });
    }
  }
});

test("[INV-7] Invalid input cannot partially advance the room or spend a valid command", () => {
  const roster = pair(9, 11);
  const room = recordWorldTick(null, 57, roster, []);
  for (const invalid of [[-1, roster, []], [0.5, roster, []], [58, null, []], [58, roster, null]]) {
    assert.throws(() => recordWorldTick(room, ...invalid), TypeError);
  }
  for (const invalid of [
    [59, roster, []], [58, pair(9, 9), []], [58, pair(9, 32), []], [58, pair(-1, 11), []],
    [58, [null, roster[1]], []], [58, [player("", 9), roster[1]], []],
    [58, [player(42, 9), roster[1]], []], [58, [player("jo", 9), roster[1]], []],
    [58, [roster[0]], []], [58, [roster[0], player("lee", 11)], []],
    [58, roster, [31]], [58, roster, [-1]]
  ]) {
    assert.throws(() => recordWorldTick(room, ...invalid), RangeError);
    assert.deepEqual(redactSnapshotForViewer(room, "mira"), { tick: 57, players: roster });
  }
  for (const command of [null, press(57, 0), press(-1), press(57, 1, 1.5)]) {
    assert.deepEqual(adjudicateFireCommand(room, "mira", command), { status: "invalid" });
  }
  assert.deepEqual(adjudicateFireCommand(room, "visitor", press(57)), { status: "invalid" });
  assert.throws(() => redactSnapshotForViewer(room, "visitor"), RangeError);
  assert.deepEqual(adjudicateFireCommand(room, "mira", press(57)), {
    status: "tag", judgedTick: 57, target: "jo"
  });
});
