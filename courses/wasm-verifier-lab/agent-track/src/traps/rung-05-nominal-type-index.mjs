// Agent trap (rung 5a): compares type numbers instead of signatures.
// A module may list (i32) -> i32 twice, as type 0 and type 1. A function of
// type 1 called through type 0 is valid Wasm, but this check traps on it.
import { Instance as Reference } from '../reference/runtime.mjs';

export class Instance extends Reference {
  signatureMatches(func, expectedTypeIdx) {
    // BUG: nominal comparison of indices.
    return func.typeIdx === expectedTypeIdx;
  }
}
