// Rung 4 trap: append writes into the last block even when it is shared.
// After fork, fifty users share the system prompt's partly filled last block.
// Writing in place lets every user overwrite the same slot, so each one reads
// someone else's next token. Single-sequence tests never notice.
import { BlockManager as ReferenceBlockManager, OutOfBlocksError } from '../reference/rung-04-paged-blocks.mjs';

export { OutOfBlocksError };

export class BlockManager extends ReferenceBlockManager {
  append(seqId, token) {
    const table = this.table(seqId);
    const slot = table.length % this.blockSize;
    if (slot === 0) table.blocks.push(this.allocate().id);
    // BUG: missing copy-on-write when the tail block has refCount > 1
    const b = this.blocks[table.blocks[table.blocks.length - 1]];
    b.tokens[slot] = token;
    b.lastUsed = this.tick();
    table.length += 1;
    if (slot === this.blockSize - 1) this.seal(table, b);
  }
}
