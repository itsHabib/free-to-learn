import { Timeline as Base } from '../reference/timeline.mjs';
export class Timeline extends Base {
  scanWrites(machine, addr, stop) {
    while (machine.stepCount < stop) {
      const { write } = this.replayOne(machine);
      if (write?.addr === addr) return write;
    }
    return null;
  }
}
