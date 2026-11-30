// Run with --check to verify that the offline reader matches its Markdown sources.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'reader');
const lessonPaths = ['01', '02', '03', '04'].map(id => `lessons/${id}.md`);
const pages = new Map(lessonPaths.map(path => [path, path.replace('lessons/', '').replace('.md', '.html')]));
pages.set('hints/nonce.md', 'nonce-hint.html');

const escape = value => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

function target(markdown, url) {
  const path = resolve(dirname(join(root, markdown)), url);
  const coursePath = relative(root, path);
  if (coursePath.startsWith('../') || !existsSync(path)) {
    throw Error(`${markdown}: invalid local link ${url}`);
  }
  return pages.get(coursePath) ?? relative(output, path);
}

function inline(markdown, source) {
  const token = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^\s)]+\))/g;
  return source.split(token).map(part => {
    if (part.startsWith('`') && part.endsWith('`')) return `<code>${escape(part.slice(1, -1))}</code>`;
    if (part.startsWith('**') && part.endsWith('**')) return `<strong>${escape(part.slice(2, -2))}</strong>`;
    const link = part.match(/^\[([^\]]+)\]\(([^\s)]+)\)$/);
    if (link) return `<a href="${escape(target(markdown, link[2]))}">${escape(link[1])}</a>`;
    return escape(part);
  }).join('');
}

function block(markdown, segment) {
  const body = segment.trim();
  const heading = body.match(/^(#{1,2}) ([^\n]+)$/);
  if (heading) {
    const level = heading[1].length;
    return `<h${level}>${inline(markdown, heading[2])}</h${level}>`;
  }
  const picture = body.match(/^!\[([^\]]+)\]\(([^\s)]+)\)$/);
  if (picture) {
    return `<figure><img src="${escape(target(markdown, picture[2]))}" alt="${escape(picture[1])}"></figure>`;
  }
  if (/^(?:#{1,6} |[-*] |>|\d+\. |!\[|\||<)/m.test(body)) {
    throw Error(`${markdown}: unsupported block beginning ${body.split('\n')[0]}`);
  }
  return `<p>${inline(markdown, body.replace(/\n/g, ' '))}</p>`;
}

function render(markdown, source) {
  const parts = source.trim().split(/^```(\w*)\n([\s\S]*?)^```[ \t]*$/gm);
  const html = [];
  for (let index = 0; index < parts.length; index += 3) {
    html.push(...parts[index].trim().split(/\n{2,}/).filter(Boolean).map(segment => block(markdown, segment)));
    if (index + 1 >= parts.length) continue;
    const code = parts[index + 2].replace(/\n$/, '');
    html.push(`<div class="listing"><pre tabindex="0"><code>${escape(code)}</code></pre><button type="button" hidden>${parts[index + 1] === 'sh' ? 'Copy command' : 'Copy code'}</button></div>`);
  }
  return html.join('\n');
}

function progress(markdown) {
  const index = lessonPaths.indexOf(markdown);
  const next = pages.get(lessonPaths[index + 1]);
  const previous = pages.get(lessonPaths[index - 1]);
  if (index < 0) return '<a href="01.html">Back to lesson 1</a>';
  return [
    previous && `<a href="${previous}" rel="prev">Previous lesson</a>`,
    next && `<a href="${next}" rel="next">Next lesson</a>`,
  ].filter(Boolean).join('\n');
}

function document(markdown) {
  const source = readFileSync(join(root, markdown), 'utf8').replace(/\r\n/g, '\n');
  const title = source.match(/^# (.+)$/m)?.[1];
  if (!title) throw Error(`${markdown}: missing title`);
  const links = lessonPaths.map((path, index) => {
    const current = path === markdown ? ' aria-current="page"' : '';
    return `<a href="${pages.get(path)}"${current}>${index + 1}</a>`;
  });
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)} | Crypto Boundary Lab</title>
  <link rel="stylesheet" href="reader.css">
  <script src="copy.js" defer></script>
</head>
<body>
  <!-- Generated from ${markdown} by tools/reader.mjs. -->
  <header class="frame">
    <nav aria-label="Lessons" class="lessons"><span>Crypto Boundary Lab</span>${links.join('')}</nav>
    <a href="../index.html">Byte bench</a>
  </header>
  <main class="frame">
    <article>
${render(markdown, source)}
    </article>
    <nav class="progress" aria-label="Continue reading">
${progress(markdown)}
    </nav>
  </main>
  <div class="spoken" role="status"></div>
</body>
</html>
`;
}

const check = process.argv[2] === '--check';
if (process.argv.length > (check ? 3 : 2)) throw Error('usage: node tools/reader.mjs [--check]');
for (const [markdown, page] of pages) {
  const html = document(markdown);
  const path = join(output, page);
  if (!check) writeFileSync(path, html);
  else if (!existsSync(path) || readFileSync(path, 'utf8') !== html) {
    console.error(`Missing or stale reader page: ${page}`);
    process.exitCode = 1;
  }
}
if (!process.exitCode) console.log(`${check ? 'Verified' : 'Rendered'} ${pages.size} offline reader pages`);
