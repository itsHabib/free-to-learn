// Agent trap (rung 3b): at end, the block hands its parent whatever it popped,
// instead of its declared result types. In a dead block those values are
// "unknown", so the parent's live code accepts any type after the end.
import { Verifier as Reference, sameTypes } from '../reference/verifier.mjs';

export class Verifier extends Reference {
  closeBlock() {
    const frame = this.top();
    const carried = this.popVals(frame.results);
    if (this.vals.length !== frame.height) this.fail(`${frame.kind} leaves extra values on the stack`);
    this.ctrls.pop();
    if (frame.kind === 'if' && !sameTypes(frame.params, frame.results)) this.fail('if without else changes types');
    // BUG: should push frame.results, the declared types.
    this.pushVals(carried);
  }
}
