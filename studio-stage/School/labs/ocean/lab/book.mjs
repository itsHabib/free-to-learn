import { renderCode } from './code-example.mjs';
import { esc } from './record.mjs';

function inline(line) {
  return esc(line)
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+?)\]\(\.\.\/([a-zA-Z0-9/._#-]+)\)/g, (_, label, link) =>
      link.includes('..') ? label : '<a href="' + link + '">' + label + '</a>'
    );
}

// Read the course's authored paragraphs, diagrams and code listings. No HTML
// from the source is interpreted. Code is presented by Ivy's shared reader.
export function renderLesson(markdown) {
  const lines = markdown.split(/\r?\n/);
  let out = '',
    buffer = [];
  function flush() {
    if (buffer.length) out += '<p>' + inline(buffer.join(' ')) + '</p>';
    buffer = [];
  }
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    if (!line.trim() || /^<!-- /.test(line)) {
      flush();
      continue;
    }
    if (line.startsWith('```')) {
      flush();
      const block = [];
      const info = line.slice(3);
      while (++index < lines.length && lines[index] !== '```') block.push(lines[index]);
      if (index === lines.length) throw Error('Cut-off code listing');
      out += renderCode(block.join('\n'), info);
    } else if (/^##? /.test(line)) {
      flush();
      out += '<h3>' + inline(line.replace(/^##? /, '')) + '</h3>';
    } else {
      const image = /^!\[([^\]]*)\]\((figures\/[\w-]+\.svg)\)$/.exec(line);
      if (image) {
        flush();
        out +=
          '<figure class="plate"><details><summary><span>Enlarge diagram</span>' +
          '<span>Fit diagram to page</span></summary>Scroll sideways or focus the drawing and use the arrow keys.</details>' +
          '<div role="region" aria-label="Lesson diagram" tabindex="0"><img src="lessons/' +
          image[2] + '" alt="' + esc(image[1]) + '"></div></figure>';
      } else buffer.push(line);
    }
  }
  flush();
  return out;
}

export async function readChapter(id, node) {
  try {
    const res = await fetch('lessons/' + id + '.md');
    if (!res.ok) throw Error('Missing field guide');
    const html = renderLesson(await res.text());
    node.innerHTML =
      html +
      `<div class="actions"><button class="primary" data-action="read-end">Back to the replay</button><a href="lessons/${id}.md" download>Keep the chapter</a></div>`;
  } catch {
    node.innerHTML = `<p>Could not open the field guide. Use <code>lessons/${id}.md</code> in the project or reopen the local player.</p>`;
  }
}
