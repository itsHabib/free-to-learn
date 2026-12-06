import test from "node:test";
import assert from "node:assert/strict";
import { PacketLog } from "./solution.mjs";

test("[INV-1] loss-free sends yield exact RTT samples, a 7/8 smoothed estimate and a matching probe timeout", () => {
  const log = new PacketLog();
  assert.equal(log.pto(), 999, "before any sample the probe timeout is three initial RTTs");
  const a = log.send("SETTINGS", 0);
  const b = log.send("HEADERS", 10);
  const c = log.send("DATA", 80);
  assert.deepEqual([a, b, c], [0, 1, 2]);
  assert.deepEqual(log.ack(a, 100), { frame: "SETTINGS", sample: 100, smoothed: 100 });
  assert.deepEqual(log.ack(b, 150), { frame: "HEADERS", sample: 140, smoothed: 105 });
  assert.deepEqual(log.ack(c, 160), { frame: "DATA", sample: 80, smoothed: 101.875 });
  assert.equal(log.minRtt, 80);
  assert.equal(log.pto(), 269.375);
  assert.equal(log.ack(a, 170), null, "a repeated ACK carries no new sample");
  assert.equal(log.ack(99, 170), null, "an ACK for a number never sent is ignored");
  const d = log.send("PING", 200);
  assert.throws(() => log.ack(d, 199), RangeError);
  assert.throws(() => log.retry(42, 300), RangeError);
});

test("[INV-2] every transmission, including a retry, gets a fresh strictly larger packet number", () => {
  const log = new PacketLog();
  const a = log.send("SETTINGS", 0);
  const b = log.send("HEADERS", 5);
  const again = log.retry(a, 200);
  const next = log.send("DATA", 210);
  assert.deepEqual([a, b, again, next], [0, 1, 2, 3]);
  assert.deepEqual(log.ack(again, 260), { frame: "SETTINGS", sample: 60, smoothed: 60 });
});

test("[INV-3] a late ACK of the original transmission is timed against the original send", () => {
  const log = new PacketLog();
  const first = log.send("HEADERS", 1000);
  log.retry(first, 1300);
  const result = log.ack(first, 1320);
  assert.ok(result, "the original transmission is still attributable");
  assert.equal(result.frame, "HEADERS");
  assert.equal(result.sample, 320, "the packet that was acknowledged left at t=1000");
  assert.equal(log.smoothed, 320);
  assert.equal(log.minRtt, 320);
});

test("[INV-4] a spurious retransmission never drags minRtt, smoothed RTT or the probe timeout below real path delay", () => {
  const log = new PacketLog();
  const numbers = [];
  for (let i = 0; i < 8; i++) numbers.push(log.send(`DATA-${i}`, i * 10));
  numbers.forEach((number, i) => log.ack(number, i * 10 + 100));
  assert.equal(log.smoothed, 100);
  const slow = log.send("DATA-slow", 200);
  log.retry(slow, 500);
  log.ack(slow, 505);
  assert.equal(log.minRtt, 100, "no packet on this path ever completed a round trip faster than 100 ms");
  assert.equal(log.smoothed, 125.625);
  assert.ok(log.pto() >= 305, `probe timeout ${log.pto()} undercuts a 305 ms round trip the path just showed`);
});

test("[INV-5] a resent frame that is lost again is detected by the packet threshold under its own number", () => {
  const log = new PacketLog();
  for (let i = 0; i < 5; i++) log.send(`F${i}`, i);
  log.ack(1, 51);
  log.ack(2, 52);
  assert.deepEqual(log.lostCandidates(), [], "two newer ACKs stay inside the reordering threshold");
  log.ack(3, 53);
  log.ack(4, 54);
  assert.deepEqual(log.lostCandidates(), [0]);
  const again = log.retry(0, 60);
  assert.deepEqual(log.lostCandidates(), [], "a packet that was already resent is not reported twice");
  const later = [log.send("F5", 61), log.send("F6", 62), log.send("F7", 63)];
  log.ack(later[0], 111);
  log.ack(later[1], 112);
  assert.deepEqual(log.lostCandidates(), []);
  log.ack(later[2], 113);
  assert.deepEqual(log.lostCandidates(), [again], "three newer ACKs passed the resent copy, so it is lost too");
  const third = log.retry(again, 170);
  assert.equal(log.ack(third, 230).frame, "F0");
});

test("[INV-6] one ACK far ahead declares loss by packet-number distance while packets inside the threshold stay outstanding", () => {
  const log = new PacketLog();
  for (let i = 0; i < 8; i++) log.send(`G${i}`, i);
  assert.equal(log.ack(5, 60).sample, 55);
  assert.deepEqual(log.lostCandidates(), [0, 1, 2], "one ACK of packet 5 leaves packets 0..2 three or more numbers behind; 3 and 4 are not");
  assert.equal(log.ack(3, 61).sample, 58, "a reordered ACK of an older packet is still a valid sample");
  assert.deepEqual(log.lostCandidates(), [0, 1, 2], "a late ACK of an older packet must not move the largest acknowledged number backwards");
  assert.equal(log.ack(7, 62).sample, 55);
  assert.deepEqual(log.lostCandidates(), [0, 1, 2, 4], "packet 4 is three behind packet 7; packet 6 is one behind and still in flight");

  const quiet = new PacketLog();
  for (let i = 0; i < 6; i++) quiet.send(`H${i}`, i);
  quiet.ack(0, 50);
  quiet.ack(1, 51);
  quiet.ack(2, 52);
  assert.equal(quiet.ack(2, 53), null);
  assert.deepEqual(quiet.lostCandidates(), [], "ACKs of older packets, however many arrive, say nothing about packets 3..5");
  quiet.ack(5, 54);
  assert.deepEqual(quiet.lostCandidates(), [], "packets 3 and 4 are fewer than three numbers behind packet 5");
});

test("[INV-7] a retry or ACK rejected for its clock value leaves loss-recovery state exactly as it was", () => {
  const log = new PacketLog();
  for (let i = 0; i < 5; i++) log.send(`F${i}`, 10 + i);
  log.ack(3, 110);
  log.ack(4, 112);
  assert.deepEqual(log.lostCandidates(), [0, 1]);
  assert.equal(log.smoothed, 97.125);
  const pto = log.pto();
  for (const bad of [NaN, Infinity, -Infinity, 9]) {
    assert.throws(() => log.retry(0, bad), RangeError, `retry at clock ${bad} must be rejected`);
    assert.deepEqual(log.lostCandidates(), [0, 1], "a rejected retry must not mark the packet as resent");
  }
  assert.throws(() => log.ack(1, NaN), RangeError);
  assert.throws(() => log.ack(1, 5), RangeError, "an ACK cannot arrive before its packet left at t=11");
  assert.deepEqual(log.lostCandidates(), [0, 1], "a rejected ACK must not remove the packet");
  assert.deepEqual([log.smoothed, log.minRtt, log.pto()], [97.125, 97, pto], "rejected calls contribute no RTT sample");
  assert.equal(log.send("F5", 201), 5, "rejected calls consumed no packet number");
  assert.equal(log.ack(0, 210).sample, 200, "rejected retries never touched the send time of packet 0");
});
