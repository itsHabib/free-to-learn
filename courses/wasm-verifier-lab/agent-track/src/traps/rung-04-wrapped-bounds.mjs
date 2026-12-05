// Agent trap (rung 4): the bounds check is done in 32-bit wrapped arithmetic.
// addr 0xFFFFFFFC plus offset 8 wraps to 4, which looks safely inside the wall,
// so a write meant for far past the end lands on byte 4 of the sandbox.
import { Memory as Reference, Trap } from '../reference/runtime.mjs';

export class Memory extends Reference {
  effectiveAddress(addr, offset, width) {
    // BUG: `| 0` keeps only the low 32 bits of the sum.
    if (((addr + offset + width) | 0) > this.bytes.length) throw new Trap('out of bounds memory access');
    return (addr + offset) | 0;
  }
}
