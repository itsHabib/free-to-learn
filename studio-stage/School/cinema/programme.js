// All films, showings and tickets are invented. IDs survive changes of order.
// The two screenings of The Last Tram deliberately have the same title.
const films = [
  {
    poster: "tram",
    title: "The Last Tram",
    genre: "Mystery",
    duration: 84,
    short: "Tram",
  },
  {
    poster: "orchard",
    title: "Orchard in Orbit",
    genre: "Fantasy",
    duration: 102,
    short: "Orbit",
  },
  {
    poster: "choir",
    title: "The Deep Choir",
    genre: "Adventure",
    duration: 71,
    short: "Choir",
  },
];
const days = ["Friday", "Saturday", "Sunday"];
const available = ["C3", "C4", "C2", "C5", "C1", "C6"];
const shows = [
  [
    [0, 15, 4],
    [0, 21, 2],
    [1, 18, 6],
    [2, 19.5, 3],
  ],
  [
    [0, 12, 5],
    [0, 20, 4],
    [1, 14.5, 1],
    [2, 17, 0],
  ],
  [
    [0, 14, 3],
    [0, 19, 6],
    [1, 11, 2],
    [2, 16, 5],
  ],
].flatMap((entries, day) =>
  entries.map(([film, hour, capacity], slot) => ({
    id: "FSU"[day] + (slot + 1),
    day,
    film,
    hour,
    capacity,
    time:
      (Math.floor(hour) % 12 || 12) +
      (hour % 1 ? ":30" : "") +
      (hour < 12 ? " am" : " pm"),
  })),
);

function listShows(day, byTime) {
  const rows = shows.filter((s) => s.day === day);
  return byTime ? rows.sort((a, b) => a.hour - b.hour) : rows;
}

function reorder(rows, id, byTime, rule) {
  const index = rows.findIndex((row) => row.id === id);
  const next = listShows(rows[index].day, byTime);
  return { rows: next, id: rule(next, id, index) };
}

// One click issues at most one ticket. If book() removes two seats,
// the extra place must be visible as missing, never a second fake ticket.
function sale(show, left, book) {
  if (left <= 0) return null;
  return {
    before: left,
    after: book(left),
    show: show.id,
    seat: available[show.capacity - left],
  };
}
function inventory(show, receipts) {
  const orders = receipts.filter((r) => r.show === show.id);
  const left = orders.length ? orders[orders.length - 1].after : show.capacity;
  const seats = available.slice(0, show.capacity);
  const tickets = orders.map((r) => r.seat);
  const free = seats.slice(show.capacity - left);
  const lost = seats.filter((n) => !free.includes(n) && !tickets.includes(n));
  return { left, tickets, free, lost, orders };
}

function testCounter(show, rule) {
  const receipts = [];
  const steps = [];
  for (let i = 0; i <= 3; i++) {
    const info = inventory(show, receipts);
    const next = sale(show, info.left, rule.book);
    steps.push({
      ...info,
      label: rule.label(info.left),
      enabled: next !== null,
    });
    if (next) receipts.push(next);
  }
  return steps;
}

// Both the live tabs and the ruler scale a 100-unit stride to fit the screen.
// Timing is measured from the start of the first slide.
const slideTime = 800;
const tabLeft = (day) => 10 + day * 100;
function sampleTurn(at, turn, first = 0, second = 1, last = 2) {
  const start = {
    from: tabLeft(first),
    to: tabLeft(second),
    start: 0,
    duration: slideTime,
  };
  const before = position(start, at);
  const next = turn(start, at, tabLeft(last));
  const after = position(next, at);
  return {
    start,
    next,
    at,
    before,
    after,
    gap: Math.abs(after - before),
    end: position(next, at + slideTime),
  };
}
