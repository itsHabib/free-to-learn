// LLM trap (rung 4): "I'm the leader, so my state is current."
// A partitioned old leader answers from its own copy after a new leader committed a newer write.
import { Node as ReferenceNode } from '../reference/raft.mjs';

export class Node extends ReferenceNode {
  read(key) {
    if (this.role !== 'leader') return super.read(key);
    const id = `${this.id}:${++this.readSeq}`;
    // BUG: no heartbeat round with a majority after the read arrives.
    this.reads.set(id, { status: 'ok', key, value: this.state[key] });
    return id;
  }
}
