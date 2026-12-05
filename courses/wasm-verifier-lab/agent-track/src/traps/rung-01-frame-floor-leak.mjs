// Agent trap (rung 1): pop checks only that the whole stack is non-empty.
// An instruction inside a block or if can then eat a value that belongs to the
// parent frame, below the block's floor (its starting height).
import { Verifier as Reference, UNKNOWN } from '../reference/verifier.mjs';

export class Verifier extends Reference {
  popVal() {
    // BUG: ignores frame.height, so the parent's values look poppable.
    if (this.vals.length > 0) return this.vals.pop();
    if (this.top().unreachable) return UNKNOWN;
    return this.fail('operand stack underflow');
  }
}
