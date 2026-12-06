// One token ID labels the saved key/value data in each slot. A sequence's
// page table maps its logical pages to physical storage in a fixed pool.
export class PagePool {
  #pageSize;
  #pages;
  #free;
  #tables = new Map();

  constructor(pageCount, pageSize) {
    for (const size of [pageCount, pageSize]) {
      if (!Number.isSafeInteger(size) || size < 1) throw new RangeError("invalid pool size");
    }
    this.#pageSize = pageSize;
    this.#pages = Array.from({ length: pageCount }, () => ({ owners: 0, slots: [] }));
    this.#free = this.#pages.map((_, id) => id);
  }

  get available() {
    return this.#free.length;
  }

  #table(id) {
    const table = this.#tables.get(id);
    if (!table) throw new Error("unknown sequence");
    return table;
  }

  #take() {
    if (this.available === 0) throw new RangeError("no free KV pages");
    const pageId = this.#free.pop();
    this.#pages[pageId].owners = 1;
    return pageId;
  }

  open(id) {
    if (this.#tables.has(id)) throw new Error("duplicate sequence");
    this.#tables.set(id, { pages: [], length: 0 });
  }

  fork(id, childId) {
    const parent = this.#table(id);
    if (this.#tables.has(childId)) throw new Error("duplicate sequence");
    const pages = parent.pages.slice();
    for (const pageId of pages) this.#pages[pageId].owners++;
    this.#tables.set(childId, { pages, length: parent.length });
  }

  append(id, token) {
    if (!Number.isSafeInteger(token) || token < 0) throw new RangeError("invalid token ID");
    const table = this.#table(id);
    const slot = table.length % this.#pageSize;
    if (slot === 0) {
      table.pages.push(this.#take());
    } else {
      const tail = this.#pages[table.pages.at(-1)];
      if (tail.owners > 1) {
        const privateId = this.#take();
        this.#pages[privateId].slots = tail.slots.slice(0, slot);
        table.pages[table.pages.length - 1] = privateId;
        tail.owners--;
      }
    }
    const page = this.#pages[table.pages.at(-1)];
    page.slots[slot] = token;
    table.length++;
  }

  read(id) {
    const table = this.#table(id);
    return Array.from({ length: table.length }, (_, index) => {
      const pageId = table.pages[Math.floor(index / this.#pageSize)];
      return this.#pages[pageId].slots[index % this.#pageSize];
    });
  }

  pageIds(id) {
    return this.#table(id).pages.slice();
  }

  close(id) {
    const table = this.#table(id);
    for (const pageId of table.pages) {
      const page = this.#pages[pageId];
      if (--page.owners === 0) {
        page.slots = [];
        this.#free.push(pageId);
      }
    }
    this.#tables.delete(id);
  }
}
