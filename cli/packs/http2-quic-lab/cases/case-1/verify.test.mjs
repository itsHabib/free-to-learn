import test from "node:test";
import assert from "node:assert/strict";
import { Credit } from "./solution.mjs";

test("[INV-1] a single stream is admitted up to its advertised stream window and no further", () => {
  const credit = new Credit(500, 2000);
  assert.equal(credit.accept(1, 0, 400), true);
  assert.equal(credit.accept(1, 400, 101), false, "byte 500 lies past the 500-byte stream window");
  assert.equal(credit.accept(1, 400, 100), true, "a refused frame must leave no residue behind");
  assert.deepEqual(credit.limits(1), { stream: 500, connection: 2000 });
  assert.equal(credit.consume(1, 200), true);
  assert.deepEqual(credit.limits(1), { stream: 700, connection: 2200 });
  assert.equal(credit.accept(1, 500, 200), true);
  assert.equal(credit.accept(1, 700, 1), false);
  assert.throws(() => credit.accept(1, -1, 10), RangeError);
  assert.throws(() => credit.accept(1, 0, 65537), RangeError);
});

test("[INV-2] the sum of stream high-water marks never exceeds the connection window", () => {
  const credit = new Credit(500, 1000);
  assert.equal(credit.accept(1, 0, 400), true);
  assert.equal(credit.accept(5, 0, 400), true);
  assert.equal(credit.accept(9, 0, 400), false, "800 + 400 bytes do not fit in a 1000-byte connection window");
  assert.equal(credit.accept(9, 0, 200), true, "exactly the remaining 200 bytes are admitted");
  assert.equal(credit.accept(13, 0, 1), false, "the connection window is exhausted");
  assert.deepEqual(credit.headroom(13), { stream: 500, connection: 0 });
});

test("[INV-3] retransmitted ranges are charged once and a gap is charged up to the new end offset", () => {
  const credit = new Credit(1000, 600);
  assert.equal(credit.accept(7, 0, 200), true);
  assert.equal(credit.accept(7, 0, 200), true, "an exact duplicate costs nothing");
  assert.equal(credit.accept(7, 100, 200), true);
  assert.deepEqual(credit.headroom(7), { stream: 700, connection: 300 });
  assert.equal(credit.accept(7, 500, 100), true, "the hole at 300..499 is charged together with the frame");
  assert.deepEqual(credit.headroom(7), { stream: 400, connection: 0 });
  assert.equal(credit.accept(7, 600, 1), false);
  assert.equal(credit.consume(7, 301), false, "byte 300 has not arrived yet");
  assert.equal(credit.consume(7, 300), true);
  assert.deepEqual(credit.limits(7), { stream: 1300, connection: 900 });
});

test("[INV-4] bytes read on one stream return exactly that much connection credit to its siblings", () => {
  const credit = new Credit(500, 800);
  assert.equal(credit.accept(1, 0, 400), true);
  assert.equal(credit.accept(3, 0, 400), true);
  assert.equal(credit.accept(5, 0, 1), false, "the connection window is full before any read");
  assert.equal(credit.consume(1, 150), true);
  assert.deepEqual(credit.limits(5), { stream: 500, connection: 950 });
  assert.equal(credit.accept(5, 0, 151), false, "only 150 bytes were read, so only 150 are returned");
  assert.equal(credit.accept(5, 0, 150), true);
  assert.deepEqual(credit.headroom(5), { stream: 350, connection: 0 });
});

test("[INV-5] a peer opening many streams cannot make the receiver buffer more than the connection window", () => {
  const credit = new Credit(4096, 16384);
  let buffered = 0;
  for (let id = 1; id <= 253; id += 4) {
    if (credit.accept(id, 0, 4096)) buffered += 4096;
  }
  assert.equal(buffered, 16384, "64 streams of 4096 bytes must stop at the 16384-byte connection window");
  assert.equal(credit.headroom(1).connection, 0);
  assert.equal(credit.consume(253, 1), false, "a refused stream holds no readable bytes");
  assert.equal(credit.consume(1, 4096), true);
  assert.equal(credit.accept(253, 0, 4096), true, "credit returned by a read is usable by a new stream");
});

test("[INV-6] a retransmission at zero remaining credit is admitted and a short frame far past the high-water mark is refused when the gap it opens does not fit", () => {
  const credit = new Credit(4000, 1000);
  assert.equal(credit.accept(1, 0, 400), true);
  assert.equal(credit.accept(2, 0, 300), true);
  assert.deepEqual(credit.headroom(3), { stream: 4000, connection: 300 });
  assert.equal(credit.accept(3, 500, 10), false, "ten bytes ending at offset 510 commit 510 bytes of stream 3, and only 300 remain");
  assert.deepEqual(credit.headroom(3), { stream: 4000, connection: 300 }, "a refused sparse frame must leave no charge behind");
  assert.equal(credit.accept(3, 290, 10), true, "ten bytes ending at offset 300 use exactly the 300 that remain");
  assert.deepEqual(credit.headroom(3), { stream: 3700, connection: 0 });
  assert.equal(credit.accept(1, 0, 400), true, "an exact duplicate at zero remaining credit commits nothing new");
  assert.equal(credit.accept(2, 100, 200), true, "a partial retransmission at zero remaining credit commits nothing new");
  assert.equal(credit.accept(3, 0, 290), true, "filling the hole below the high-water mark at zero remaining credit commits nothing new");
  assert.deepEqual(credit.headroom(3), { stream: 3700, connection: 0 });
  assert.equal(credit.accept(1, 399, 2), false, "one byte past stream 1's high-water mark does not fit in zero remaining credit");
  assert.deepEqual(credit.headroom(1), { stream: 3600, connection: 0 });
  assert.equal(credit.consume(3, 300), true, "the filled hole is readable");
  assert.deepEqual(credit.limits(3), { stream: 4300, connection: 1300 });
  assert.equal(credit.accept(1, 399, 2), true, "credit returned by the read admits the new byte");
});
