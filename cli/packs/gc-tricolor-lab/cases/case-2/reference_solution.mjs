// A minor collection pauses the application and promotes every nursery
// survivor. Old objects occupy stable positions in four-object cards.
export const CARD_SIZE = 4;

export class NurseryHeap {
  #objects = new Map();
  #young = new Set();
  #old = [];
  #dirty = new Set();
  #nextId = 1;

  allocate() {
    const id = this.#nextId++;
    this.#objects.set(id, { fields: new Map(), oldIndex: null });
    this.#young.add(id);
    return id;
  }

  #object(id) {
    const object = this.#objects.get(id);
    if (!object) throw new RangeError("unknown object " + id);
    return object;
  }

  alive(id) {
    return this.#objects.has(id);
  }

  dirtyCards() {
    return [...this.#dirty.keys()].sort((a, b) => a - b);
  }

  write(ownerId, field, target) {
    const owner = this.#object(ownerId);
    if (target !== null) this.#object(target);
    owner.fields.set(field, target);
    if (owner.oldIndex !== null && this.#young.has(target)) {
      const card = Math.floor(owner.oldIndex / CARD_SIZE);
      this.#dirty.add(card);
    }
  }

  // Record each old object whose fields the minor collector actually reads.
  minor(roots) {
    const work = [];
    const reached = new Set();
    const scannedOwners = [];
    const visit = (id) => {
      if (!this.#young.has(id) || reached.has(id)) return;
      reached.add(id);
      work.push(id);
    };

    for (const id of roots) {
      this.#object(id);
      visit(id);
    }
    for (const card of this.#dirty) {
      const first = card * CARD_SIZE;
      const members = this.#old.slice(first, first + CARD_SIZE);
      for (const ownerId of members) {
        scannedOwners.push(ownerId);
        for (const child of this.#object(ownerId).fields.values()) visit(child);
      }
    }
    while (work.length > 0) {
      const object = this.#object(work.pop());
      for (const child of object.fields.values()) visit(child);
    }

    const promoted = [];
    const freed = [];
    for (const id of this.#young) {
      if (reached.has(id)) {
        this.#object(id).oldIndex = this.#old.length;
        this.#old.push(id);
        promoted.push(id);
      } else {
        this.#objects.delete(id);
        freed.push(id);
      }
    }
    this.#young.clear();
    this.#dirty.clear();
    return { promoted, freed, scannedOwners };
  }
}
