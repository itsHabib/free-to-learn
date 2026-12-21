// Each commit has its own key. Nothing rewrites a previous response.
const prefix = "ftl.workshop.inspector.v1.";

function valid(e) {
  return e?.version === 1 && typeof e.id === "string" && Number.isInteger(e.sequence) &&
    typeof e.time === "string" && typeof e.prompt?.question === "string" &&
    typeof e.prompt?.key === "string" && Number.isInteger(e.prompt.edition) &&
    typeof e.label === "string" && typeof e.comment === "string" && Array.isArray(e.assistance?.hints) &&
    (e.type === "resource" ? typeof e.showsAnswer === "boolean"
      : e.type === "hint" ? [1,2,3].includes(e.level)
      : e.type === "attempt" && Number.isInteger(e.choice) && typeof e.right === "boolean" &&
        e.prompt.options?.[e.choice] === e.label);
}

function read(store) {
  const rows = [];
  const unreadable = [];
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i);
    if (!key?.startsWith(prefix)) continue;
    const text = store.getItem(key);
    try {
      const row = JSON.parse(text);
      if (!valid(row)) throw new Error("Unreadable notebook entry.");
      rows.push(row);
    } catch {
      unreadable.push({key,text});
    }
  }
  rows.sort((a,b) => a.sequence - b.sequence || a.time.localeCompare(b.time) || a.id.localeCompare(b.id));
  return {rows, unreadable};
}

function makeRecord(entry, rows) {
  const time = new Date().toISOString();
  const id = time + "." + Math.random().toString(36).slice(2);
  const earlier = rows.filter(r => r.prompt.key === entry.prompt.key && r.prompt.edition === entry.prompt.edition);
  const attempts = earlier.filter(e => e.type === "attempt");
  const levels = earlier.filter(e => e.type === "hint").map(e => e.level);
  const resources = earlier.filter(e => e.type === "resource");
  const sawAnswer = attempts.length > 0 || resources.some(e => e.showsAnswer);
  const assistance = {hints:levels, sawAnswer, outsideHelp:entry.outsideHelp ?? null};
  if (resources.length) assistance.resources = resources.map(e => e.label);
  const record = {
    ...entry,
    version:1, time, id, sequence:(rows.at(-1)?.sequence || 0) + 1,
    attempt:entry.type === "attempt" ? attempts.length + 1 : null,
    assistance,
    seen:earlier.map(e => e.id)
  };
  if (!valid(record)) throw new Error("Invalid answer or hint.");
  return JSON.parse(JSON.stringify(record));
}

// Even a browser with blocked storage can use the whole lesson and export.
// Once storage fails, keep later events in order in this tab only.
export function openNotebook(getStore) {
  let current = {rows:[], unreadable:[], temporary:false};
  function snapshot() {
    if (!current.temporary) {
      try {
        current = {...read(getStore()), temporary:false};
      } catch {
        current.temporary = true;
      }
    }
    return current;
  }
  function save(entry) {
    const book = snapshot();
    const record = makeRecord(entry,book.rows);
    const key = prefix + record.id;
    const bytes = JSON.stringify(record);
    if (!book.temporary) {
      try {
        const store = getStore();
        if (store.getItem(key) !== null) throw new Error("Existing entry.");
        store.setItem(key,bytes);
        if (store.getItem(key) !== bytes) throw new Error("Unverified entry.");
      } catch {
        book.temporary = true;
      }
    }
    book.rows.push(record);
    return record;
  }
  return {snapshot,save};
}

export function describe(record) {
  if (record.type !== "attempt") return record.label;
  const help = [];
  if (record.assistance.hints.length) help.push("used hints");
  if (record.assistance.sawAnswer) help.push("after feedback");
  if (record.assistance.resources?.length) help.push("used resources");
  if (record.assistance.outsideHelp) help.push("outside help");
  return ["Try " + record.attempt, record.right?"Correct":"Review", ...help].join(" · ");
}
