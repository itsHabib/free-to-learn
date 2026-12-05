import { dataFrame } from '../reference/rung-01.mjs';

// The application handed us one write per file, so this draft queues one frame per write.
export function schedule(streams) {
  return streams.filter(stream => stream.bytes.length).map(({ id, bytes }) =>
    dataFrame(id, true, bytes)
  );
}
