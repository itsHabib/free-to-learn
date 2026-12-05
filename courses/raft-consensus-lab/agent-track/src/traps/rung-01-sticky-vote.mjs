// LLM trap (rung 1a): a higher term moves the node forward but keeps last term's vote.
// Every server that ever voted stays "taken" forever, so elections can gridlock for good.
import { Node as ReferenceNode } from '../reference/raft.mjs';

export class Node extends ReferenceNode {
  observeTerm(term) {
    if (term <= this.currentTerm) return false;
    this.currentTerm = term;
    // BUG: votedFor is not cleared for the new term.
    this.becomeFollower(null);
    this.persist();
    return true;
  }
}
