// Each record below is the same length; the final three shards hold check bytes.
import { crc32, encode, recover, verify } from './rs-engine.js';

const cases = {
  invoice: {
    kind: 'cauchy',
    records: ['INV/0042', 'ROW/A105', 'ROW/B206', 'QTY/0007', 'DUE/1830', 'END/0042'],
    missing: [0, 6],
    changed: 4,
    title: 'Invoice restore',
    ticket: 'An invoice spans six data drives and three check drives. Two drives are offline. A rushed rebuild also changed one byte on a readable drive. Can you return the complete invoice?'
  },
  archive: {
    kind: 'vandermonde',
    records: ['BOX/1084', 'SHELF/04', 'FLOOR/02', 'OWNER/LM', 'ITEM/715', 'SEAL/731'],
    missing: [1, 5, 7],
    changed: 2,
    title: 'Archive handoff',
    ticket: 'The next archive also has six data drives and three check drives. Three drives are offline. A fourth drive came back from a rebuild with one changed byte. Decide whether to release the archive.'
  }
};

// Each call returns fresh evidence so that practice attempts cannot alter the case.
export function examCase(id) {
  if (!Object.hasOwn(cases, id)) throw new RangeError('Unknown repair case');
  const { kind, records, missing, changed, title, ticket } = cases[id];
  const original = encode(records.map(s => Uint8Array.from(s, c => c.charCodeAt(0))), 3, kind);
  const checksums = original.map(crc32);
  const observed = original.map((row, i) => missing.includes(i) ? null : row.slice());
  observed[changed][3] ^= 0x04;
  return { id, title, ticket, kind, k: 6, m: 3, names: ['D0','D1','D2','D3','D4','D5','C0','C1','C2'], observed, checksums };
}

const reject = feedback => ({ passed: false, verified: false, shards: null, feedback });

export function gradeExam(id, submission = {}) {
  const { k, m, kind, observed, checksums } = examCase(id);
  const { prediction, quarantine, action } = submission ?? {};
  const mismatches = verify(observed, checksums);
  if (!Array.isArray(quarantine) || quarantine.length !== mismatches.length ||
      new Set(quarantine).size !== quarantine.length || quarantine.some(i => !mismatches.includes(i))) {
    return reject('Compare the two check values on every readable drive. Set aside each drive whose values differ. The offline drives are already excluded.');
  }
  const sources = observed.map((shard, i) => quarantine.includes(i) ? null : shard);
  const available = sources.filter(shard => shard !== null).length;
  const canRecover = available >= k;
  const count = available + ' verified sources remain. This stripe needs ' + k + '.';
  if (prediction !== (canRecover ? 'recover' : 'stop')) {
    return reject(count + ' Revisit your prediction with that count.');
  }
  if (action !== (canRecover ? 'repair' : 'hold')) {
    return reject(count + (canRecover ? ' Try a repair and verify its output.' : ' Hold the release and request an independent copy.'));
  }
  if (!canRecover) {
    return { passed: true, verified: false, shards: null, feedback: count + ' Release held. Retrieve a sound copy of at least one more shard.' };
  }
  const { shards } = recover(sources, k, m, kind);
  if (verify(shards, checksums).length) return reject('A reconstructed shard failed its saved check. Hold the release.');
  return { passed: true, verified: true, shards, feedback: 'All nine reconstructed or surviving shards match their saved check values. The invoice is ready to return.' };
}
