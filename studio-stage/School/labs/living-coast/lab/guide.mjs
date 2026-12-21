import { el, pad, safe, glyph } from './dom.mjs';
import { chapters } from '../practice.mjs';

// The same Markdown is readable in the project and inside the lab. Only
// chapter headings, inline code, emphasis, local figures and code fences
// appear here. Escape the source before adding any of those elements.
export function sections(source) {
  const inline = (s) =>
    safe(s)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');
  return source
    .trim()
    .split(/\n\n+/)
    .map((block) => {
      if (block.startsWith('# ')) return '';
      if (block.startsWith('## ')) return '<h2>' + inline(block.slice(3)) + '</h2>';
      if (block.startsWith('```'))
        return (
          '<pre tabindex="0"><code>' + safe(block.split('\n').slice(1, -1).join('\n')) + '</code></pre>'
        );
      const image = block.match(/^!\[([^\]]+)\]\(figures\/([a-z0-9-]+\.svg)\)$/);
      if (image)
        return (
          '<figure><div class="diagram" tabindex="0" role="region" aria-label="Lesson diagram">' +
          '<img src="./lessons/figures/' +
          image[2] +
          '" alt="' +
          safe(image[1]) +
          '"></div>' +
          '<button class="outline" data-zoom aria-expanded="false">Enlarge diagram</button></figure>'
        );
      return '<p>' + inline(block.replaceAll('\n', ' ')) + '</p>';
    })
    .join('');
}

export function projectPanel(unit) {
  const fn = chapters[unit - 1].fn;
  return (
    '<p>Write the six rules behind the inspector. The supplied rider trace is ready to play. The starter includes a deliberate mistake in each rule.</p>' +
    '<h3>1. Keep the two files together</h3>' +
    '<p>Use the <code>project</code> folder in this course, or save both files below in an empty folder. Use Node.js 22 or later. No packages are needed.</p>' +
    '<div class="links"><a href="./project/rules.mjs" download>rules.mjs</a><a href="./project/check.mjs" download>check.mjs</a><a href="./project/race.json" download>Starter race</a></div>' +
    '<h3>2. Repair <code>' +
    fn +
    '</code></h3>' +
    '<p>Open <code>rules.mjs</code> in a text editor. Change this function and save. In a terminal open that same folder, then run the following command.</p>' +
    '<pre tabindex="0">node check.mjs ' +
    unit +
    '</pre>' +
    '<p>Use <code>--assisted</code> after the number if you used the guide, an answer or an assistant. Each run keeps your source, test inputs and results in the local <code>.attempts</code> folder. Keep it private.</p>' +
    '<h3>3. Test your repair</h3>' +
    '<p>On a miss, compare the input and the returned value with the rule in the named section. Fix the cause and run again. Run <code>node check.mjs</code> to test all six.</p>' +
    '<h3>4. Test this fish</h3>' +
    '<p>Save a test case from the selected fish at this step. Put it beside the two scripts. The file uses your measured grid times if the lab still has the results. Changing the race or its settings clears the results. Without them, the file uses sample gaps.</p>' +
    '<button class="outline cta" id="capture-step">' +
    glyph('download') +
    'Capture this step</button>' +
    '<pre tabindex="0">node check.mjs ' +
    unit +
    ' coast-step.json</pre>' +
    '<p>Use <strong>Import race</strong> to bring the supplied race into this lab. The live model remains the reference while you work on your local rules.</p>' +
    '<button class="outline cta" data-open="guide">' +
    glyph('guide') +
    'Open the field guide</button>'
  );
}

// Translate the stored case keys for readers without changing any saved help or exports.
const hintSource = /^Hint on ([pat][1-6]b?) · /;
function caseName(key) {
  if (key.startsWith('p')) return 'the prediction';
  if (key.startsWith('a')) return key.endsWith('b') ? 'the practice repair' : 'the practice case';
  return key.endsWith('b') ? 'the repair for the new case' : 'the new case';
}
function helpNote(note) {
  return safe(String(note).replace(hintSource, (_, key) => 'Hint on ' + caseName(key) + ' · '));
}
export function helpSummary(entry) {
  const sources = entry.help.map((note) => {
    const key = String(note).match(hintSource)?.[1];
    if (String(note).startsWith('Hint on input ')) return note.split(' · ')[0];
    if (!key) return note;
    return key === entry.key ? 'Hint on this question' : 'Earlier hint on ' + caseName(key);
  });
  return [...new Set(sources)].join(' · ');
}

export function logPanel(book) {
  const items = book.entries
    .slice()
    .reverse()
    .map((item) => {
      const title = 'Lesson ' + pad(item.unit) + ' · ' + safe(new Date(item.at).toLocaleString());
      if (item.type === 'help')
        return '<article><h3>' + title + '</h3><p>Help · ' + helpNote(item.note) + '</p></article>';
      const assistance = item.help?.length
        ? 'Help in this lesson · ' + item.help.map(helpNote).join(' / ')
        : 'No prior help recorded in this lab.';
      return (
        '<article><h3>' +
        title +
        '</h3><p>' +
        safe(item.prompt) +
        '</p>' +
        '<p>' +
        safe(item.kind) +
        ' · Attempt ' +
        safe(item.try) +
        ' · ' +
        safe(item.answer) +
        '</p>' +
        '<p>Expected answer · ' +
        safe(item.expected) +
        '. ' +
        safe(item.explanation) +
        '</p><p class="note">' +
        assistance +
        '</p></article>'
      );
    });
  return (
    '<p>The first answer stays here with every revision. This browser keeps the log on this device. Race files do not include it.</p>' +
    '<button class="outline cta" id="save-log">' +
    glyph('download') +
    'Download log</button>' +
    (items.join('') || '<p>Make a prediction to start a record.</p>')
  );
}

export function openDrawer(title, body) {
  const dialog = el('drawer');
  el('drawer-title').textContent = title;
  el('drawer-body').innerHTML = body;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  el('close').focus();
}
