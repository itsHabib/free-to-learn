(function (root) {
  "use strict";
  // Each workshop reuses attempt history with its own storage and backups.
  const book = document.currentScript?.dataset.notebook;
  const concert = book === "concert";
  const mail = book === "mail";
  const cinema = book === "cinema";
  const workshop = concert || mail || cinema;
  const key = cinema ? "ftl.night-owl-cinema.v1" : mail ? "ftl.midnight-mail.v1" : concert ? "ftl.follow-spot.v1" : "ftl.interface-studio.v1";
  const max = 2_000_000;
  const warning = document.querySelector("#storage");
  const fail = (message) => {
    warning.hidden = false;
    warning.textContent =
      message + " Keep this page open and download your notes before leaving.";
  };
  let sessionOnly = false;
  function valid(log) {
    if (!Array.isArray(log) || log.length > 4000) return false;
    return log.every((a) => {
      if (
        !a ||
        typeof a !== "object" ||
        !Number.isSafeInteger(a.at) ||
        a.at < 0 ||
        a.at > 8640000000000000
      )
        return false;
      const short = (s, n = 1500) => typeof s === "string" && s.length <= n;
      if (!short(a.id, 64) || !short(a.key, 28) || typeof a.help !== "boolean")
        return false;
      if (cinema && a.kind === "hint")
        return a.help && /^cinema-v1-[1-4]$/.test(a.key);
      if (concert && a.kind === "hint")
        return a.help && /^concert-v1-[1-4]$/.test(a.key);
      if (mail && a.kind === "hint")
        return a.help && /^train-v1-[1-3]$/.test(a.key);
      if (workshop && a.kind !== "attempt") return false;
      if (a.kind === "design") {
        return (
          short(a.note, 700) &&
          Tracker.valid(a.state, a.rules) &&
          Object.keys(a.state).sort().join(",") === "lag,rate,span,tick" &&
          Object.keys(a.rules).length === 6
        );
      }
      if (
        !["prediction", "attempt"].includes(a.kind) ||
        !short(a.prompt) ||
        !Array.isArray(a.options) ||
        a.options.length < 2 ||
        a.options.length > 8 ||
        !a.options.every((o) => short(o)) ||
        !short(a.feedback)
      )
        return false;
      return (
        Number.isInteger(a.chosen) &&
        a.chosen >= 0 &&
        a.chosen < a.options.length &&
        (a.kind === "prediction"
          ? a.correct === null
          : typeof a.correct === "boolean")
      );
    });
  }
  function parse(raw) {
    if (!raw || raw.length > max) throw Error("Use a notes file under 2 MB.");
    const data = JSON.parse(raw);
    if (data.edition !== key || !valid(data.log))
      throw Error("This file does not match the course.");
    return data.log;
  }
  const encode = (log) => JSON.stringify({ edition: key, log });
  function read() {
    const raw = localStorage.getItem(key);
    return raw === null ? [] : parse(raw);
  }
  let rows = [];
  try {
    rows = read();
  } catch {
    sessionOnly = true;
    fail(
      "Your browser’s saved notes could not be read. This tab keeps new notes in memory.",
    );
  }
  function merge(old, newer) {
    const byId = new Map(old.map((a) => [a.id, a]));
    for (const a of newer) {
      if (
        byId.has(a.id) &&
        JSON.stringify(a) !== JSON.stringify(byId.get(a.id))
      )
        throw Error("Two different entries share a name.");
      byId.set(a.id, a);
    }
    return Array.from(byId.values()).sort((a, b) => a.at - b.at);
  }
  function refresh() {
    if (sessionOnly) return;
    try {
      const latest = merge(rows,read());
      if(!valid(latest) || encode(latest).length>max)throw Error("Notes exceeded the limit.");
      rows=latest;
    } catch {
      sessionOnly=true;
      fail("This tab could not safely combine saved changes. The previous entries stay here.");
    }
  }
  function commit(next, attempt) {
    if (!sessionOnly) {
      try {
        next = merge(read(), next);
      } catch {
        sessionOnly = true;
        fail(
          "This tab cannot safely update the stored copy. New entries will stay here.",
        );
      }
    }
    // Another tab may have revealed a hint since this tab loaded. Classify
    // just the new attempt after merging. Never relabel a saved or imported try.
    if (workshop && attempt?.kind === "attempt" &&
        next.some((row) => row.kind === "hint" && row.key === attempt.key))
      attempt.help = true;
    if (!valid(next) || encode(next).length > max)
      throw Error(
        "That would exceed the notes limit. The existing notes have not changed.",
      );
    rows = next;
    if (!sessionOnly) {
      try {
        localStorage.setItem(key, encode(rows));
      } catch {
        sessionOnly = true;
        fail(
          "This browser could not save changes. The new entry is in this tab only.",
        );
      }
    }
  }
  function add(record) {
    const row = {
      ...record,
      at: Date.now(),
      id: crypto.randomUUID
        ? crypto.randomUUID()
        : Date.now() + "-" + Math.random(),
    };
    try {
      commit([...rows, row], row);
      return row;
    } catch {
      fail("Entry not saved. Your previous notes have been kept.");
      return null;
    }
  }
  function restore(raw) {
    const incoming = parse(raw);
    const next = merge(rows, incoming);
    commit(next);
    return incoming.length;
  }
  root[cinema ? "CinemaNotes" : mail ? "MailNotes" : concert ? "ConcertNotes" : "FoxNotes"] = {
    add,
    restore,
    log: () =>
      workshop ? rows.filter((a) => a.kind === "attempt") : rows.slice(),
    seenHint: (question) =>
      rows.some((a) => a.kind === "hint" && a.key === question),
    backup: () => {
      refresh();
      return encode(rows);
    },
    refresh,
    temporary: () => sessionOnly,
  };
})(globalThis);
