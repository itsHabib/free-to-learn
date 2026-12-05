// Rung 4 reference: a paged KV block manager (the idea behind PagedAttention).
// The cache is split into fixed-size physical blocks. Each sequence owns a block
// table: logical block i -> physical block id. Blocks are reference-counted so
// many sequences can share one copy of a common prefix such as a system prompt.
// A shared, partly filled block is copied before anyone writes to it (copy-on-write).
// Full blocks whose count drops to zero stay cached for prefix reuse until evicted
// least-recently-used (LRU) first. Token ids stand in for each slot's key/value vectors.

export class OutOfBlocksError extends Error {
  constructor(message) {
    super(message);
    this.name = 'OutOfBlocksError';
  }
}

function chainHash(parentHash, tokens) {
  return `${parentHash}|${tokens.join(',')}`;
}

export class BlockManager {
  constructor({ numBlocks, blockSize }) {
    if (!(numBlocks > 0 && blockSize > 0)) throw new Error('numBlocks and blockSize must be positive');
    this.numBlocks = numBlocks;
    this.blockSize = blockSize;
    this.blocks = Array.from({ length: numBlocks }, (_, id) => ({ id, tokens: [], refCount: 0, hash: null, lastUsed: 0 }));
    this.freeList = this.blocks.map((b) => b.id).reverse();
    this.evictable = new Map(); // id -> tick when its count reached zero
    this.cachedByHash = new Map(); // prefix hash -> id of a full block
    this.tables = new Map(); // sequence id -> { blocks: [physical ids], length }
    this.clock = 0;
  }

  tick() {
    this.clock += 1;
    return this.clock;
  }

  table(seqId) {
    const t = this.tables.get(seqId);
    if (!t) throw new Error(`unknown sequence ${seqId}`);
    return t;
  }

  /** Take a free block, or evict the least recently used unreferenced cached block. */
  allocate() {
    let id = this.freeList.pop();
    if (id === undefined) id = this.evictLru();
    const b = this.blocks[id];
    b.tokens = [];
    b.hash = null;
    b.refCount = 1;
    b.lastUsed = this.tick();
    return b;
  }

  evictLru() {
    let victim;
    let oldest = Infinity;
    for (const [id, t] of this.evictable) {
      if (t < oldest) {
        oldest = t;
        victim = id;
      }
    }
    if (victim === undefined) throw new OutOfBlocksError('out of KV blocks: every block is referenced by a live sequence');
    this.evictable.delete(victim);
    const hash = this.blocks[victim].hash;
    if (this.cachedByHash.get(hash) === victim) this.cachedByHash.delete(hash);
    return victim;
  }

  retain(id) {
    const b = this.blocks[id];
    if (b.refCount === 0) this.evictable.delete(id);
    b.refCount += 1;
    b.lastUsed = this.tick();
  }

  release(id) {
    const b = this.blocks[id];
    if (b.refCount <= 0) throw new Error(`block ${id} released more times than retained`);
    b.refCount -= 1;
    if (b.refCount > 0) return;
    if (b.hash !== null) {
      this.evictable.set(id, this.tick());
      return;
    }
    b.tokens = [];
    this.freeList.push(id);
  }

  /** Start a sequence, reusing cached full blocks that match the prompt's prefix. */
  createSequence(seqId, prompt = []) {
    if (this.tables.has(seqId)) throw new Error(`sequence ${seqId} already exists`);
    const table = { blocks: [], length: 0 };
    this.tables.set(seqId, table);
    let parentHash = 'root';
    let i = 0;
    while (i + this.blockSize <= prompt.length) {
      const hash = chainHash(parentHash, prompt.slice(i, i + this.blockSize));
      const id = this.cachedByHash.get(hash);
      if (id === undefined) break;
      this.retain(id);
      table.blocks.push(id);
      table.length += this.blockSize;
      i += this.blockSize;
      parentHash = hash;
    }
    for (; i < prompt.length; i++) this.append(seqId, prompt[i]);
  }

  /** Share every block of the parent with a new child sequence. */
  fork(parentId, childId) {
    const parent = this.table(parentId);
    if (this.tables.has(childId)) throw new Error(`sequence ${childId} already exists`);
    for (const id of parent.blocks) this.retain(id);
    this.tables.set(childId, { blocks: [...parent.blocks], length: parent.length });
  }

  /** Write one token's KV entry at the end of the sequence. */
  append(seqId, token) {
    const table = this.table(seqId);
    const slot = table.length % this.blockSize;
    if (slot === 0) table.blocks.push(this.allocate().id);
    else this.makeTailWritable(table);
    const b = this.blocks[table.blocks[table.blocks.length - 1]];
    b.tokens[slot] = token;
    b.lastUsed = this.tick();
    table.length += 1;
    if (slot === this.blockSize - 1) this.seal(table, b);
  }

  /** Copy-on-write: never write into a block another sequence can still read. */
  makeTailWritable(table) {
    const last = table.blocks.length - 1;
    const shared = this.blocks[table.blocks[last]];
    if (shared.refCount === 1) return;
    const copy = this.allocate();
    copy.tokens = shared.tokens.slice(0, table.length % this.blockSize);
    table.blocks[last] = copy.id;
    this.release(shared.id);
  }

  seal(table, block) {
    const prev = table.blocks.length >= 2 ? this.blocks[table.blocks[table.blocks.length - 2]].hash : 'root';
    block.hash = chainHash(prev, block.tokens);
    if (!this.cachedByHash.has(block.hash)) this.cachedByHash.set(block.hash, block.id);
  }

  read(seqId) {
    const t = this.table(seqId);
    const out = [];
    for (let i = 0; i < t.length; i++) {
      out.push(this.blocks[t.blocks[Math.floor(i / this.blockSize)]].tokens[i % this.blockSize]);
    }
    return out;
  }

  /** Release a finished sequence. Tail blocks are released first so LRU evicts them first. */
  freeSequence(seqId) {
    const t = this.table(seqId);
    for (let i = t.blocks.length - 1; i >= 0; i--) this.release(t.blocks[i]);
    this.tables.delete(seqId);
  }

  physicalBlocks(seqId) {
    return [...this.table(seqId).blocks];
  }

  stats() {
    let used = 0;
    let refSum = 0;
    for (const b of this.blocks) {
      if (b.refCount > 0) used += 1;
      refSum += b.refCount;
    }
    let tableRefs = 0;
    for (const t of this.tables.values()) tableRefs += t.blocks.length;
    return { free: this.freeList.length, evictable: this.evictable.size, used, refSum, tableRefs };
  }
}
