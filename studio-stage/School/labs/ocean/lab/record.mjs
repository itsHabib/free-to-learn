// Keep first answers even on a retry or when two tabs have different attempts.
const prefix = 'ftl.ocean.1.';
export const revision = 'ocean-lab/1.0';
export function recall(storage) {
  return Object.keys(storage)
    .filter((key) => key.startsWith(prefix))
    .map((key) => {
      const entry = JSON.parse(storage.getItem(key));
      if (!entry || !Number.isInteger(entry.unit) || !entry.at) throw Error('Unreadable entry');
      return entry;
    })
    .sort((a, b) => a.at.localeCompare(b.at));
}

export function preserve(storage, event) {
  const key = prefix + crypto.randomUUID();
  const record = { ...event, revision, at: new Date().toISOString() };
  const value = JSON.stringify(record);
  storage.setItem(key, value);
  if (storage.getItem(key) !== value) throw Error('Your browser could not confirm the save.');
  return record;
}

export function download(name, data, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function esc(v) {
  return String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
