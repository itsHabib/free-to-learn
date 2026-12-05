// Agent trap (rung 3a): after br, return or unreachable the checker carries on
// with the old stack, as if the jump had not happened. Valid dead code such as
// (block (result i32) (i32.const 7) (br 0) (i32.add)) is then rejected.
import { Verifier as Reference } from '../reference/verifier.mjs';

export class Verifier extends Reference {
  markUnreachable() {
    // BUG: the stack is not cut to the floor and the frame is not marked dead.
  }
}
