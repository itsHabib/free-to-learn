// Agent trap (rung 2): a branch always carries the target's results.
// That is right for a block (the branch exits at its end) and wrong for a loop
// (the branch restarts at its header, so it must carry the loop's params).
import { Verifier as Reference } from '../reference/verifier.mjs';

export class Verifier extends Reference {
  labelTypes(frame) {
    // BUG: no special case for loop.
    return frame.results;
  }
}
