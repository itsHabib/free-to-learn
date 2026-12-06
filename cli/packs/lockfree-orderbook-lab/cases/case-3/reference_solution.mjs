// Sequenced ingress ring -> price-time matcher -> snapshot + journal recovery.
//
// One pipeline object carries an order frame through every stage:
//
//   ingestFrame      gateway side. Stamps the next sequence number on a frame
//                    and parks it in a bounded ring. A full ring refuses the
//                    frame; the gateway keeps it and offers it again later.
//   drainAndMatch    matcher side. Takes frames off the ring oldest first,
//                    appends each to the journal, then applies it to the book.
//   takeSnapshot     the book plus the last sequence applied, as plain data.
//   recoverPipeline  rebuilds a pipeline from a snapshot and a journal after a
//                    crash. Frames still in the ring are gone; the gateway
//                    resends starting at pipeline.nextSeq.
//   bookDepth        resting orders per side, best price first, oldest first.
//   deliverFills     hands fills to the clearing ledger, a Map of execId -> fill
//                    that outlives the matcher. Returns the fills it handed over.
//                    The primary calls it after every drain; after a crash the
//                    standby calls it with the fills that recovery regenerated,
//                    some of which clearing received before the crash.
//
// Frames:  { type: "new", id, side: "buy" | "sell", price, qty }
//          { type: "cancel", id }
// Fills:   { execId, seq, taker, maker, price, qty }
//          seq is the taker frame's sequence. execId is `${seq}:${maker}`: one
//          taker frame trades with a given resting order at most once, so the
//          pair names one execution and a replay of the journal rebuilds it.
// Journal: pipeline.journal, an array of { seq, frame } in applied order.

const SIDES = ["buy", "sell"];

export function createPipeline(capacity) {
  if (!Number.isInteger(capacity) || capacity < 1) {
    throw new RangeError("capacity must be a positive integer");
  }
  return {
    capacity,
    slots: new Array(capacity).fill(null),
    stored: 0, // frames the gateway has placed in the ring, ever
    taken: 0, // frames the matcher has removed from the ring, ever
    nextSeq: 1,
    lastAppliedSeq: 0,
    book: { buy: [], sell: [] }, // each side: best price first, then oldest first
    journal: [],
  };
}

function isPositiveInt(value) {
  return Number.isInteger(value) && value > 0;
}

function validFrame(frame) {
  if (frame === null || typeof frame !== "object" || typeof frame.id !== "string") return false;
  if (frame.type === "cancel") return true;
  return frame.type === "new" && SIDES.includes(frame.side) && isPositiveInt(frame.price) && isPositiveInt(frame.qty);
}

// The ring and the journal keep their own copy, so a caller reusing its frame
// object cannot rewrite history.
function copyFrame(frame) {
  if (frame.type === "cancel") return { type: "cancel", id: frame.id };
  return { type: "new", id: frame.id, side: frame.side, price: frame.price, qty: frame.qty };
}

export function ingestFrame(pipeline, frame) {
  if (!validFrame(frame)) return { accepted: false, reason: "invalid" };
  if (pipeline.stored - pipeline.taken >= pipeline.capacity) {
    return { accepted: false, reason: "backpressure" };
  }
  const seq = pipeline.nextSeq++;
  pipeline.slots[pipeline.stored % pipeline.capacity] = { seq, frame: copyFrame(frame) };
  pipeline.stored++;
  return { accepted: true, seq };
}

// May an incoming limit order trade against a resting order at restingPrice?
function crosses(side, limitPrice, restingPrice) {
  return side === "buy" ? restingPrice <= limitPrice : restingPrice >= limitPrice;
}

// Insert behind every order whose price is better or equal: at an equal price
// the orders already resting arrived first and keep their place in line.
function restOrder(queue, side, order) {
  let at = 0;
  while (at < queue.length && (side === "buy" ? queue[at].price >= order.price : queue[at].price <= order.price)) {
    at++;
  }
  queue.splice(at, 0, order);
}

function applyFrame(pipeline, seq, frame, fills) {
  const { book } = pipeline;
  if (frame.type === "cancel") {
    for (const side of SIDES) {
      const at = book[side].findIndex((order) => order.id === frame.id);
      if (at !== -1) book[side].splice(at, 1);
    }
    return;
  }
  const facing = book[frame.side === "buy" ? "sell" : "buy"];
  let left = frame.qty;
  while (left > 0 && facing.length > 0 && crosses(frame.side, frame.price, facing[0].price)) {
    const resting = facing[0];
    const lot = Math.min(left, resting.qty);
    fills.push({ execId: `${seq}:${resting.id}`, seq, taker: frame.id, maker: resting.id, price: resting.price, qty: lot });
    resting.qty -= lot;
    left -= lot;
    if (resting.qty === 0) facing.shift();
  }
  if (left > 0) restOrder(book[frame.side], frame.side, { id: frame.id, price: frame.price, qty: left });
}

export function drainAndMatch(pipeline, maxFrames) {
  const fills = [];
  let budget = Number.isInteger(maxFrames) && maxFrames > 0 ? maxFrames : 0;
  while (budget > 0 && pipeline.taken < pipeline.stored) {
    const index = pipeline.taken % pipeline.capacity;
    const { seq, frame } = pipeline.slots[index];
    pipeline.slots[index] = null;
    pipeline.taken++;
    pipeline.journal.push({ seq, frame }); // recorded before it can change the book
    applyFrame(pipeline, seq, frame, fills);
    pipeline.lastAppliedSeq = seq;
    budget--;
  }
  return fills;
}

export function takeSnapshot(pipeline) {
  return {
    lastAppliedSeq: pipeline.lastAppliedSeq,
    buy: pipeline.book.buy.map((order) => ({ ...order })),
    sell: pipeline.book.sell.map((order) => ({ ...order })),
  };
}

export function recoverPipeline(snapshot, journal, capacity) {
  const pipeline = createPipeline(capacity);
  pipeline.book.buy = snapshot.buy.map((order) => ({ ...order }));
  pipeline.book.sell = snapshot.sell.map((order) => ({ ...order }));
  pipeline.lastAppliedSeq = snapshot.lastAppliedSeq;
  const ordered = [...journal].sort((a, b) => a.seq - b.seq);
  const fills = [];
  let replayed = 0;
  let lastSeen = 0;
  for (const entry of ordered) {
    if (entry.seq <= lastSeen) continue; // the same record written twice
    if (entry.seq > snapshot.lastAppliedSeq) {
      if (entry.seq > pipeline.lastAppliedSeq + 1) break; // a record is missing: stop before the hole
      applyFrame(pipeline, entry.seq, entry.frame, fills);
      pipeline.lastAppliedSeq = entry.seq;
      replayed++;
    }
    pipeline.journal.push({ seq: entry.seq, frame: copyFrame(entry.frame) });
    lastSeen = entry.seq;
  }
  // Anything the gateway sent after this point never reached the journal.
  pipeline.nextSeq = pipeline.lastAppliedSeq + 1;
  return { pipeline, fills, replayed };
}

export function bookDepth(pipeline) {
  const view = (queue) => queue.map((order) => ({ id: order.id, price: order.price, qty: order.qty }));
  return { bids: view(pipeline.book.buy), asks: view(pipeline.book.sell) };
}

// Clearing books whatever it is handed, so an execution may cross this line
// once. The ledger survives the crash; the matcher's memory does not.
export function deliverFills(ledger, fills) {
  const handedOver = [];
  for (const fill of fills) {
    if (ledger.has(fill.execId)) continue; // clearing holds this execution already
    ledger.set(fill.execId, { ...fill });
    handedOver.push(fill);
  }
  return handedOver;
}
