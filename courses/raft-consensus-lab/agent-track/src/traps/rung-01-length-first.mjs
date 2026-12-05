// LLM trap (rung 1b): "the longer log is more up to date".
// A candidate with an equal-length log from an older term gets the vote and can erase committed entries.
import { Node as ReferenceNode } from '../reference/raft.mjs';

export class Node extends ReferenceNode {
  candidateIsUpToDate(msg) {
    // BUG: Raft §5.4.1 compares the last entry's term before the length.
    return msg.lastLogIndex >= this.lastIndex();
  }
}
