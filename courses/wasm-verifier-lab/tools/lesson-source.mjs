// Project the learner-facing cases into Ivy's source format for review.
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { lessons } from '../lessons.js';

export const goals = [
  'Decide where the plug-in stops and how much memory it changes.',
  '', '', '', '',
  'Choose a slot that can safely accept the value read from memory.',
  'Trace both paths to decide whether the program can run.',
  '',
];

const notation = /\b(?:(?:i32|i64|f32|f64)\.(?:add|const|store|load)|i32|i64|f32|f64|br(?: [012])?|call_indirect|echo32|echo64|[a-z-]+\.m?js|fits32|requireSlot)\b/g;
const inline = text => text.replace(notation, token => '`' + token + '`');

function options(rows) {
  return rows.map((row, i) => `${i + 1}. ${inline(row.text)}`).join('\n');
}

function responses(rows) {
  return rows.map((row, i) => `### Choice ${i + 1}\n\n${inline(row.feedback)}`).join('\n\n');
}

function listing(program) {
  const lines = program.code.map(({ op, ...fields }) => {
    const operands = Object.entries(fields).map(([name, value]) => {
      if (name === 'value' || name === 'depth') return String(value);
      if (Array.isArray(value)) return '(' + name + ' ' + value.join(' ') + ')';
      return name + '=' + value;
    });
    return [op, ...operands].join(' ');
  });
  return '```text\n' + lines.join('\n') + '\n```';
}

function source(lesson, index) {
  const picture = `![${lesson.figure.title}](../figures/lesson-${index + 1}.svg)`;
  return [
    `# ${lesson.title}`,
    inline(lesson.intro), goals[index],
    picture,
    '```text\n' + lesson.figure.lines.join('\n') + '\n```',
    `## ${lesson.question}`,
    options(lesson.choices),
    '## Check your prediction', responses(lesson.choices),
    '## Step through the original instructions', listing(lesson.program), inline(lesson.rule),
    '## Repair the program', inline(lesson.repairPrompt), options(lesson.repairs),
    '## Run your repair', ...lesson.repairs.flatMap((row, i) => [
      `### Choice ${i + 1}`, listing(row.program), inline(row.feedback),
    ]),
    '## Build the rule', inline(lesson.build.task),
    '```js\n' + lesson.build.code + '\n```', inline(lesson.build.explain),
  ].filter(Boolean).join('\n\n') + '\n';
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const folder = new URL('../lessons/', import.meta.url);
  mkdirSync(folder, { recursive: true });
  lessons.forEach((lesson, index) => {
    const name = String(index + 1).padStart(2, '0') + '.md';
    writeFileSync(new URL(name, folder), source(lesson, index));
  });
}
