import { Timeline as Base } from '../reference/timeline.mjs';
export class Timeline extends Base {
  replayUntil(machine, target) {
    while (machine.stepCount <= target && machine.stepCount < this.end) this.replayOne(machine);
  }
}
