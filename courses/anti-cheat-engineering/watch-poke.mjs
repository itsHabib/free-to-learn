// Both studios use the same prediction flow. Each course supplies its own cases.
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function selector(title, choices) {
  const label = element('label', title);
  const select = element('select');
  choices.forEach((choice, index) => select.add(new Option(choice, String(index))));
  label.append(select);
  return { label, select };
}

export function mountStudio(root, cases) {
  const prefix = 'watch-poke:v1:' + root.dataset.studio + ':';
  const lesson = selector('Choose a step', cases.map((item, i) => (i + 1) + ' · ' + item.title));
  const panel = element('div', undefined, 'poke-panel');
  root.append(lesson.label, panel);

  function openRung() {
    const item = cases[Number(lesson.select.value)];
    const title = element('h3', item.title);
    const story = element('p', item.story, 'poke-story');
    const parameter = selector(item.parameter, item.options);
    const figure = element('figure', undefined, 'poke-observations');
    const controls = element('fieldset', undefined, 'poke-predictions');
    const question = element('legend', item.question);
    const status = element('p', undefined, 'poke-feedback');
    status.setAttribute('role', 'status');
    const retry = element('button', 'Predict again');
    retry.type = 'button';
    const log = element('details', undefined, 'poke-log');
    const summary = element('summary');
    const records = element('ol');
    log.append(summary, records);
    const radios = (item.answers ?? item.observe(0).answers).map((answer, i) => {
      const label = element('label');
      const input = element('input');
      input.type = 'radio';
      input.name = root.dataset.studio + '-prediction';
      input.value = String(i);
      const caption = document.createTextNode(answer);
      label.append(input, caption);
      return { label, input, caption };
    });
    const reveal = element('button', 'Reveal result');
    reveal.type = 'button';
    controls.append(question, ...radios.map(entry => entry.label), reveal);
    panel.replaceChildren(title, story, parameter.label, figure, controls, status, retry, log);
    const key = prefix + item.id + ':';
    let previousCount = 0;
    function refreshHistory() {
      try {
        const entries = Object.keys(localStorage).filter(k => k.startsWith(key))
          .map(k => JSON.parse(localStorage.getItem(k))).sort((a, b) => a.time - b.time);
        records.replaceChildren(...entries.map(rec => element('li',
          rec.setting + ' · ' + rec.question + ' You chose ' + rec.answer + '. Result: ' + rec.result + '.')));
        previousCount = entries.length;
        summary.textContent = 'Saved predictions (' + entries.length + ')';
        log.hidden = entries.length === 0;
      } catch {
        log.hidden = true;
      }
    }
    function preview() {
      const scene = item.observe(Number(parameter.select.value));
      const rows = scene.rows.map(([label, cells]) => {
        const group = element('div', undefined, 'poke-row');
        const strip = element('div', undefined, 'poke-strip');
        for (const cell of cells) strip.append(element('span', String(cell)));
        group.append(element('strong', label), strip);
        return group;
      });
      figure.replaceChildren(...rows);
      const answers = scene.answers ?? item.answers;
      radios.forEach(({input, caption}, i) => {
        caption.textContent = answers[i];
        input.checked = false;
        input.disabled = false;
      });
      reveal.disabled = true;
      status.textContent = '';
      retry.hidden = true;
    }
    controls.addEventListener('change', () => { reveal.disabled = false; });
    reveal.addEventListener('click', () => {
      const choice = radios.findIndex(({input}) => input.checked);
      if (choice < 0 || reveal.disabled) return;
      const index = Number(parameter.select.value);
      const result = item.observe(index);
      const answers = result.answers ?? item.answers;
      const record = {
        time: Date.now(), version: item.version ?? 1, story: item.story, setting: item.options[index],
        observations: result.rows, question: item.question, options: answers,
        answer: answers[choice], result: answers[result.answer], reason: result.reason, priorStudioReveals: previousCount
      };
      try {
        localStorage.setItem(key + Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'), JSON.stringify(record));
      } catch {
        status.textContent = 'This browser could not save your prediction. Enable local storage and try again.';
        return;
      }
      const verdict = choice === result.answer ? 'You predicted it.' : 'Compare the two rows.';
      const ending = /[.!?]$/.test(record.result) ? ' ' : '. ';
      status.textContent = verdict + ' ' + record.result + ending + result.reason;
      radios.forEach(({input}) => { input.disabled = true; });
      reveal.disabled = true;
      retry.hidden = false;
      refreshHistory();
    });
    retry.addEventListener('click', () => { preview(); radios[0].input.focus(); });
    parameter.select.addEventListener('change', preview);
    preview();
    refreshHistory();
  }
  lesson.select.addEventListener('change', openRung);
  openRung();
}
