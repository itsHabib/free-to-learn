// Render the course's eight checked lesson sheets into one offline reading view.
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const safe = (t) =>
  t.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
function inline(text) {
  return safe(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(\.\.\/index\.html\)/g, '<a href="index.html">$1</a>');
}
function render(text) {
  return text
    .trim()
    .split(/\n\s*\n/)
    .map((block) => {
      const image = /^!\[([^\]]+)\]\(figures\/(\d+\.svg)\)$/.exec(block);
      if (image) return '<img src="lessons/figures/' + image[2] + '" alt="' + safe(image[1]) + '">';
      if (block.startsWith('```'))
        return '<pre><code>' + safe(block.split('\n').slice(1, -1).join('\n')) + '</code></pre>';
      if (block.startsWith('# ')) return '<h2>' + inline(block.slice(2)) + '</h2>';
      if (block.startsWith('## ')) return '<h3>' + inline(block.slice(3)) + '</h3>';
      return '<p>' + inline(block) + '</p>';
    })
    .join('\n');
}
const sections = Array.from({ length: 8 }, (_, i) => {
  const id = String(i + 1).padStart(2, '0'),
    raw = readFileSync(new URL('lessons/' + id + '.md', root), 'utf8');
  return (
    '<section id="lesson-' +
    (i + 1) +
    '"><span class="eyebrow">Lesson ' +
    id +
    ' / 08</span>' +
    render(raw) +
    '<a href="index.html#lesson-' +
    (i + 1) +
    '">Open this experiment →</a></section>'
  );
});
const html =
  '<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Register Allocator &amp; Spill Lab · Lesson notes</title><link rel="stylesheet" href="styles.css"><main class="reading"><a href="index.html">← Back to the lab</a><h1>Illustrated lesson notes</h1>' +
  sections.join('\n') +
  '</main></html>\n';
const output = new URL('lesson-notes.html', root);
if (process.argv.includes('--check')) {
  if (readFileSync(output, 'utf8') !== html) throw Error('Rebuild lesson-notes.html');
} else writeFileSync(output, html);
