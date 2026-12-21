export const el = (id) => document.getElementById(id);
export const text = (id, value) => {
  const node = el(id);
  if (node && node.textContent !== String(value)) node.textContent = value;
};
export const pad = (n) => String(n).padStart(2, '0');
export function safe(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
export function escapeMessage(message) {
  el('notice').hidden = !message;
  text('notice-body', message);
}
export function download(name, content, type = 'application/json') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 15000);
}
export const glyph = (name) =>
  '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><use href="#i-' +
  name +
  '"/></svg>';
export function num(x) {
  return Number(x).toLocaleString('en-US', { maximumFractionDigits: 6 });
}
