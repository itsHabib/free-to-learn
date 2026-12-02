// One warp, one instruction at a time. Each bank serves one distinct word
// per round. Requests for the same word share that service.
export const WIDTH = 32;
export const lanes = Array.from({ length: WIDTH }, (_, lane) => lane);

export function trace({ split = 16, stride = 32, words = lanes.map(x => x * stride) } = {}) {
  if (!Number.isInteger(split) || split < 0 || split > WIDTH) throw Error('Expected a split from 0 to 32');
  if (words.length !== WIDTH || lanes.some(x => !Number.isSafeInteger(words[x]) || words[x] < 0)) {
    throw Error('Each lane needs a nonnegative word index');
  }

  const frames = [];
  for (const [kind, active] of [['add', lanes.slice(0, split)], ['subtract', lanes.slice(split)]]) {
    if (active.length) frames.push({ kind, active });
  }
  const byBank = lanes.map(() => new Map());
  for (const x of lanes) {
    const word = words[x];
    const bank = byBank[word % WIDTH];
    if (!bank.has(word)) bank.set(word, []);
    bank.get(word).push(x);
  }

  // First requesting lane breaks ties inside each bank. Tie order changes
  // the walk through the diagram, but never the number of rounds.
  const queues = byBank.map(bank => Array.from(bank, ([word, readers]) => ({ word, readers })));
  const rounds = Math.max(...queues.map(q => q.length));
  for (let r = 0; r < rounds; r++) {
    const served = queues.flatMap((q, bank) => q[r] ? [{ bank, ...q[r] }] : []);
    frames.push({ kind: 'read', round: r, active: served.flatMap(s => s.readers), served });
  }
  return { words: [...words], queues, frames, rounds, arms: frames.length - rounds };
}

export const cameraWords = lanes.map(x => [0, 32, 1, 33][Math.floor(x / 8)]);
