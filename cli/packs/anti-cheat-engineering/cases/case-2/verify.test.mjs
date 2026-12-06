import test from "node:test";
import assert from "node:assert/strict";
import { auditOrdinaryPlayers } from "./solution.mjs";

const row = (player, marks) => ({ player, marks });
const cohort = (count, marks) => Array.from({ length: count }, (_, i) => row(String(i), marks));
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) <= 1e-12, String(actual));

test("[INV-1] A clean one-window match per player yields the zero-review upper bound", () => {
  const result = auditOrdinaryPlayers(cohort(100, [false]));
  assert.deepEqual([result.players, result.windows, result.reviewed, result.meetsBudget], [100, 100, 0, false]);
  close(result.upper95, 1 - 0.05 ** (1 / 100));
});

test("[INV-2] Additional windows in the same clean matches cannot certify the player budget", () => {
  const long = auditOrdinaryPlayers(cohort(300, Array(100).fill(false)));
  const short = auditOrdinaryPlayers(cohort(300, [false]));
  assert.deepEqual([long.players, long.windows, long.reviewed], [300, 30000, 0]);
  assert.equal(long.meetsBudget, false);
  close(long.upper95, short.upper95);
  const manyPlayers = auditOrdinaryPlayers(cohort(30000, [false]));
  assert.equal(manyPlayers.windows, long.windows);
  assert.equal(manyPlayers.meetsBudget, true);

  // For zero reviews, solving 1 - 0.05^(1/n) <= 0.0001 first admits n = 29,956.
  for (const [players, meetsBudget] of [[29955, false], [29956, true]]) {
    const result = auditOrdinaryPlayers(cohort(players, [false]));
    close(result.upper95, -Math.expm1(Math.log(0.05) / players));
    assert.equal(result.meetsBudget, meetsBudget);
  }
});

test("[INV-3] Mixed outcomes count each player's first terminal decision once", () => {
  const marks = Array(7).fill(true);
  const quiet = Array(6).fill(false);
  const reviewed = row("blue", [...marks, ...quiet]);
  const closed = row("green", [...quiet, ...Array(9).fill(true)]);
  const mixed = auditOrdinaryPlayers([reviewed, closed]);
  assert.deepEqual([mixed.reviewed, mixed.players], [1, 2]);
  // For one review in two players, the stated bound solves p * (1-p) = 0.0125.
  close(mixed.upper95, (1 + Math.sqrt(0.95)) / 2);
  assert.equal(auditOrdinaryPlayers([reviewed]).upper95, 1);
  assert.equal(auditOrdinaryPlayers([closed]).reviewed, 0);
});

test("[INV-4] Duplicate players and missing or invalid observations invalidate the audit", () => {
  const first = row("spectator-4", [false]);
  for (const rows of [[], [first, first], [row("", [true])], [row("new", [])]]) {
    assert.throws(() => auditOrdinaryPlayers(rows), RangeError);
  }
  assert.throws(() => auditOrdinaryPlayers([row("x", [false, 1])]), TypeError);
  assert.throws(() => auditOrdinaryPlayers([row("closed", [...Array(6).fill(false), 1])]), TypeError);
});
