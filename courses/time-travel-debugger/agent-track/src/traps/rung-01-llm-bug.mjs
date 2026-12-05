import { Machine as Base } from '../reference/machine.mjs';
export class Machine extends Base {
  capture() {
    return { ...super.capture(), regs: this.regs };
  }
}
