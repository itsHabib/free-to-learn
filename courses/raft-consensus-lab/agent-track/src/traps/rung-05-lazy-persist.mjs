// LLM trap (rung 5): batch the fsync on the next timer tick "for throughput".
// The node replies to RPCs before term, vote and log are durable; a crash forgets the vote.
import { Node as ReferenceNode } from '../reference/raft.mjs';

export class Node extends ReferenceNode {
  persist() {
    // BUG: marks state dirty and replies immediately; the write happens later.
    this.dirty = true;
  }

  tick() {
    if (this.dirty) super.persist();
    this.dirty = false;
    super.tick();
  }
}
