import { Credit as Reference } from '../reference/rung-04.mjs';

// The draft consults only the current stream's advertised limit on arrival.
export class Credit extends Reference {
  accept(id, offset, length) {
    const saved = this.connectionLimit;
    this.connectionLimit = Infinity;
    const accepted = super.accept(id, offset, length);
    this.connectionLimit = saved;
    return accepted;
  }
}
