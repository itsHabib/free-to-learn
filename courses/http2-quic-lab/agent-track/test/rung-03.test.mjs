import assert from 'node:assert/strict';
import { checkRung } from './check.mjs';

await checkRung('03', {
  'a retry has its own clock and number': ({ PacketLog }) => {
    const log = new PacketLog();
    const first = log.send('image:0..3', 10);
    const retry = log.retry(first, 70);
    assert.ok(retry > first, 'two send times share one packet number');
    assert.deepEqual(log.ack(retry, 90), { frame: 'image:0..3', sample: 20, smoothed: 20 });
    assert.deepEqual(log.ack(first, 110), { frame: 'image:0..3', sample: 100, smoothed: 30 });
    assert.equal(log.ack(retry, 130), null);
  },
  'a late original receipt still measures from the first send': ({ PacketLog }) => {
    const log = new PacketLog();
    const first = log.send('caption', 10);
    log.retry(first, 70);
    const originalAck = log.ack(first, 100);
    assert.equal(originalAck.sample, 90, 'original timestamp overwritten');
    assert.equal(originalAck.smoothed, 90);
  },
  'late acknowledgment of the original samples its original clock': ({ PacketLog }) => {
    const log = new PacketLog();
    const first = log.send('text', 0);
    const second = log.send('image', 10);
    const retry = log.retry(first, 40);
    assert.ok(first < second && second < retry);
    assert.equal(log.ack(first, 72).sample, 72);
    assert.equal(log.ack(first, 99), null);
    assert.equal(log.ack(second, 106).smoothed, 75);
    assert.equal(log.ack(retry, 120).sample, 80);
  }
}, {
  'a retry has its own clock and number': 'two send times share one packet number',
  'a late original receipt still measures from the first send': 'original timestamp overwritten'
});
