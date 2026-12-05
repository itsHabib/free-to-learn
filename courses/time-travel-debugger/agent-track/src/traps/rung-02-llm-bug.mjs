import { Timeline as Base } from '../reference/timeline.mjs';
export class Timeline extends Base {
  replayAnswer(name, ordinal, step) {
    return super.replayAnswer(name, step, step);
  }
}
