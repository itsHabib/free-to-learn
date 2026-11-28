// Relative sequence numbers for the upload in streams.pcapng, stream
// 0, whose sequence numbers pass 2^32: plain subtraction against
// subtraction wrapped to 32 bits with >>> 0.
//
//   node examples/06-relative.mjs > examples/06-relative.txt

// region: relative
const isn = 4294966596; // the client's SYN, frame 1
const frames = [
  [4, 4294966597],
  [5, 749],
  [6, 2197],
];
console.log('frame  seq          seq - isn      (seq - isn) >>> 0');
for (const [frame, seq] of frames) {
  const plain = seq - isn;
  const wrapped = (seq - isn) >>> 0;
  console.log(
    `${frame}      ${String(seq).padEnd(12)} ` +
      `${String(plain).padEnd(14)} ${wrapped}`,
  );
}
// endregion: relative
