import { Timeline as Base } from '../reference/timeline.mjs';
export class Timeline extends Base {
  trimTape(ordinal) {
    if (ordinal === this.baseOrdinal) return;
    super.trimTape(ordinal);
    this.frames[0] = { ...this.frames[0], cursor: 0 };
  }
}
