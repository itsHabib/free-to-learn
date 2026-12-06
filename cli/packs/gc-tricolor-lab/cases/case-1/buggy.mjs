// A collector slice scans one object. The application can store references
// between slices. Roots stay fixed until finish() completes an atomic sweep.
export class IncrementalHeap {
  #objects = new Map();
  #nextId = 1;
  #grey = [];
  #marking = false;

  allocate(elementCount = 0) {
    if (!Number.isSafeInteger(elementCount) || elementCount < 0) {
      throw new RangeError("invalid element count");
    }
    const elements = Array(elementCount).fill(null);
    const id = this.#nextId++;
    this.#objects.set(id, {
      color: this.#marking ? "black" : "white",
      fields: new Map(),
      elements,
    });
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

  color(id) {
    return this.#object(id).color;
  }

  #shade(id) {
    const object = this.#object(id);
    if (object.color !== "white") return;
    object.color = "grey";
    this.#grey.push(id);
  }

  #beforeStore(owner, target) {
    if (target === null) return;
    this.#object(target);
    if (this.#marking && owner.color === "black") this.#shade(target);
  }

  storeField(id, name, target) {
    const owner = this.#object(id);
    this.#beforeStore(owner, target);
    owner.fields.set(name, target);
  }

  storeElement(id, index, target) {
    const owner = this.#object(id);
    if (!Number.isInteger(index) || index < 0 || index >= owner.elements.length) {
      throw new RangeError("element outside array");
    }
    if (target !== null) this.#object(target);
    owner.elements[index] = target;
  }

  start(roots) {
    if (this.#marking) throw new Error("cycle in progress");
    const rootIds = [...roots];
    for (const id of rootIds) this.#object(id);
    this.#marking = true;
    for (const id of rootIds) this.#shade(id);
  }

  scanOne() {
    if (!this.#marking) throw new Error("no active cycle");
    const id = this.#grey.pop();
    if (id === undefined) return null;
    const object = this.#object(id);
    for (const target of object.fields.values()) {
      if (target !== null) this.#shade(target);
    }
    for (const target of object.elements) {
      if (target !== null) this.#shade(target);
    }
    object.color = "black";
    return id;
  }

  finish() {
    while (this.#grey.length > 0) this.scanOne();
    if (!this.#marking) throw new Error("no active cycle");
    const freed = [];
    for (const [id, object] of this.#objects) {
      if (object.color === "white") {
        freed.push(id);
        this.#objects.delete(id);
      } else {
        object.color = "white";
      }
    }
    this.#marking = false;
    return freed;
  }
}
