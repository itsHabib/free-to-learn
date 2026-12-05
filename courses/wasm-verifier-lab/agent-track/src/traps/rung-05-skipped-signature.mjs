// Agent trap (rung 5b): "the verifier already checked call_indirect", so the
// run-time signature check is dropped. The verifier only knows the type the
// caller asked for; which function sits in the slot is decided at run time.
import { Instance as Reference } from '../reference/runtime.mjs';

export class Instance extends Reference {
  signatureMatches() {
    // BUG: no check, so any function in the slot gets called with any arguments.
    return true;
  }
}
