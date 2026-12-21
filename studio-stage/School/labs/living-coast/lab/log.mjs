// Append one key per event. Concurrent tabs cannot replace the first answer
// by saving a stale copy of the entire notebook.
const prefix = 'ftl.living-coast.1.';
const failed =
  'The browser could not save this attempt. No result was recorded. Keep this tab open, export the log and enable site storage before retrying.';

export function notebook(storage) {
  const entries = [];
  let warning = '';
  try {
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (!key?.startsWith(prefix)) continue;
      try {
        const entry = JSON.parse(storage.getItem(key));
        if (entry?.version !== 1 || typeof entry.at !== 'string' || !Number.isInteger(entry.unit))
          throw new Error();
        entries.push(entry);
      } catch {
        warning = 'One saved entry is unreadable. Other attempts remain available.';
      }
    }
  } catch {
    warning = failed;
  }
  entries.sort((a, b) => a.at.localeCompare(b.at));

  function append(values) {
    const entry = { ...values, at: new Date().toISOString(), version: 1 };
    const data = JSON.stringify(entry);
    try {
      const id = prefix + Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
      storage.setItem(id, data);
      if (storage.getItem(id) !== data) throw new Error();
    } catch {
      throw new Error(failed);
    }
    const stored = JSON.parse(data);
    entries.push(stored);
    return stored;
  }
  const events = (unit) => entries.filter((e) => e.unit === unit);
  const answers = (unit, kind) => events(unit).filter((e) => e.type === 'answer' && e.kind === kind);
  const assistance = (unit) =>
    events(unit)
      .filter((e) => e.type === 'help')
      .map((e) => e.note);
  const exportText = () => JSON.stringify({ format: 'ftl-coast-log-v1', entries }, null, 2);
  return { entries, events, answers, assistance, append, warning, exportText };
}
