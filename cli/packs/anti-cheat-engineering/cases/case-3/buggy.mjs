// A match uses one lane with tiles 0 through 31. Gate g separates g and g+1.
// Record the first complete board with room=null. The server alone owns the
// returned room. Record each later turn before handling messages for that turn.
const WINDOW = 4;
const REST = 3;
const TAG_RANGE = 3;
const VIEW_RANGE = 6;

function natural(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function readBoard(tick, players, gates) {
  if (!natural(tick) || !Array.isArray(players) || !Array.isArray(gates)) {
    throw new TypeError("Expected a turn number, a roster and a list of gates");
  }
  const tiles = new Map();
  const occupied = new Set();
  for (const row of players) {
    if (!row || typeof row.id !== "string" || !row.id.length ||
        tiles.has(row.id) || !natural(row.tile) || row.tile > 31 || occupied.has(row.tile)) {
      throw new RangeError("Every player needs a unique name and a separate tile");
    }
    tiles.set(row.id, row.tile);
    occupied.add(row.tile);
  }
  if (!gates.every(gate => natural(gate) && gate < 31)) {
    throw new RangeError("Gate outside lane");
  }
  return { tick, tiles, gates: new Set(gates) };
}

export function recordWorldTick(room, tick, players, gates) {
  const board = readBoard(tick, players, gates);
  if (room === null) {
    room = { history: new Map(), latest: null, lastSequence: new Map(), firedAt: new Map() };
  }
  if (room.latest !== null) {
    if (tick - room.latest.tick !== 1) throw new RangeError("Expected consecutive turns");
    const old = room.latest.tiles;
    if (old.size !== board.tiles.size || [...old.keys()].some(id => !board.tiles.has(id))) {
      throw new RangeError("Use a new room for a new roster");
    }
  }
  room.history.set(tick, board);
  room.history.delete(tick - WINDOW - 1);
  room.latest = board;
  return room;
}

function canSee(board, from, to, range) {
  if (Math.abs(to - from) > range) return false;
  for (let edge = Math.min(from, to); edge < Math.max(from, to); edge++) {
    if (board.gates.has(edge)) return false;
  }
  return true;
}

// actor comes from the bound game seat. A press chooses only a direction.
// Structurally valid new commands consume their sequence even during rest.
// Every eligible pulse spends its turn whether it tags another player or misses.
export function adjudicateFireCommand(room, actor, command) {
  const now = room.latest.tick;
  if (!room.latest.tiles.has(actor) || !command || !natural(command.sequence) ||
      !natural(command.seenTick) || ![-1, 1].includes(command.direction)) {
    return { status: "invalid" };
  }
  if (command.sequence <= (room.lastSequence.get(actor) ?? -1)) return { status: "stale" };
  room.lastSequence.set(actor, command.sequence);
  const last = room.firedAt.get(actor);
  if (last !== undefined && now - last <= REST) return { status: "rest" };
  const judgedTick = Math.max(0, now - WINDOW, Math.min(now, command.seenTick));
  const board = room.history.get(judgedTick);
  if (!board) return { status: "no-history", judgedTick };
  room.firedAt.set(actor, now);
  const start = board.tiles.get(actor);
  let target = null;
  let nearest = Infinity;
  for (const [id, tile] of board.tiles) {
    const forward = (tile - start) * command.direction;
    if (forward <= 0 || forward >= nearest || !canSee(board, start, tile, TAG_RANGE)) continue;
    // Recheck the lane before awarding a delayed point.
    if (!canSee(room.latest, start, tile, TAG_RANGE)) continue;
    nearest = forward;
    target = id;
  }
  return target === null ? { status: "miss", judgedTick } : { status: "tag", judgedTick, target };
}

// The outgoing view describes the present turn even after a historical ruling.
// Public tile order never depends on any hidden player's entry in the roster.
export function redactSnapshotForViewer(room, viewer) {
  const board = room.latest;
  if (!board.tiles.has(viewer)) throw new RangeError("Unknown viewer");
  const from = board.tiles.get(viewer);
  const players = [];
  for (const [id, tile] of board.tiles) {
    if (canSee(board, from, tile, VIEW_RANGE - 1)) players.push({ id, tile });
  }
  players.sort((a, b) => a.tile - b.tile);
  return { tick: board.tick, players };
}
