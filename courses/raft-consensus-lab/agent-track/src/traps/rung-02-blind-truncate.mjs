// LLM trap (rung 2): truncate everything after prevLogIndex, then append.
// A delayed duplicate AppendEntries that matches a prefix wipes newer, already-committed entries.
import { Node as ReferenceNode } from '../reference/raft.mjs';

export class Node extends ReferenceNode {
  mergeEntries(prev, entries) {
    // BUG: unconditional truncation, even when every incoming entry already matches.
    this.log = this.log.filter((e) => e.index <= prev);
    for (const entry of entries) this.log.push({ ...entry });
  }
}
