// Sync the nine lesson Markdown files into the standalone browser reader.
//
//   node tools/build-reader.mjs           update index.html
//   node tools/build-reader.mjs --check   fail when index.html is stale
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readerPath = join(root, 'index.html');
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#x27;');

function inline(source) {
  const tokens = [];
  const hold = html => `\u0000${tokens.push(html) - 1}\u0000`;
  let text = source;
  text = text.replace(/`([^`]+)`/g, (_all, code) => hold(`<code>${escape(code)}</code>`));
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_all, label, href) => {
    const lesson = href.match(/^(\d{2})\.md(?:#.*)?$/);
    const target = lesson ? `#unit-${lesson[1]}` : href.replace(/^\.\.\//, '');
    return hold(`<a href="${escape(target)}">${escape(label)}</a>`);
  });
  text = escape(text);
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return text.replace(/\u0000(\d+)\u0000/g, (_all, index) => tokens[Number(index)]);
}

function table(lines) {
  const cells = line => line.trim().replace(/^\||\|$/g, '').split('|').map(cell => cell.trim());
  const head = cells(lines[0]);
  const rows = lines.slice(2).map(cells);
  return `<table><thead><tr>${head.map(cell => `<th>${inline(cell)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${inline(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function markdown(source) {
  const lines = source.replace(/\r/g, '').split('\n');
  const out = [];
  let paragraph = [];
  const flush = () => {
    if (!paragraph.length) return;
    out.push(`<p>${inline(paragraph.join(' '))}</p>`);
    paragraph = [];
  };
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (!line.trim()) { flush(); i++; continue; }
    if (line.startsWith('<!--')) {
      flush();
      while (i < lines.length && !lines[i].includes('-->')) i++;
      i++;
      continue;
    }
    if (line.startsWith('```')) {
      flush();
      const code = [];
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) code.push(lines[i]);
      out.push(`<pre><code>${escape(code.join('\n'))}</code></pre>`);
      i++;
      continue;
    }
    if (/^##\s+/.test(line)) { flush(); out.push(`<h2>${inline(line.replace(/^##\s+/, ''))}</h2>`); i++; continue; }
    const image = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (image) {
      flush();
      const source = image[2].startsWith('figures/') ? `lessons/${image[2]}` : image[2];
      out.push(`<figure><img src="${escape(source)}" alt="${escape(image[1])}" loading="lazy"></figure>`);
      i++;
      continue;
    }
    if (line.trim().startsWith('|') && lines[i + 1]?.trim().match(/^\|?\s*:?-+/)) {
      flush();
      const rows = [line, lines[i + 1]];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(lines[i++]);
      out.push(table(rows));
      continue;
    }
    paragraph.push(line.trim());
    i++;
  }
  flush();
  return out.join('\n');
}

function build(existing) {
  let next = existing;
  const oldStyle = '.lesson figure{margin:1.25rem 0}.lesson figure img{display:block;width:100%;height:auto;border:1px solid var(--line);border-radius:10px;background:#FAF8F4}.lesson table{width:100%;border-collapse:collapse;margin:1rem 0}.lesson th,.lesson td{text-align:left;vertical-align:top;border:1px solid var(--line);padding:.45rem .6rem}.lesson th{background:#edf0e9}';
  const readerStyle = '.lesson figure{margin:1.25rem 0}.lesson figure img{display:block;width:100%;max-width:390px;height:auto;margin:auto;border:1px solid var(--line);border-radius:10px;background:#FAF8F4}.lesson table{width:100%;border-collapse:collapse;margin:1rem 0}.lesson th,.lesson td{text-align:left;vertical-align:top;border:1px solid var(--line);padding:.45rem .6rem}.lesson th{background:#edf0e9}';
  if (next.includes(oldStyle)) next = next.replace(oldStyle, readerStyle);
  else if (!next.includes(readerStyle)) next = next.replace('</style>', `${readerStyle}\n</style>`);
  for (let unit = 1; unit <= 9; unit++) {
    const id = String(unit).padStart(2, '0');
    const source = readFileSync(join(root, 'lessons', `${id}.md`), 'utf8');
    const [titleLine, ...body] = source.split('\n');
    const title = titleLine.replace(/^#\s+/, '');
    const section = `<section id="unit-${id}" class="lesson"><h1>${inline(title)}</h1>\n${markdown(body.join('\n'))}\n<div class="questions" data-unit="${id}"></div></section>`;
    const sectionPattern = new RegExp(`<section id="unit-${id}" class="lesson">[\\s\\S]*?<div class="questions" data-unit="${id}"></div></section>`);
    if (!sectionPattern.test(next)) throw Error(`reader has no unit ${id} section`);
    next = next.replace(sectionPattern, section);
    const navPattern = new RegExp(`(<a href="#unit-${id}">)[^<]*(</a>)`);
    next = next.replace(navPattern, `$1${escape(title)}$2`);
  }
  return next;
}

const mode = process.argv[2];
if (mode !== undefined && mode !== '--check') {
  console.error('usage: node tools/build-reader.mjs [--check]');
  process.exit(2);
}
const current = readFileSync(readerPath, 'utf8');
const expected = build(current);
if (mode === '--check') {
  if (expected !== current) {
    console.error('stale: index.html (run node tools/build-reader.mjs)');
    process.exit(1);
  }
  console.log('index.html matches all nine lesson Markdown files');
} else {
  writeFileSync(readerPath, expected);
  console.log('updated index.html from lessons/01.md through lessons/09.md');
}
