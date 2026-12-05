// LLM trap (rung 3): commit any entry that sits on a majority, whatever its term.
// Raft Figure 8: a later leader can still overwrite that "committed" old-term entry.
import { Node as ReferenceNode, isMajority } from '../reference/raft.mjs';

export class Node extends ReferenceNode {
  advanceCommit() {
    for (let n = this.lastIndex(); n > this.commitIndex; n -= 1) {
      // BUG: missing `this.termAt(n) !== this.currentTerm` guard.
      const copies = 1 + this.peers.filter((p) => this.matchIndex[p] >= n).length;
      if (!isMajority(copies, this.clusterSize())) continue;
      this.commitIndex = n;
      break;
    }
    this.applyCommitted();
  }
}
