// Generated practice reader. Rebuild from the authoring spec.
(() => {
'use strict';
function readerCodec() {
  const encoder = new TextEncoder();
  const sha = async parts => new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(JSON.stringify(parts))));
  const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  const choiceHash = async (salt, id, option) => hex(await sha(['choice', salt, id, option]));

  async function transform(bytes, salt, id, option) {
    const seed = hex(await sha(['feedback', salt, id, option]));
    const blocks = Array.from({ length: Math.ceil(bytes.length / 32) }, (_, i) => sha([seed, i]));
    const stream = await Promise.all(blocks);
    return bytes.map((b, i) => b ^ stream[Math.floor(i / 32)][i % 32]);
  }

  async function open(item, option) {
    const { id, salt, commitment, boxes } = item;
    if (!Number.isInteger(option) || option < 0 || option >= boxes.length) throw Error('Select an option first.');
    const encoded = Uint8Array.from(atob(boxes[option]), c => c.charCodeAt(0));
    const bytes = await transform(encoded, salt, id, option);
    const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    const matches = commitment === await choiceHash(salt, id, option);
    if (!Number.isInteger(data.pick) || data.pick < 0 || data.pick >= boxes.length
      || typeof data.reason !== 'string' || typeof data.rule !== 'string'
      || matches !== (data.pick === option)) throw Error('The feedback does not match this question.');
    return { ...data, matches };
  }
  return { choiceHash, transform, open };
}

function historyFor(course, storage, multilingual = false) {
  const prefix = 'ftl.practice.v1.' + (multilingual ? 'editions.' : '') + course + '.';

  function append(event) {
    const store = storage();
    const id = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
    const key = prefix + id;
    const row = { ...event, id, at: new Date().toISOString() };
    const json = JSON.stringify(row);
    if (store.getItem(key) !== null) throw Error('An attempt id was already in use. Try again.');
    store.setItem(key, json);
    if (store.getItem(key) !== json) throw Error('The browser could not verify the save.');
    return row;
  }

  function read() {
    const store = storage(), entries = [], unreadable = [];
    for (let i = 0; i < store.length; ++i) {
      const key = store.key(i);
      if (!key?.startsWith(prefix)) continue;
      const text = store.getItem(key);
      try {
        const row = JSON.parse(text);
        if (prefix + row.id !== key || !['response', 'result'].includes(row.type)
          || typeof row.at !== 'string') throw Error('Unexpected practice record');
        entries.push(row);
      } catch (error) {
        unreadable.push({ key, text, error: error.message });
      }
    }
    entries.sort((a, b) => a.at.localeCompare(b.at) || a.order - b.order);
    return { course, entries, unreadable };
  }

  function begin(snapshot) {
    const saved = read();
    if (saved.unreadable.length) {
      throw Object.assign(Error('An earlier record is unreadable. Export your history to keep the original data.'), { code: 'UNREADABLE' });
    }
    // Another tab may have saved an answer since this page was opened.
    const attempts = saved.entries.filter(r => r.type === 'response' && r.chapter === snapshot.chapter
      && r.item === snapshot.item && r.version === snapshot.version);
    const graded = new Set(saved.entries.filter(r => r.type === 'result' && typeof r.matches === 'boolean')
      .map(r => r.response));
    const afterFeedback = attempts.some(a => graded.has(a.id));
    const response = append({ ...snapshot, afterFeedback, type: 'response', order: saved.entries.length });
    return { response, attempts: [...attempts, response] };
  }

  function finish(response, result) {
    return append({ ...result, type: 'result', response: response.id, order: response.order + 1 });
  }

  return { begin, finish, read };
}

function runner(ui) {
  let runSeq = 0;
  let cancel;
  function run(source) {
    const lines = source.split(/\r\n?|\n|\u2028|\u2029/u);
    if (lines.length > 6 || lines.some(line => !line.trim() || line.length > 72)) {
      throw Error(ui?.lineLimit ?? 'Keep one to six lines, each with 1–72 characters.');
    }
    cancel?.();
    const seq = ++runSeq;
    return new Promise((resolve, reject) => {
      const blob = new Blob(['"use strict";\nself.postMessage(null);\nself.postMessage((() => {\n', source, '\n})());'],
        { type: 'text/javascript' });
      const url = URL.createObjectURL(blob);
      let worker, timer, closed = false;
      function settle(error, output) {
        if (closed || seq !== runSeq) return;
        closed = true;
        cancel = null;
        clearTimeout(timer);
        worker?.terminate();
        URL.revokeObjectURL(url);
        if (error) reject(error);
        else resolve(output);
      }
      cancel = () => settle(Error('A newer run replaced this one.'));
      try {
        worker = new Worker(url);
        // Cold worker startup on a phone can take longer than the program.
        // Only the initial message may arm the execution timer.
        let started = false;
        timer = setTimeout(() => settle(Error(ui?.startup ?? 'The worker could not start. Try again.')), 2000);
        worker.onmessage = ({ data }) => {
          if (!started && data === null) {
            started = true;
            clearTimeout(timer);
            timer = setTimeout(() => settle(Error(ui?.timeout ?? 'The run reached 250 ms. Check the loop or try again.')), 250);
            return;
          }
          const valid = Number.isSafeInteger(data) || typeof data === 'boolean'
            || (typeof data === 'string' && data.length > 0 && data.length <= 64);
          if (valid) settle(null, data);
          else settle(Error(ui?.badValue ?? 'Return a short string, a whole number or true or false.'));
        };
        worker.onerror = event => {
          event.preventDefault();
          settle(Error(ui?.codeError ?? (event.message || 'The worker could not run the code.')));
        };
        worker.onmessageerror = () => settle(Error(ui?.badValue ?? 'The worker returned an unreadable result.'));
      } catch (error) {
        settle(error);
      }
    });
  }
  return { run };
}

function stateDrawing(kind, title, cells, before, after, edition) {
  const ui = edition?.ui;
  const rtl = edition?.dir === 'rtl';
  const width = 320, height = 50 * cells.length + 110;
  const paper = '#FAF8F4', ink = '#173135', teal = '#096256', rust = '#933c22';
  const lines = [], tones = {
    focus: ['#f9e5c2', '#714009'], warning: ['#fae2d7', rust],
    neutral: ['#f0eee9', ink], good: ['#d9eee7', teal],
  };
  function line(d, stroke = ink) {
    lines.push(['path', { d, stroke, fill: 'none', 'stroke-width': 2 }]);
  }
  function text(x, y, value, color, size = 16, anchor = 'start', weight = 500, label = false, direction = 'ltr') {
    // Anchor in physical SVG coordinates. Native SVG viewers disagree on
    // whether direction="rtl" reverses start/end. Arabic runs shape naturally.
    lines.push(['text', {
      x, y, fill: color, 'text-anchor': anchor, 'font-weight': weight,
      'font-size': size, 'font-family': label && ui ? 'system-ui, sans-serif' : 'ui-monospace, Menlo, monospace',
      ...(ui && { direction, 'unicode-bidi': 'isolate' }),
    }, String(value)]);
  }
  lines.push(['rect', { width, height, fill: paper }]);
  text(rtl ? 312 : 8, 23, ui?.inside ?? 'Inside the repair', teal, 16, rtl ? 'end' : 'start', 700, true);
  if (kind === 'timeline') line('M15 60 V' + (60 + 50 * (cells.length - 1)), '#64837e');
  if (kind === 'range') line('M24 38 H10 V' + (50 * cells.length + 31) + ' H24', '#64837e');
  for (const [i, cell] of cells.entries()) {
    const [wash, accent] = tones[cell.tone];
    const y = 60 + i * 50;
    const x = kind === 'stack' ? 5 + i * 4 : 30;
    if (kind === 'timeline') lines.push(['circle', { cx: 15, cy: y, r: 6, fill: paper, stroke: accent, 'stroke-width': 3 }]);
    if (kind === 'range') line('M10 ' + y + ' h14', accent);
    if (kind === 'cells') lines.push(['rect', { x: 6, y: y - 8, width: 16, height: 16, fill: wash, stroke: accent, 'stroke-width': 2 }]);
    lines.push(['rect', { x, y: y - 21, width: 316 - x, height: 42, rx: 4, fill: wash }]);
    text(x + 8, y + 5, cell.label, ink, 16, 'start', 500, true);
    const value = cell.display ?? cell.value;
    // A pair such as “255 ثم 0” needs an RTL sentence around LTR numbers.
    // Centre that phrase so both SVG anchor conventions keep it in the cell.
    const mixed = rtl && /\d/u.test(value) && /[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(value);
    if (mixed) text(260, y + 5, value, accent, 16, 'middle', 700, true, 'rtl');
    else text(306, y + 5, value, accent, 16, 'end', 700, /\p{L}/u.test(value));
  }
  const bottom = height - 60;
  line('M6 ' + bottom + ' H314');
  text(8, bottom + 22, ui?.starter ?? 'Starter', ink, 16, 'start', 500, true);
  text(312, bottom + 22, ui?.fixed ?? 'Repair', ink, 16, 'end', 500, true);
  const size = Math.max(String(before).length, String(after).length) > 11 ? 16 : 20;
  text(8, bottom + 49, before, before === after ? ink : rust, size, 'start', 700);
  text(312, bottom + 49, after, teal, size, 'end', 700);
  const summary = cells.map(c => c.label + ' ' + (c.display ?? c.value)).join('. ');
  const desc = ui ? ui.inside + '. ' + summary + '. ' + ui.returns.replace('{before}', () => before).replace('{after}', () => after)
    : 'Inside the repair. ' + summary + '. The starter returns ' + before + '. The repair returns ' + after + '.';
  return { width, height, title, desc, lines };
}

function atValue(code, value) {
  if (!Number.isSafeInteger(value) || value < 0) throw Error('Expected a non-negative input');
  if (!/^const [a-zA-Z]\w* = \d+;/.test(code)) throw Error('Missing first integer declaration');
  return code.replace(/^const ([a-zA-Z]\w*) = \d+;/, (_, name) => 'const ' + name + ' = ' + value + ';');
}

function format(line, values) {
  return line.replace(/\{(\w+)\}/g, (_, key) => values[key]);
}

function startBook(book, codec, history, makeRunner, drawing, atValue, edition, format) {
  const { ui, dir, locale, fingerprints } = edition;
  const msg = (key, values) => format(ui[key], values);
  // Isolates are for display only. Prompt snapshots and program inputs stay raw.
  const display = text => dir !== 'rtl' ? text : text.replace(/\[[\d, ]+\]|\d+(?:[–−-]\d+)*|[A-Za-z]\w*(?:\.\w+)*/gu, match => '\u2066' + match + '\u2069');
  const picker = edition.languages && document.getElementById('languages');
  const el = id => document.getElementById(id);
  const completed = new Set();
  const list = (node, selector) => Array.from(node.querySelectorAll(selector));
  const status = el('storage-status');
  const plain = text => text.replace(/`([^`]+)`/g, '$1');
  const supported = Boolean(globalThis.crypto?.subtle && globalThis.Worker);
  if (!supported) {
    status.textContent = ui.unsupported;
  }

  function warn(error) {
    if (error.code === 'UNREADABLE' || error.message === ui.unreadable) status.textContent = ui.unreadable;
    else if (error.message === ui.different) status.textContent = ui.different;
    else status.textContent = ui.storage + (locale === 'en' ? ' ' + error.message : '');
  }

  function progress(id, rule) {
    completed.add(id);
    const note = el('runcard-' + id);
    note.textContent = display(plain(rule));
    el('done-' + id).textContent = ui.practised;
    el('course-progress').textContent = msg('progress', { done: completed.size, total: book.chapters.length });
  }

  function draw(node, state) {
    const svgNode = (type, attrs, value) => {
      const part = document.createElementNS('http://www.w3.org/2000/svg', type);
      for (const [key, v] of Object.entries(attrs)) part.setAttribute(key, v);
      if (value !== undefined) part.textContent = value;
      return part;
    };
    node.setAttribute('viewBox', '0 0 ' + state.width + ' ' + state.height);
    node.replaceChildren(svgNode('title', {}, state.title), svgNode('desc', {}, state.desc),
      ...state.lines.map(args => svgNode(...args)));
  }

  function showModel(ch, starter, response, restoring) {
    const { id } = ch;
    const { repair, model } = response;
    const section = el('beat2-' + id);
    const buttons = list(section, '[data-stop-index]');
    const chart = el('svg-b2-' + id);
    const readout = el('inv-' + id);
    const left = makeRunner(), right = makeRunner();
    let selection = 0;
    async function change(i, fromHistory = false) {
      const ticket = ++selection;
      const stop = model.stops[i];
      const beforeCode = atValue(starter, stop.value);
      const afterCode = atValue(repair, stop.value);
      buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      el('before-' + id).textContent = beforeCode;
      el('after-' + id).textContent = afterCode;
      chart.setAttribute('hidden', '');
      readout.textContent = ui.running;
      try {
        // Restoration draws the compiler-checked pair. Only a new action runs
        // programs. Opening a full history must not start a worker per lesson.
        const [before, after] = fromHistory ? [stop.starter_output, stop.expected_output]
          : await Promise.all([left.run(beforeCode), right.run(afterCode)]);
        if (ticket !== selection) return;
        if (before !== stop.starter_output || after !== stop.expected_output) {
          throw Error(ui.mismatch);
        }
        const state = drawing(chart.dataset.kind, model.invariant_label, stop.diagram_state.cells, before, after, edition);
        draw(chart, state);
        chart.removeAttribute('hidden');
        readout.textContent = display(stop.invariant_value + ' ' + msg('returns', { before, after }));
        if (picker) picker.dataset['stop' + id] = String(i);
      } catch (error) {
        if (ticket === selection) readout.textContent = ui.noDiagram + ' ' + error.message;
      }
    }
    buttons.forEach((button, i) => { button.onclick = () => change(i); });
    el('explanation-' + id).textContent = display(plain(model.explanation));
    section.hidden = false;
    el('beat3-' + id).hidden = false;
    const index = model.stops.findIndex(s => atValue(starter, s.value) === starter);
    // A link to another language retains the chosen input for this lesson
    // alone. Its query may survive a later in-page jump to a different lesson.
    const [lesson, stop] = picker && restoring && location.hash === '#lesson-' + id
      ? (new URLSearchParams(location.search).get('stop') ?? '').split('-') : [];
    const selected = lesson === id && stop ? Number(stop) : -1;
    return change(Number.isInteger(selected) && model.stops[selected] ? selected : index, restoring);
  }

  function assistance(id) {
    const choice = el('help-' + id);
    return { locale, assistance: choice.value, helpIndex: choice.selectedIndex };
  }

  function bindEditor(ch, starter, saved) {
    const { id } = ch, editor = el('editor-' + id), output = el('worker-out-' + id);
    const button = el('run-btn-' + id), task = makeRunner();
    const prior = saved.findLast(a => a.item === 'edit' && a.version === ch.version && typeof a.code === 'string');
    editor.value = prior?.code ?? starter;
    if (prior) {
      output.hidden = false;
      output.textContent = ui.lastEdit;
    }
    editor.oninput = () => { output.hidden = true; };
    button.onclick = async () => {
      if (button.disabled || el('beat2-' + id).hidden || !supported) return;
      const code = editor.value;
      let response;
      button.disabled = true;
      editor.readOnly = true;
      output.hidden = false;
      output.textContent = ui.saving;
      try {
        response = history.begin({
          chapter: id, version: ch.version, item: 'edit', code, ...assistance(id), repairAvailable: true,
          prompt: el('prompt-pred-' + id).textContent, original: starter,
        }).response;
        const value = await task.run(code);
        const completed = response;
        response = null;
        history.finish(completed, { output: value });
        output.textContent = display(msg('editResult', { value }));
      } catch (error) {
        if (response) {
          try { history.finish(response, { error: error.message }); }
          catch (saveError) { warn(saveError); }
        } else warn(error);
        output.textContent = ui.noResult + ' ' + (response || locale === 'en' ? error.message : ui.storage);
      } finally {
        button.disabled = false;
        editor.readOnly = false;
      }
    };
  }

  function bindChapter(ch, chapterIndex, saved, outcomes) {
    const { id, version, prediction, questions } = ch;
    const starter = el('starter-' + id).textContent;
    const answered = new Set();
    const original = data => data.model.stops.find(s => atValue(starter, s.value) === starter);
    const restoreChecks = [];
    let note, modelOpen = false;
    const priorHelp = saved.findLast(a => a.chapter === id && a.version === version && typeof a.assistance === 'string');
    if (Number.isInteger(priorHelp?.helpIndex)) el('help-' + id).selectedIndex = priorHelp.helpIndex;
    else if (priorHelp && (priorHelp.locale ?? 'en') === locale) el('help-' + id).value = priorHelp.assistance;
    bindEditor(ch, starter, saved);

    function bind(item, label, isPrediction, itemIndex) {
      const form = el('form-' + label), submit = el('submit-' + label);
      const inputs = list(form, 'input[type="radio"]');
      const options = list(form, '.option').map(n => n.textContent);
      const prompt = el('prompt-' + label).textContent;
      const feedback = el('feedback-' + label), info = el('receipt-' + label);
      let attempts = saved.filter(r => r.type === 'response' && r.chapter === id && r.item === item.id && r.version === version);
      const describe = () => {
        if (!attempts.length) return;
        const first = attempts[0], count = attempts.length;
        // A first response is a quotation. A later translation, including
        // one that fails the restore check, cannot change what was chosen.
        const language = edition.languages?.find(l => l.tag === (first.locale ?? 'en'));
        if (!language || language.tag === locale) {
          info.textContent = display(msg('receipt', { choice: first.choice, count }));
          return;
        }
        const quote = document.createElement('bdi');
        quote.lang = language.tag;
        quote.dir = language.dir;
        quote.textContent = first.choice;
        const [before, after] = msg('receipt', { choice: '{choice}', count }).split('{choice}');
        info.replaceChildren(display(before), quote, display(after));
      };
      const show = async (attempt, data, restoring = false) => {
        const choice = msg('choice', { choice: options[attempt.index] });
        const result = isPrediction ? msg('started', { value: original(data).starter_output })
          : data.matches ? ui.match : msg('best', { choice: options[data.pick] });
        const reason = data.matches ? data.reason : data.reason + ' ' + data.rule;
        const trap = isPrediction && data.trap.choice === attempt.index
          ? msg('trap', { claim: data.trap.claim }) + ' ' : '';
        feedback.textContent = display(choice + ' ' + result + ' ' + plain(trap + reason));
        feedback.hidden = false;
        submit.textContent = isPrediction ? ui.reviseRun : ui.revise;
        describe();
        if (!isPrediction) {
          answered.add(item.id);
          if (data.takeaway) note = data.takeaway;
          if (answered.size === questions.length && note) progress(id, note);
        } else if (!modelOpen) {
          modelOpen = true;
          await Promise.all([showModel(ch, starter, data, restoring), ...restoreChecks.map(resume => resume())]);
        }
      };
      function busy(value) {
        submit.disabled = value;
        for (const radio of inputs) radio.disabled = value;
      }
      form.onsubmit = async event => {
        event.preventDefault();
        if (submit.disabled || !supported || (!isPrediction && !modelOpen)) return;
        const index = inputs.findIndex(input => input.checked);
        if (index < 0) {
          inputs[0].focus();
          return;
        }
        busy(true);
        let attempt;
        try {
          const current = history.begin({
            chapter: id, version, item: item.id, prompt, options, index, choice: options[index],
            ...assistance(id), repairAvailable: modelOpen,
            ...(isPrediction ? { code: starter } : {}),
          });
          attempt = current.response;
          attempts = current.attempts;
          describe();
          const data = await codec.open(item, index);
          const result = { matches: data.matches };
          if (isPrediction) {
            result.output = await makeRunner().run(starter);
            if (result.output !== original(data)?.starter_output) throw Error(ui.mismatch);
          }
          history.finish(attempt, result);
          status.textContent = '';
          await show(attempt, data);
        } catch (error) {
          if (!attempt) warn(error);
          feedback.hidden = false;
          feedback.textContent = (attempt ? ui.noGrade : ui.notSaved)
            + (locale === 'en' || Object.values(ui).includes(error.message) ? ' ' + error.message : '');
        } finally {
          busy(false);
        }
      };

      describe();
      if (!supported) {
        busy(true);
        return;
      }
      const prior = attempts.findLast(a => outcomes.has(a.id));
      if (!prior) return;
      async function restore() {
        const result = outcomes.get(prior.id);
        const data = await codec.open(item, prior.index);
        // Validate the words the learner actually saw, even when this page is
        // in a different language. Never reinterpret a changed option by index.
        const originalLocale = prior.locale ?? 'en';
        if (prior.choice !== prior.options?.[prior.index] || data.matches !== result.matches) throw Error(ui.different);
        if (originalLocale === locale) {
          if (prior.prompt !== prompt || JSON.stringify(prior.options) !== JSON.stringify(options)) throw Error(ui.different);
        } else {
          const expected = fingerprints?.[originalLocale]?.[chapterIndex]?.[itemIndex];
          const bytes = new TextEncoder().encode(JSON.stringify([prior.prompt, prior.options]));
          const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
          if (Array.from(hash, b => b.toString(16).padStart(2, '0')).join('') !== expected) throw Error(ui.different);
        }
        if (isPrediction) {
          const initial = original(data);
          if (prior.code !== starter || !initial || result.output !== initial.starter_output) {
            throw Error(ui.different);
          }
        }
        inputs[prior.index].checked = true;
        return show(prior, data, true);
      }
      function resume() {
        busy(true);
        return restore().catch(warn).finally(() => busy(false));
      }
      // If a prediction was interrupted or damaged, keep the saved checks
      // closed until a new, verified run opens the model in this same tab.
      if (isPrediction) return resume();
      restoreChecks.push(resume);
    }
    questions.forEach((q, i) => bind(q, 'q-' + id + '-' + i, false, i + 1));
    bind(prediction, 'pred-' + id, true, 0);
  }

  function route() {
    const chapter = book.chapters.find(c => location.hash === '#lesson-' + c.id);
    const notes = location.hash === '#notes';
    el('contents').hidden = Boolean(chapter) || notes;
    el('notes').hidden = !notes;
    for (const ch of book.chapters) el('lesson-' + ch.id).hidden = chapter !== ch;
    const target = chapter ? 'lesson-' + chapter.id : notes ? 'notes' : 'contents';
    if (picker) {
      picker.open = false;
      for (const link of list(picker, 'a')) {
        link.hash = target;
        link.search = '';
      }
    }
    el(target).focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  if (picker) {
    picker.addEventListener('toggle', () => {
      if (!picker.open) return;
      const chapter = book.chapters.find(c => location.hash === '#lesson-' + c.id);
      const index = chapter && picker.dataset['stop' + chapter.id];
      for (const link of list(picker, 'a')) link.search = index === undefined ? '' : '?stop=' + chapter.id + '-' + index;
    });
    document.addEventListener('keydown', event => {
      if (picker.open && event.key === 'Escape') {
        picker.open = false;
        picker.querySelector('summary').focus();
      }
    });
    document.addEventListener('click', event => {
      if (!picker.contains(event.target)) picker.open = false;
    });
  }
  const project = el('project-link');
  if (location.pathname === '/courses/' + book.id + '/interactive/'
      || location.pathname === '/courses/' + book.id + '/interactive/index.html'
      || new RegExp('^/courses/' + book.id + '/multilingual/[^/]+/(?:index\\.html)?$').test(location.pathname)) {
    project.href = '/' + book.id + '.html';
    project.hidden = false;
  }
  el('export').onclick = () => {
    try {
      const data = history.read();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = book.id + '-practice.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch (error) { warn(error); }
  };
  let saved = [];
  try {
    const snapshot = history.read();
    saved = snapshot.entries;
    if (snapshot.unreadable.length) warn(Error(ui.unreadable));
  } catch (error) { warn(error); }
  const outcomes = new Map(saved.filter(e => e.type === 'result').map(e => [e.response, e]));
  book.chapters.forEach((ch, index) => bindChapter(ch, index, saved, outcomes));
  window.addEventListener('hashchange', route);
  if (picker) window.addEventListener('load', () => requestAnimationFrame(() => window.scrollTo(0, 0)), { once: true });
  route();
}
const book = {"id":"epistemic-causal-slab","chapters":[{"id":"01","version":"2074d7fe8925b5ab09bbd2684f4c45ecdd068858a51e18884de2acf3ce4f0aea","prediction":{"id":"2074d7fe8925b5ab09bbd2684f4c45ecdd068858a51e18884de2acf3ce4f0aea/prediction","salt":"4522d1110ca46229b0befd420355e71c41da1a95126d7f2dda6b8360aff42ba5","commitment":"b626b1ce10d06024364c04856c44164fc4b4b8e5cb1e876d59605422b2d90e3f","boxes":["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"]},"questions":[{"id":"2074d7fe8925b5ab09bbd2684f4c45ecdd068858a51e18884de2acf3ce4f0aea/0","salt":"ba42a20169abf643f64bd30d89de1448c4efaeaefb7bdbd321225ca2046b7ae9","commitment":"18633119f5b270ade253eadbf2a891b77a51b5597a1fff13c3db822f47b88807","boxes":["Ai47kEFt+eJdikcFEwiX3LtkH4n7ZU1gM0flZIkhp7jPwHPPFK16Zv7wfDbSFjw+T7+nmseQTzB9S7cv047edSRvYQF+GVDLEmeZgZqt9iFnsf8kAUUYqPxLn8eqVs0vIJZvAjUmioEKkDoui6AgsD7yDWezKEMM/y9pAcZLi/Gw51BcG9q8Iw6qfd0RA6TqIsVHDZ765lJef0Ci6jGZEO/fOE9uEjchkfoe0v7HivEn6RYQy3TJgNmumPkozoVdXi/8X7m05sizP+geDr01bynqos62PG4OF3MccynsrTqqcnphieg0Ri7S3DKbQleIJJAcZvefMBNa64R9tSMsYw8X0iyF8vRj/YHrJlCvj2iZn0C8Dmyjapjn","cWMTcA66f+RNiz4tuzVeI63M1thszXXwVkV20UKIcdboTmoEWBirnrBcy2qk81iDr5sPm33/g3f5lB4JgqW8uzqGAlJ4oUw8LCxg2f9oxIo8eE+3J1GdvHjaTAJP3Vqncj1WdaPIF0/KiztWgMzcOpaxSqxVI6q8vyrvsBPORfl0s0dHairBR0P3qiwRmRSw0E9pdgtoAtjarc01SGahtCNvPUQC1NLzkoM7EgMKjwFwViwRV5XZPF6Ipla9kQ0qVZBncbuTRmytIipZ6bAkMwyltRR9MpUIKsl7K6SV8+qxexIQeo9ZNxRkF7tdETNRK7D3aW1zLlKiM+CI+E50zTF1Z831lcm+veWGbK8q97Shz6xF9Yqd5TZ0","IQlkWIqdreBJnxajnAQhpktFPDmR+d7RvXDu/j4YJ4a/kgfOg5QIFiSQB3PJmOlKDBq/M8IWx0/Iiw724e0k7DeaJYSaWBh6svoib6XhJFTBx6eqHsvKniVXqbCPbUsdP4KdZDFBaXneKpPz5rv7VuP7faQ+QhWTgHiUg4vaSsL9+D2zJtfbP9igNKCvZG6NgspTvtEAFd3UaatN3HxWW5pNSfo/DAAisFlQjaCchVaitZnoOobS0uWOx9F5PYgox44/AWLXlqE7tyDmav3xI0LE3+vyK+NVTOamJS2WqyEWufF7wgCF+YGQzPIRtMHl4IkqsWBKnpEOvEBzanDkwIRvVWGHWr+IkGQDudHiJ4Q0X4gNpCu2RJLS"]},{"id":"2074d7fe8925b5ab09bbd2684f4c45ecdd068858a51e18884de2acf3ce4f0aea/1","salt":"07cc6183933997d2393568cee07079d64b600b73ae3a2fb9deafa24e51c63e66","commitment":"285da15dc2bb63de8a194d5f6dd2fdd726a50941faaca3d0a06aabcca812fb27","boxes":["HtG2N1nPhgHslTO2u1NyTljwpW0c388S3AndTCfqCmuP9XDF597w+ICj42uqNNkrAIUHDip9EcXGE/uj53KIh95iPRHZboyC8q3lRzT/loVM1l9patnEqQq1/K9Sa3oY4edup/GS+sLRV5X+XBGOoAi+BoCXELnQ1sWZQY1Fx38Ei1BYE/jtoFPzateUSHzTNLgJOdDXyTlTPEX856sLWogYulTMeKvMH7KSMdaplaQ9pq9HqWTXJLH1QlkpnohRrYPh93f1nvKLHvjielDUcZ90kqd87RXYdJNKboFJCpqRNXQpJBo2bvk+bEqI7J4r/3ks3Qfa","+8PciaMKXDaVIUdgPR4y/BfINl/AesMYdau2wjv6xZXZSdSqJS88PvDwDVLmLYrjeJN3V7hwGTg/Y6Cr67EYOkRoHgR2IJPwOEnLHksjNDpVTMUMGHlBPXvl1aVg76PKvArrBT5OtolYCEeF9ZMbqSKPEQXtmhWFe/NNxWpuGEjWs1rQ8d3/3UDeWrh5Fs98HrAEwmSS/8IdFL3retYtv+UofnxXOC5DLP7OPIjH7Lvwpd6zrkurWaJNmR6l/gK6BjrSl1A4lQEPZIRZoYdWHgx7/dPknNi6gXDewsNtYBZcub1VOCVuQTES+MRPD2wJGt3Cd4e3","x4/paLQ/g1ycwfMr4FFNnbAd1wOLfnWhr8j6jBrIGGf51plgegmM5gZo1eqQStswmENYINOuNh9lNT1eFiobeCNH+cWnJS+CL+oi3eheT48BOV8JHd5GjgGe3JXoK3V4Hz8PcDMf8BgmMnp6Fn1QnktMNiVB9MpRJ8MrTry5uaJZq3yRwn6eJb5A/tBmMxS9ewatJZWSeuR8CViZNKWI/R9CqQz2mF6WA4K/pKcWHWxH3YvdRuw33P19TdE/Dv+e0lIsNe6dZzhCmxPZflO6N2cN3CtCFW/foePuJTMVSISGhqbrWB0GN7s0xVCy12nOEYhJVByB"]},{"id":"2074d7fe8925b5ab09bbd2684f4c45ecdd068858a51e18884de2acf3ce4f0aea/2","salt":"9cb1fb2d4151d2209281be0f2e73a88207e9f4edad0c1b42b688214aad1dadae","commitment":"ad9052d91d806c4fa09ba9199ec4a279562379cef1271cf23b41a8f9ca2d1a1a","boxes":["HXuGSebIa30j3nA8SweulGaQ8FaHcL0eahNscqrtqVzoHwLL/whVebc2xXAmxa2SKOWIX0OLpA3Zlgxt4wjEV2nrqSqi4WH1D4fY4R2xoN1aVvHCI/eQRz/zuZWhk48wIwM6aYJPcqQJikb7peBMJoZ+dkfB6nQ6cDxUc1h/VI2csTKlUsRu247M1FTa3WkBJYLl6dN0AyZzMy1l3TY83eA8U0y92FjzzL68KLL+U8WbFT/Z9T9WyRybxcfmmldCelwJtlHhUDNd8FZc","WnCuR4miYY2sKA9FUyXh/0YN/RG69Na3UDOa0FzqaeL2QlyWsuLr+/DABKUoekJfEwR9QIemhHypGA5FhdjhS6sk7Z5CCixFH7Dkum5XQ5QrQS9qU/yUGUmEneRSU+WAGehAjEfK48ay7lTcZ5/lFWJFXgcG3nyXfM6LwDilbM6rcaoGOgqRujsX9uDtiDL31bMZFnSOiYyeIgnY1UkVRgoITEKwobRqTfTWErQYQrW0kuVClDb+kENQOAkalMXbTrixnuCOQsbJrGeQ","B+clYwcy+Cgyoq2bjAIIcCVii8oDAicKceaeoTyGIqB3y7qfFnZAxTEGlZDooLlURfYlsN3iaZ+pVuE3y+i9qhvznFIzTy0UjwMFfyy0cajILMEJkTna4+stz9gG9oC0/LxpJunquedHvK4Xq0XubJtEHa8yB1aJhU9lK2ZzMiHH5px/tUkQH0q3izFzTcRPZEfaKmuzlFl4n6JoMDihd37w2rigo26Qkq9f3y3g8lUPGSxts57EvC5DAKAzdrHkSIKeEsiRQ7g1pnix"]},{"id":"2074d7fe8925b5ab09bbd2684f4c45ecdd068858a51e18884de2acf3ce4f0aea/3","salt":"d092dedbf7714a4809f27d1b6e647638c3236fa5aa4e514e78dcb7481a92e527","commitment":"daa451127381e0d26e71d0ed9bb7c64253c7c5fb2b5287fe9f77da463ee79398","boxes":["Ww0mza4N0HC3be7OArHrONdt+TAJnMWa1Eb+fupA6ZQJ202ca/MyNiaCJ9YFV1QISO3S/haaU1Ofxl9fxZjshPmKZyCmNAVCms7A71mVebXM5jvKFtzNhbcVc2SWB/Rz7G+Vnh0gCcPyQwTCRbaC+EqoKk9xsTmLi5nTfq1DLXD5aO4ss5fMPr91gMMTozmozYN3yFwcTTNacK55HdWVQhkUTs+7w3UOYo+wewvhRb6xLuTlO2yv92ABPjIIrvxmGRK0/katAfQXF9v48DzD8pJmDFy2nSov+VIqZrgp/c3nHbKVSxJp+4tCxsGmQun+4+/6FXezDC4xAPhevD1hORQNJIqgSpxILAcGQiLcniZ7xo6Au4+W87DzDeQVuKOkqvAmZX1ak4rqTSNfPnGLhN4wmhoZ6/CdVtPsvWub2+v8ET/j1J6+jeoEKVjyi3iHvZACPa48zXNo+JKOSX91HAV0nJs=","SO3dCSCpuyu/UrZVjaqq1XGxJ+HRQAt2hHO5jAORRYZMLcIdNuDfPCKz75XLxruTLH4oUm9d2dDDYiAXMGSWtN8+4zW84hObWeTABM2SJI3WLSUdjc/g6X1UiuBwzANXPJDYIpD54BEE0i5kn7bjD+y0ZRYxIDIPR1woGTYt3Nm5kA0oAHNAQgRASwvJb8IGZ8Pr64uoSbjI2QYH8HmI5+VDu52s256S5ZtO97pLU6mUFiXhOK2FiJEcxFgnHRQO2kBNdFk4iEx1CkfR2vXQaW7h9YsTlvPeWdXsRbtPLUZmLKXvAPXpyfRzjv+FcH1Fdi0VeJtfih0CDZ248ZkBbTK6cpZKX5Iu9SZTUjNSdCQgm7JuC7H3031LToDKxjjjuKTIpvf8HMeQCr7mIMwCwYl84N01+5njJQt8GYGAEedGFhjNfmBLp69Z9leT7DLencDaMzBxIPgTj9pkNrqENj3FNoY=","Vxl/oMJQZkaXJhBtetVK1piqVg6m9BjoBP8I8Ee5SUbUT2UjpzsfcXLjeJqA9xf4RB7rHUJ1ze02d7ByIQZomtq8na8ANbFkwA5N2i9X7QrioolP14djRtf1mm0HAAnLVQA0lBA8EP85Dh3oyRJRxBTIGISZwgK2kBdXSJ6ma5XYFX6X2WQj1aA341NcSiW6Nvx9eYN43N8u1U46VPeMXMNrI0U8BXJA7FAMlRzLhJISmft0SCJQTeodZ4PIHmnYY3hQ3x/I2Y4Rhialhx/F5u9fDi9bBgmIVAiGvOvYOurHOYxe7zJy0NMJJuIguX1MxW93IRDBZtbiEviOqCu46VaxyTYJH5J2o5knrm1wPf09kUzpIRtaujGfs8AqWTTPvSAXfFSCOxOz1pBY4xzOynQxOuuoFTjDyYJHB1NHBKRKPdw/WLWnpRDHHRgPJ0JuS/WwFUvzxxggkLZdCywqmrE82/g="]}]},{"id":"02","version":"edcd14e75a24236a9cedda0ed9a215688b5869897257ca433853512b7edcaa8e","prediction":{"id":"edcd14e75a24236a9cedda0ed9a215688b5869897257ca433853512b7edcaa8e/prediction","salt":"f11eef3d18ec742775ae85705399a908dcf93606c40b41df183b79134769992d","commitment":"f113912f7c0de3c07d9bd0c42b075fd4caf6b823050c760bef2cc253d2d5c78f","boxes":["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"]},"questions":[{"id":"edcd14e75a24236a9cedda0ed9a215688b5869897257ca433853512b7edcaa8e/0","salt":"ff09606cfed8cf6c42ae48029e25a99caf25a310293348cfb7fb03aa978c7140","commitment":"4c47f7212be20cba318552669dcb3cc9848e862c75683bc34d5f8e33dde532f6","boxes":["WXQ6AmeQsmWC2BbkcH3wlBcu9GXVPe2xHOqRWWXTdgaibtfpIpCwTOk1xKRuoGk7mNdtM/WmwxsLNM/vS2TtasPyf4a2VFK4XZQ1QSLuHr451Zdbpmy5apzhEB8PWolt6s6Y5EfiUoFyv6qVu1zDSjb2ZAyxsp/fG1l7Lc/dpuxBZ1VJJ+H6Z3TGRonC/ej9hEsUwhmocz8r25WFsL26pU1k9u72agu5MhxRtKhKwtHymQCGRPFJMCh4RcKPHdQe8MhcGnriFpgs9RVcM/vkai0B","yI5GsxOxWOeW36y98PcYiy1BgW/xDSqEjCpflgjkQSIALDCwsoNhQoydWWd240ZAJMOlErCx2/UNIbSK5xqBSLzIUfD8CDmv6R0wpkx0W9l5YLTYydBt6HGQ/lgHqoOEauDEHQvSgyAyITQf6CB6wNAGQU7qV7b8RPSGX4T4YGjv3N1jiLytZXKrW4VevtecPYF4puYozms1vgLhz+bdtK8v3aBzzFDK0T/T9EIMS6cwo00FHZ6ShOn5SM9E3+VCC+zOS/M5rNkej8JNEAgkC/vZ","0yP6Y57FwM8BXnDj5JoIe1HIDH+K48gr0UPvAE0hk862Zc7paFl0W81YZVeS2A5ttFTOd7HWEBN6uDoHAFXvB+TmhiPNSe5+XxBX/+hxFmewezPPQM96dPh3zkG1T2hdoQizL45wRlMocbnEGzMET9WZ0A9CVX7k3SR1glsE4/GWYS09xZjtFBo8mdERN4Y+ns1YgKEvWdh50m+9zTONN6SYI/MyfuL3scOupuyZNmZFrBrZPHB+2PnVQ/I2Z2KhJdpbk+SPQar8//PjBqMuN5lX"]},{"id":"edcd14e75a24236a9cedda0ed9a215688b5869897257ca433853512b7edcaa8e/1","salt":"025c841456a34e7a9efed23aefc4f1b88d7f8a49a9cda52fec97f07c309c9aec","commitment":"15d02e2ab24ca4d7fc6c7039f09adae69821ff437a7393f745f0a82b54215912","boxes":["FQZUJwIM1JhTpNWrjiDt91ANV949CZ3Ti7+Y5z+Whqdb9j29cLCGt5V2+rE3JFBNU5It1E52jReTC4342/jqCb7aiRvYbM7Nvh+kykP0n+NwvupIO3ZzeHd4quPt2ghdWaPjKbBT21YL93Ch2Snp3kBmolEAql9uW8TEeS9AILj3S859SyBcK46rWQMi08sGkqI4tqE2fiFyGrjArsZB1GHSweUAtSGJ+6Zd67KJ5TUFBVgnMvGRmv0KL+DjX/+chtpzPX5j50EvkxQE58Q41xQGxmb7fqxKnefYaRbx5jzrEUvAGoP3B5Q6ybTsCp70ums2wcK63XH9WI7FgfcGdDCb","2ChZwU6XyMfRULsqJnvixbZ/iEjflH2kMbQvCCgNZd0T6LvFD6UXgx7Anvn8jWeB33J80+Ez9x8O8I7kJr5wYWisQxAWnTumyWYdJEcrwxK8kPTbPX+N5jO4INCCHWVPeSzAmnXL0SeEhaqWdyacc8DPGQD2ZdXV7BG1QDx/Zmhnu75kneugWUIWzGCqwlFUZz5TLs7mfuYd+BAVUuQtR46j9VsBDuTEfI1jO5BD+K0NBjHnrpU/zK+J6uYBq2bN8kTnIE3BpKh/kr3C399MybXsn+OuvYJeQsc9/FO0CEaDXmiGJEUqlGG8eoUfsUiCi8SyUzrrWJg6Z4KYj5R8RPqk","x1nzSCzTDPopUCAcs1xb83grd8MZt4UsYA4SPaeT3T1j38s+MsTSKSTKhfgy/N3oWl016QNMcbLjEiWZXW56vXky1JqiZPXOHdopdfdZD3ZyNTcQrIE38rMRDCRdl+6zg7h6q1/vWoEfuomP0iJjPYohETP9ncWhv02Fgxjqhg+guaCPqhp69ktcp8TZbQlEaSx0IsqciBach3LhdmXGGx/vJP0DDE1dC4ugPSTjjgIXQ3Ayqfq/b+a/Lwwb5xW8viPSk+ZhAn32zRvBsAtvG8AwxVkeI0UCJPI+5ZcZkwBYwhzal2X+OP4Ou+ekwvqTO5npoKYErYpzeMVU0NCiZEr0"]},{"id":"edcd14e75a24236a9cedda0ed9a215688b5869897257ca433853512b7edcaa8e/2","salt":"520032819d34fb6efb8f5833852d97ee0c6c6797689cec3705c2e87b58ffc1f3","commitment":"6a285fe982d878490809b3ba16797d1b023dcb1963f1e563308035d30b81c545","boxes":["FYOOFpIfkeZblb4YAayiuMJaFf63GTxDHkQh93j5tl30MHRUg2RDHA+x/5e/94hvaBr0MjpRm76u7fn8aVP/51lkpZyaF7+tiQKg81wPNhe0pFFEUtA6jiEv1NC/3fo+R9qYFAUGxpz54Kj/jfb60cWdcsJP3UIRdHBXrmsoVf7qyM8eiLW9S7cjGc5Ev2072tpOwthsteKpD1ZEQZrY7g/f2KY5rBxtmAFRIFjw7J+b8IlkRzwKFptGfGMIkYFeI5qdhw==","FJg+DCAKmWk4AhRfFQ8RDBdwd4iLF3aBV6eB8BgcV7J+alsbSOSmiKorZYc1odxqS58jfI22QVjImDpvAqEE2TOOdTRSs5TWs/DJTTi8NKRqXF8CbvScv/tbKwFsa1NzW+rrGyHoqhXo2SpO2h6ReJhExcL2wo09lMR/qev0vMQjEQwqOf8+tRo6w+mueNaCkM24qL8FrhbNjkRCABbIoM7DBrWUC9lO5x9ZCqupGqYuZbMV6A4+9WenidCjfa6Yzam+MQ==","DMwuiHQmgWJtWLqtwiHePL8fVj2xpmT54YSIWA/OlJiUMNDaSElhAwxumIa5UoChrkKfjHaH1K4k0+pNOm50o+5Ifo18ZsNdjSGQEaNud3wQoxJRk9jp0joex3pkb/7p8rl0po8+VVeIvuP7dn/+ZM5+SPIu2Qt0kz0S3e0aaNtWIn6t8MUgjOmyyH/oCPbn49To/CpfCd9iWLoEi7zZORCTzNd3ckPrztrOvk1bAKJzAqsHAnzWUJkYPuN02RIjN/UBfA=="]},{"id":"edcd14e75a24236a9cedda0ed9a215688b5869897257ca433853512b7edcaa8e/3","salt":"8faad0a6feaf651ec4c5ce79d54ca7075b753010abba1651151954aa0717d280","commitment":"e6c636329663c79f6270e64344154ab6565477b2f2b4c7811c842d1022ff3536","boxes":["BHopCAO/EB4WbkAkWFOsQDirsdOeHmTu3enDjU2PBRzdkDXxlCokvJucLX/tTM3T7u2Yy9LO12LsZeGr3oahZMVtJmJvFDMAImznWmaFco4tg4gI/i0VjQn6C7RnRae18Gs0HuNsHpXj3i0WC92+JN11hOXauMa3HyoAY5bjol6hLvlCed76PnWSth1fbs6uvlgPV+MA72LRGpSxNVGn2sh85scZmFTEmVRjP6U6JgIkgu8/TqKZWEZpq0Q7DRj1MhlL81mF0M6PUsmbD0k9mp/qcsRAz5JMK7MJU/7dXQ1n+lR4LQgLrkezQmS6yG8ZGJdVpzvnKebeMKfBRruyk3wECJCSE6xBxZDrSkSq3o//QTecFG5d8/Lc3Gu6agIeePGxCtrOzH+b35LP+taaFp3ztjRVOzS2D+hgq4CaV2vCBRmqZecme+7hojaMbR3/3RO5FI2taNw0Wz2JTTfBrAtromiRfQ==","k0jz2CVm7nwkyAlLckJsDySe5aRK3aoreYffukz8uGY+Gm0t2ADKlevfYE2PKyJjuVkGsWTBJfYED2da71dU7X8alxXNWC59yflV7cyCEbMWsKbh8+YXWY03wz63tldSpxNSxawRdsxtZh2r7qr0NOaRuu/iKKLvbjCOtk2xB5AnSkOyksRtfaUbeL3NvuPSIEuCABOtqQQm7hQ0mi+guiimwn4HORHQzmpBNfc4nuvIjwwYoN4Ozz4SS2nkXNLXkiZN1B28yQphGLVL0BWLZB0X7tX6jmLH/y2RR9s1UlBJWmDFeDZnP5gsqoO6nT26nKPCvqz7jxJRL/oYD8TV3ziMIFoKxZ5xTqhF83hyMiZZVxb7AUXTZOrjdyj8SioDUtUV1kaZYdwo6WdqYN/IrAVoJ9/Yl3mn43lnp7bPm+xHjzT9tfuGNnCAfQflDY+gs6Vw3w5fXy8Gi52Z0kvKgsPr3yXldQ==","kxfQWNCKgPCFESfdWzasc1Y6Sp8dg9zcvqqgDdPIY42gHzDi/BL/oV7xeJCxTRwi/ASnECBOsyvNlqDGmJDvwOS1iSAE0aTrorPRc75BTKooo8I3otbhAJ+JyiVPSNi4TQly+J/7YkdBHi0EgIitZ06YO3kTshNihwUxMJYbKBAcfY2gjNBMfih94Tu6RSkPgVTG4ZsurjX28wD9hNQ6lMXHqorUqn5HzTs7P5JWrfid49o4spCkEFmH2022GBHYknNPzgjYmLV8uUP1o1QIa2m3AvhbkGlCY0ch/m+QP7cXbBCdjorM/M+2NPeL/J37V18701cSmww4W8eyIXEsyBUbTGIJLzt1MM5kP1V5RLot0kTPr5droWB+luoKxqFEjkyoEnxjhpkpnXwYh/gF4XYtab7kiFhTufk9eJKx3zkY1Ifq6YYtHNo9aLM8jWIFPbo939bH2SIQ7ti26d4/Yy/kMRyrgA=="]}]},{"id":"03","version":"6a1c72789146bdbd03a026a5af19d5db0864da2be34e73478b932a397bae664a","prediction":{"id":"6a1c72789146bdbd03a026a5af19d5db0864da2be34e73478b932a397bae664a/prediction","salt":"6a6bd51499da5bbb227902bbb4081ba567e2bdb58bda5c37dd83b376ac1320ba","commitment":"a0ce9fdc59268d73fd053825ef31c1c5a03ada500cba1de681c3ccaac65d160e","boxes":["AyuQhJ0hyZGknGoTaxA09AKJwjxo0Vx4HWT2dSIi0RejP0vngz/K1B68SoA6My1HY+qBaBkCtN5XEnG1gweef2amFAQJ/ajWmupubwE+P8N0CCOLmo7DZ9CbLg4fBkncJJHkW/pRvnO9Jit9D95OQcgGh206ZDDl6lJ8WKTtZqAh8OYHECVMNo9d2RDJUOtjYjLGhhgB8Umjas4YknH2e2AxQ+A2wCbxfwFcjqCvRGtkmcFPkQjTcKC6RmmA5VMTBv1D4/OOGwqVjMiibzgBbcw2DEutJW6vrbEyUfDeU/kr5I66WX4zA+iYg1b7AnGd+If3OnTvARKaZJJDBuh0IXqdMSCKeaUtArxrBSwxnE/4LHBFx7qzmRlvvqD0uH5MxRTZAKpuHOKz9IeYh75Bjl4jwYky7Tnh0AfxVIuoR9PWUl/yCrKXXW8d1JaEBJI55q9e1zhRICx+lOftHUrjrWFPdDioPpJMGSOBuo2nKePFLCuvACYCcqQN7LPjcXGq9ZZ1RW+vSpmLeEtLSqAJYMSQGkuJ5ldrqlnA2Wgik3cNkqEEQtgMvebofJTskIOvnWMsPoCc/YANsGB4qsr1H4IrcR3PGTHWilp70Zli4XiF5oqotQDUuO4bKtOlXQYmCubsyxeBZnOyEw8ttwX9zJ+hGl7LTbMsVVLaG/Vq+bstcF57zZ2FU9lTElvKhV/FtuhCnJplahzuTLq2IXPaVxRh5Rg6cBliJEJR3Qk/VGxsdo+AW5pmYePYUz5HWbxSj8Csp6an1UqeNL8nUtAol2oR48myPgwlLei9Xft5igJiRnFJUFaAVtWMRCd5v2d8sYoyci6ehHRmBjJVbjVndW8x5gAfaMlPnkwLann9jn8r9lp1kxxYz5/RsLySbuKYlzOo0HaNbFCFGwG6nI6L4kidYEMU1pQcbrnW/qbronl1ZQhKj2F59Ujw7d0707r9/4qVqockj79GVOt00J0lM6wqQIZvEyKArUPcS4fTdQmhbgjDZkFveHxNesB+S9n7kQA3H+gjlyw86TPtpyJLCzMRNrZkLjV9ag2LirLd++5Kh1TZ5mwVtGO2tIl1Zejf+E9DYEYn2mf2bCNk//cN63+AYMuqyglgpL1L4ZjPX+mizf0S6M8MKQKi9eM179eZeaOklvFk19faG6U1aIkLaq+GdkgblIDjx/BQ0B4ahLD+/oLKaegAxgZEDG0s4i/eflxMkjGOZ9pLp2B9qtY+E2sL1mYEqAUZQuO5/6vkg8Pje8KUnl/mRDwVCUFsFXlLapuIPvW5gnLvp9GwrmMDb3Am7XnsN/nXr3rqQjc1jS+ojEnh/fEbUnCpJGGaE/5QNNVMLWccMxXw/9TOs2mYdrILVaH8cktvo80knAax8PMw/WTU0l18/rYssFKFKkwr77jErp2ppqIUmEJY4JMIHlB3Ey4E8FXKfxUugzrDaMOVbN2RpqGzvFDkNhgN1qH3YV87UJZXIX+tGK4ovVCHvoxeW+S0qx3wtGtXeqyCbHCoewVbLVpACIvo3g0tGLrrF6ZBPVXQuyFv6OhJj5q8YUb8koLStGkPkex2HIjqlgMixKIiMLnunwX9IXy4G7ESzGNTFgdaDqsPg0aVtMq7jZNwTT3Zb+/U+ZqLBd6Vy3DHyuqFiw9LHa22oGQ3gx60q02ovfYAbmXFwF/+yKF+7xDx0BwdRHzW/7H/KFfw/B9pjra6YfhyvWVjHiHb7f7ej8xgXEYZZS7Y/NvI2pMOtV9zAJfT+uGuhDdCJyUN0p0g/v/RMfMvqVLWrLr0QoDDHKvAnet95H1ilrfOrhaiyk0qFwJEotuolH6hpytPJXfxZcuufa8EayzMhV2TZzt40w6cnMKdhRmFYsA3CoBAtmPwoHUJHfzRLgKuzXMdQSr4/FCyC4JNHwgBGGX359jaJYBMPrlHAS0xJOROcJ2GVzK0oA40rqI+07WEzIKGpfF7DU01lv/ruIN+vmZ9sKADc+FlLTUa2jmZqKMUNsD6KM/b2wK0qTtTWUfu4ELE2uXs3TEkUhCqHcpN9z3td508X6X4vEQ2sD97B+qj8LM0AFa7Y3Tw1BUXt0SA4tMGi68LHJHZ1FOgB4e3QvWPgf24tgOjksYM9qB1Z+3x7eltxLqA/tuGi3qshlBxEPFmwG/sp0mukKlUoo30h9/n+13WcuuDHp/TMthP8mV8FV7oI6h379qwCwndcEK4FLlzta3jgM6n1S+j5Bx4kCUCinMEO4SiR5ZK4hMeWGNfYMPmAcjTZZ7BJKYJ9uGewD6ccZfXm+o9hJ5axD2Nyf9dWdBKn5mXt3pqWhPb441m3O6mW+7Gfw7/sJ+zsYVhef4zVMpakKt2x1/A63gsSFxdoKvTiRbK06UlAXsfHbY9oZ25vBa9+7kP0/GUvrUHwHxf2MR9cE2v1qNBoE+cN9BaLHDffDcxJUFKS8UAIJpCMkELK0cAN0Zkb+raF4+PxWDzVWX3gvWktxGui+9h6OVHeWDDDWRecOsPPn1smwhqC/e1m3lo3v/SoJZ8Z4YBhUipLlL73pnJrSi7EZhEuJd9GxZvQkGrbHW53CoesYCFMT43CuLYat4Yd91zFgaoe5apyIV2STG+kb5rQ4QyJH2/tIYnLtggGLqPILb19ca48pSiTUW/pxaB9ELri4jZ+L/iPxJZAvLNl5i/ZIUq3LgA0NZC3Caw4dggRYT8TTiWnlp63z2MuTyxDYJg+ThkUN4d7iM2gAeZOva2nFDgoIN9hO5K7M0TW3Jak6cJExDrgV0Z3izEIP/e3ikjg20ag5CahvXgFPp3DvNOQZOCRLQNw+9BzovtIAQivofFCsamSLiUTyw2idAh4o6CeDWeFol14hyFwd7o3s7Gw7wBkUm4DIQmCZRlY6K+wo5CCZPjWyptSLhdJAVQp3mkLNOco/639dfK0OGW6qTjdjlf7/47vi7VpnHtrl884HG9rZ1bI6pQE7hk5UvMnHodMj0hXtfnz8cH01acqcTO6Uq4OGwlSJH56x9aak2AHwa2LJr+HVMZOlsdojTtI7AAinrpuxNXSr+p5omIHZhx2pPxZdzKrer/PLRac46x4SBRrIt7aKQR6d7mTxfo8LP8NecDD5bHEEpbgv4X687XIhI0Esc4SIqOwlPuv6YTsQ8MbSGWAjB7JEt+SFAEa0rxMYqetc4J3r8/DAg1coob4KiZK8xlcogoAvWQ6jjSqI+Bop/aRvTY0nzcsRnVdbPUEFeGl+zHEaLxIxMU25GwZnYeF+ByoTi+4WxeFUidnHia","lMiym5lwQ36znwM0tIT0X7nkQY1U5P619O7Dl4nHDLosm9EE4U7Q5Q7yODTr40ZXDD8Q/uBdmqE+NopM8F3VafjvwqMTuhbKZNVwy8fywDuQtt5YXMzcHvvmd0y8stGvEyhwaILtxY1xs7+oQUEPjl/NfW+VwKDE7xAc1ofGCiWzqhv1H8YEpHYlMrbHNTowViqgg28gDrNmVQL+xBFwl5GwDPAVLTJ8uPU+GDLOhBoPvCIR0PerX2Rc0b+8Vj6e3EeshyiyTQyDB0P/1qIY/+5NwvG3xunWluQI512m1c6Jq/VWjZNF7N+6Ie7zMWmzL0DmBRwdzTu4cZgcUsysxfZM8mfPQeJbZNZ/KlPnlNllIZcCNmEsfjCANpyUcpJg3UnyC39nVOOxblrHSYb/Txn/PBcVtt/JxtjHwcexzwqfDW9roPWYIbj7/kpA+rnj8y55N6Yayexr6LdXamugPYj9GlvaziSpCqRxc9pe9gDhlkcMJPB5b6UzilM4XG24mmtFGKQfd/pIVwTbVXHaedUSLglHRZhMC5QLLNYM2fajoBAwsCYPLXwnfBX6Xi1hti043/nQuddyV86yD+RKtfzjqCJh+ewqSyiozsp6EMC0ShDEe9hAHyZyi0iKkA4Z9j57DSRJCSdHtISkagx0jaD3kYhYCImpgLvsZyGELKCySCAxfIqQjDgr8ULCpD8LP+0npyuna6iCAHGNVllkAV3Hx3zkakdEKODrFAeNZngXAWLN1ckB/l9T9szj3xoq9QB5IuCb/CVTqCdST0deu6hsKO/P8tXii6Y+t4w2p28WeAZPBcBQQ5Vy61xMFnWS8HjuWNv8GTj6Fk3B/qajFXMJISlR012DEfEGyfdmKUAuQl+pOVicIMg7GicTiEVgMqQIyRXxXPkDfhuFTPsnbtLEj4gEXKdYKHCEF5914YEaGrlawjouSpa5LquepLsCoX2m4esfaPN7j/vGIVzuLUOJSAxMkmUkZc+5VQsvqpFcZ19TdpGpEVRp7LXDceQjUfsLylkPYvUeEybuwcAdxnBzI6aOxEHNJkw7HGGg2ljpwPprpiSJWQ84KFwsBq8pPwc1q8Mm9AaB+u6Npu84Wx/PNjIb8A8eK5pt5+WmWGdvG7/ah5qJQJpZy1e3pBvncKRE6R/DhhDk8jpmnBODHYsbd8ddfwmsq6JH8cCeT0xYpgudc37DYCfZ9md3Qbp86gjySog8rlrDg8IygaOXXkwgJRE01anOLnkJZ2bvMgkyVS5Y01gnirSNFn94AKTQ12DI2HgPleuyLZFrHoPUm07KsMq0Ih5BfHwYDGvolHfYmlX/OMHuecAVUSzdPp08bcE4JjBvDQvgC4MQFu4jqio80BW/gsQO4GApa2VWnhVGvwIO3/7u0ZT0jVNPg3iuf2WdVbigqLqSOjXWXGBtavhZpZm+x/jLH3ZBN3pQQmooRkgo5Ak3DqliMZjR9+kyfmdU3Al7Er37sCJZglEDTnZYxqo3VOvfQ9ZD2J6TXbRzq3kkQmhqfcGBoA9GGl+Ux93Z8da8QpAyFVz8HWGtZwthkIKDczzZKXrW1sQC+cnPRFNfixZpw4cM24DSYUhcBCmX1bSi3RF0bHB3s8luPN5B7kab9QLfOu6joK1ZU7c4ANKw1UmPA0rTh5pXcFx2SGAFNumAR8N3uai7m9ydmJh6bwA7YlNWSf7cvgYAyj9dAOock3J3Lebl1xJG4GZ2MRCr3jU0Bmemg9riK+eCzOJfOLTu68ggPCaNq6G2r/XXvcCtGxXVDjB7VKzHHDe91fjy6q1OPmSsCvbqaz3aRPa5pFkLd3F9znpJw6CZx8b9MRBtJ5dhdxAFzcUPS1B8zJWJLV7WHZ06WHJGaUotkmdmg4eeEDy1nkemyLNyurTEpyg28ddPYEglLGxrS3A7T/hmRtlUsJZrlyYuobkQOrfCe8KZXu75ec367marzlma7TfF6jVAVo+OugOhV7d5QalIm3bqsmPgAmlIETjQX0iT79nSOF2gaityCF9VbbQnklFRoxAX15WdlR3maPrz8yxs8v7SNIYjIExCkDDxn88lCQq3/XBJCbUxOk8/PpbBgmyA3gjlKgU5Qp7tMMr/5Zp68uPhv0ARh3x6fbu5qbiQDcQ4k7y0t5bb2EQ0SJEPw++8fsmTODc+5/IjYB0X5hCxwkQjg2m0M86fuSuWBUN7R68IPN3ofLQ2t8+eulQ+ALuBVmD7EzWTl+LQY86Q+hGiBtvZg7TjcP5/h4W/OtyBx2Ur30Ig+AVBrv1GeY8XKxOxFX8G7b6LDplEQvfpdmdPKDKZc8ToG5n4s/L/vaiO1L1yPSYvVqU0VUeCKxxXa+GlqA/I02JdqgnJctjNcm4EeJT1PaCalaQUcFNDD52MI/I/cLyUhcRFp27kHDbxdPXS7dJqDycr/142vRbjmPCCgLG590ZimFCsuL6R2dNmCqellR9LgCol1O9shtAtnXNG7z8679w+WE93D/b0mR2Mdk1fF+F7pRfHQjZiP7a9qKP6Xs7fIC3J17MmyqNWcZi0Cy9QiDKN8K8v3pqe4odn9mei6i12VT9dEMslTqZUXZEn84pLR/85yzPqo/glObWrTmR96gUdCmlJIIkzqW79D0ny5GGKgQc9suuZPX+izShK+dG83IPgi6dRK82JGPr+q8dnwBTADaR0qy20XpcTbbgiV2fANKzk/HBmwVEYTtZ0LSzzTJG+f9CEfP8PCoGiKF5b+ruwm/MiPxHZ3oSBp8hroZl6L8kVRkbvSpnjfUemtkdUop5R4wNoHl864FRWZlCuJw05wqxy50tU7lzbk8ukgKayRpDdZMn7NKnEOY8BHebIpGe+Hl6BbcRjjm/1O//HqK1VXL63GsvphKHlqWtiOQAUhSCwXB/dxiw/iQN0NuJ224KJtUvptluoD6gyI5DpFhxEBHhOjU1s6MHkj/JI5tDIi+N7vkxjocE5XIIUm1it+v69KMLn3sm6U8Lt1l3Un0QgzB1QTCgILm2o0oGWVzcwehpdRVYfMAJ50Dd9gU8AZ8ugGpnYPYB9kIGOSzKo6aJ2yOljtZaUXpWQSeZb3dv/t3QcaNupIZ1uPKF1aigbIzz0Jjgl9vJ4FuQlgvWN84oANLa6NAsKfmJzTsQx4Lm0TCLJBPbWKrpGXx5+DMLAa3GrcDYJJlIDbAfq5bV8u/ZIrciuNsvoXyWlJCLUgz5oUqL5mIOyf24fkxMvIkmKaqZW8aGo5h2yr7XdICS4SX4jmJDI/Dup1NG4Z0zK5ais","Ifs4pqDXcPivaioLRHYMzVFOrEAptGch+vbuTDr7opzv7EHgHn9AGgEOgLlDXc7VELsq8NyAHaQ6y4pScYCHhGSOKVKi9g7GtRXhRv4wADF5UBchFjZ2B5TRSk+ADZfsT9Y07/XdhnccIhpkpONU+10rOmOfulmwbvMDl2UpkDgNuUNuWypocQ+GrN47lJYjfgMJ4tLMAYZadRL6gtxg+7gtWg9UNKqk75cDwAfxiZ/3QEjlDHGABCbgHJ52QCFVHTTWB2jO/cWLYLtReTbE44cPeLLjsUFj4IcnGFZsATNuoiVf/ded7onj+9X0WkuF2pFzwzj41BbJFAHQ7192XQUQ0XaMBSn2Fn5bY3FCo+OeLj6vs5h5+AMrI0a+IehXfgBdL+yycehYrGos8wYE2qJKD3abdW0yuufx3IDIIvcJLEiXUCyV6UGGvIK6AQHX9bDQkBNnC/64ilJQ556N/NdCUJoiENIZExmyj5ome4zEWjjMtKtAiBrepbVQmlcw/m6j5kFPKoMln+S7XkqFkzpyHc+KF0f6comsrk/0qS5TXj09Ojf/cSBBOSKMDLRX/ITuTxIdb0+0jC4km+uSqbk/zWzjcXos9k8ndSNLQl34BZcOvOLleSK33ppsk9b/joMecJ6bsEjwuwBwwPqtXNq1Zx1C3Kb26FMhrT+JT+ew/iRnP7wG1ZhoZJRyWQGQZ76p2+9nDiF3T3B1bc1aE7Zd0ZVMXPd0lAPSlNfX2/8rh3Gv8m87yWdX69mrP4YhIw+aigxDlScw+zYTH28v6ZRrcXzf8X4vp8k1NUmaRgJZQCurbaTBsZw6UkH6DlwrHNfCLb+6nSjsvW3n5r6l/2S2SDSuCgClERav2naaIP7QLeurk3U421CDKpghLG3N8c15IJGuCI2tbd5B6KrGurxkE0f3c4zoeICceF8qEbzsU8ngXvl2/8DB6g+JqLgO1XQwOeoKjV1e28vIZkbWWBQ3rnoHBkCN08Beb9RCW1tRyJ0s57xsQJ23kzZBKlpUEmqHn6H13N48B4nKZdf6Auouo/3kStRIRj+d8brr14RcbIettnnhj66ZkrAqwTrUmFdOe2LQvFbNaboqzHTB/2EdTYx0V0us2cUKNmFuTHX5pVOjBszVtLy1Bf0AjNoDbBFgvzBs4/lYHpVMvO6fuThmfCnI+1g+hxo1Srab7g3z6ejecuyON3HCx6h/iey1t+RhH6gdqfZBJ8ZkSqyYA6m2YO+6rN8pjKZrJ9uS2KPwUGM49IwiFZjjM7Nkz1RpLRo5uDEf/pmawAcGXuYB8CcAkFd1tIOSEBk/CjQSz2hKI+oqn28pSGxdYrllzf/sYe5DKcWSnfFaNXvYXrnaL4YRCZDZhPIj5wf6Og2MnSdCYEYe24xfhfDsahbLZq9YDbxp2D7T4gZWjfyeqx0gBJ/1toKUsJtpMv30G0/DwExBXZR23w1sSlpAhEQQbHCXMhOx6thwrknZihbNKLQd28b4o3CzfYQRBCgMfnCwytYXbh4MwbPj+BEV1M4Ww5Y5/+1HXpmO7/XJH6CnWt4r7x5GGlM4FjGfZw516rVd7M5Vo0bKD2XeQBBSoXDvUpWtQZP8BnteIa7ErvnE0nyownNOsOm5jQd2P4cTZL68RQ2cDwhZbX2+KheMrcWsAP8CxIr8ued1H8HskfML8OWeGvOO44oZ5tIFvrKvi0b2F5WA0IN3tOS77kNVW5nhGjWn0ptHTT2xAHX5kjG/LmOZ11KPCdxomevJdRvEQuFAQq4DVBMKaKPVl4xBPr7D+O/zpLkj0hofoUsNLtT+qoNqjsOzN4ED4CLENHpVVIv8+IlZbooNzrR/TvINKnwKXhQDPx3VDbOSKZOOdJZwl4wLdktQuyiLWhynRCoYaKs/W6F5kgy6wd8Pc3CKw1ed0oSJCNkfnciJGAHPh0qxmzFu+lytr+fALNQvw19gdPxOYbcjMQifA65ULQ7xvJQ+kK74APhnpAJeJkAE36324Wv5HBagkP6SvEvrVBSQrFFD+SBFTn26gV1L4RAkrNNjR0dNoahlVr8ODH+1c7I9XbqccQhO+l3z52oMyLJ35IM3NLh8nLcSWvLRqt5T97JkxsWRhCyy1D+5pdeeG/y9CIsSiP0LKe0meR8fRQ15ZP17LuNGJFGIZ7DjXyAsVVKeR8XEclRPTFtlVNRFrzRbKybl0QBAGo4hkmMEdKGRRU+9djXCQxX/moc2jn5pDKaljve6VbKcu85JIxYQNlMkxUAIPq/BKjFjRrwmuMTz/3IeQ4BXDa5zsWqQ+REanjFz4VaManp0qNY39ax6AKPdZnM1P5AnMDh/q61BntvO+p02tFlYG0nOfEw6ZzoX8giDK0qPUeT9qTjt8ZHrEKK7+aX4EUr9S50+PPrXcGsBoycGANHnPxmaYXdsEXaOLnMrjhOxkH7REFy4FVwOAJwZu8MllhjKxrdFPiD3TWDqVbRxAfrWsviFFLQH+NjBrSx3tx8UGVpLrx2K2qMuSPovYLwB4+aDphyAYxQ3Nnqb3BWgRGjBdG0T2yYrdpAscz3quOV0AYfqKpEVCeV+3XBWA/oQVokv50QI9pOlDhWoxBHeEakYPcjN61gZqaKI2YprTfT+vchO1UEVA4dHrbrSsrsNAhCx5rf59AvV1h/or5O5XyVzod7a/Bn0zbA2FhMwuK5qMKeg5pLLNJ9KEpPfhiwmyU6iSsjr16t0NyWHE3lE2Lrlpo3l/Ob2fKsBkUer044PzEDYbrkXNCaK+zCLcL3LBs/r/nFmQx1fL2wy2lq3jM3zxOInqg65Sgs2SB2N8lO8sxCdkpHA8yS+dlYuE9By7FNl6vjhkkJzrRuiguQs5Gc8PZnd0weZcSCjd4cV5pA0S41+M0RBkl9TVpFHHDjoLkjTztL3EfIfKru4ujwGr98E+TwuXINmhG7cJfQy+1DJik/0uKJ3KM4/cOy9Ok9QPdVmz4O073sRwh/JZdTk9Ce0rXu5Kqxd00U5GgurCOONe1hghi5ofVAoaQYvwb2/1yDEAjnMOtxM5YKY4lUIhw5PT6qRa9ZyAT5L8sL0hcyJHJWiwpWxFXO1Tp8m9L/BAyz19P1JZyNFRZfsin9XldC9W8SPZuVnGzj7VFeczYfhJaWbIbyPy2w6T5R1ZkNs4aDOZZ7E/Q1BPZsETz27cqMwjLb/ilzdGRKgw7CFkWNJL5vJg40tz1TDSn/mUGozuW+Hi9B5pQyqHz6NHu4zVtsoQi8y7bnS4zKfnn4Qevq05a+L7zO7QVzZ"]},"questions":[{"id":"6a1c72789146bdbd03a026a5af19d5db0864da2be34e73478b932a397bae664a/0","salt":"32db68c3fd102946288ebf0ba9dceca53881b47943fdc6716a34dc44a88b2f47","commitment":"1ab2651af886961fb6334346d381a217397038f7676bd449876aac17cb6acab3","boxes":["4ygNsqR7YEDE68RNA4IYZqwe/tGFMSTlWidc2lYCdvD+4T5PkCiKC1WkBEvlCkT6WvEYe2j0KMZNgrk5kWoScwjKuKh88xGV6vZ/JsjAkoxNcP+eBKWAmSZlouGymrGEnZMHFODZ5ZCLjVcRsgCWQbP5C3bUQsu3EtsRtvQ9+F10PHtLKOdqY0FfzHtCZE8HOA3W5EUhvOP+QNGv81ow9Xy8T4OXx6qdIf6K/zp2ODiFN8lscp94NJ7x82EYfhUux/IYHqPOdb8gyitZI1OWMIAtH+BQvh00KkpxDg==","b1RPb5Z4iRop1IA4MlvyCk6utlS08StYUtA4qOi3ysJ2LZqa1gFp/JZEQU2F/NBVN+JgLf7I74uIFc3z1ZS5rxUrZUTIhdMaPHBXPiZQhDSxY3WE6yb1Kd8nFgvG3GyNdDaHjGjP2Vi150s+VPkRLqAdNyes3a0/1iRygcMbYUAHfiPG57QJ7HaUJxU1abuGkHkm2g1wab6sOCSjDcyV+nxiXHf2FETxRzbPxS413E3Wd2Ucnwd4HUYZkvdD9ib2lQ8vy2lQffXhlU3BdwLuC+TMpp3QqptjUZCVjw==","XlCf/BdGfklOyzsjqgdsCnphayTOjeZht/wjbfy1LbmmQHz1lHDIjCevsWOF+HUvHjWdaUc8Xp1ZZEvyeCCgHkVRMBUGIJhs1YKQ9bQfOPCij3SiPc3/RaMmpdjuGnFkTAwTpChed0It4e332Ugqb2k5iwOyuaUHR5nAfciGlraIrdUpM7zpk1GpZ4mdOi1yV/0K9Cs6tzu6tbwX5SE7ZBlk402AsYuNw+5q7nfrbx7cfGWVxmD/KS3wLuN7Ab+KdXAJIquKO7f10UtGzwMqxpe8q+jH66sSHB1Frw=="]},{"id":"6a1c72789146bdbd03a026a5af19d5db0864da2be34e73478b932a397bae664a/1","salt":"b9d722ca0fb651bc4d6136ebe49612ccce1f39f874808461580280b4b1915e64","commitment":"40f411ebf2a593279a0ba25dfdda347706c2a6f567ecc67bba5aca494e12061d","boxes":["KuRAYI2z1qo2NlNjU5OVAql3AjptU4p6jwczuR0Uhv/SNVlG7/L3TPagSToSiXVQhy1uzP1z/0WA54pRvY9SOgxLlmUtrhq6OhOq5ZaTd2QW2nO1sCSApZhkBg4A3QmrPq/pnhbHPt4HdZ//XKRkiZcR8N7xGICHBGWUr6oBp9tlLZ50E0oJHng9znsWUsBhit3GDHAHcakOhAK2Xs3FXNNA5Kevdo1KV9/id+OEIEmqmSbYO+esG51IGsb3OvgkLGMKrrbKkDGXBy38FNAgPr6J8ytrHjEinGA8yD8+Qv2BRARDbA4=","U1ei+jgq88BIXiUU5dovX8ewba+uzVwl1VCqQ49pdtOs5QToU7OCU6Un6UxBnw5VIGsaeHEVotzWxspwgRtFCQLau8Q6Kp3GovWBOoCvATom7JlhnjmCzxxWyT/2MQS9NSbtkpjoivtXUYubMgabs9U/ifknv1ejazldfN0HRwR9t0NrysBTBApatt3865O2fMv2YrMiq7ZPo+kaaF7Ix78naWxmpciGUKgJGU0earQ1F+LF2Uul98YAd/z39Cnk6mMYJNxs91jOCwBxc4ockMAbQNiRys8C5gEgDFoyeLvCuL+9C9M=","petz5IWv9vmj1B0PQbcgNCSc+Mz2c72KUsJZ5f+CHe8YQDZMY+kWTvAjAw5S3keI6V80p4LKhxgovVeNDpjbdtprCdGr7c+/NptOpEm9KIjyJOl+v0EyV4d1gXwgTCq/GiXc+WMCCERf1j2SEmudKOme5D0OLH6XoHivG5OPMpnTJyIAuBtGxI0vymvF1SaRpGcsbW1ap8y6YdSbDZ8CdicbAgqARlCvTv1JosAR+W2SB4R6fXUcRSN0FoRAVUeFlZ+baUTo9EqX/geGV3+jCg7NzLTTamG1LT2y7elujavLBDn6kVU="]},{"id":"6a1c72789146bdbd03a026a5af19d5db0864da2be34e73478b932a397bae664a/2","salt":"2f138cadc8a8dc1c5926f4c49f363c1dad6f256a91854527580f3d8aaeb6db95","commitment":"a9bfc58be06138d5c36189db92696015a096b71f9b38af0202c2d4d64aa4611f","boxes":["MGqbpoKXfBPaQ6fbsqDOfSTEWDV8EuvlHiCH1jOGtJ9ayDtNRsGQdDgudZUtkD2L/H8nfdfTZkU7K+IOBKx//0KZF4sXJXS2Cj5NrHz3M9aoMPy2ULfAhx1ONBY4q5xnFKbjg5y48dLe81b7HQwTbUK6TkYXnC7vkBI83CUTzIJ1iicYkfPXNP1EIpKEMnpqZDmDO9VX+LYybJGcxZOy1QgOO00olMbRrBwQmGWL2wl8Mj5OwyK++vu8g4olQum+3Bo8khTlHYigeAOdt4xzbhN/UEsBhGOCH92rOQ==","sR5m30iIs+CIfiND0xs81/l7Dp993oxRTA6CdiJlieVrvL1Xuwt/R9AsOag4xDaIkcg+PgoRs4/BPcKGkmvu4gI9R6+hYEus7/UwgowsNTDScC8xcLrEpUwjjH1zyXgBSpNdaTMyXSE6ZpCRQ/i/At0vygS0gcSkBItt7+6N1iS5jdrm2txEaxK2vO8ZVaI0POA0q/eTH6WKc6H3QWXKKowVQijx3ABWqdKW0e7xNKO+l5vC0NjRJEfF/dxlID6tz/kb9PuKh+/Z+Aud+LRTdrTQ/3WdUK0cMUT62g==","IzRmvXdUNh9QHiR53BHSCSoSvgWgFc0kmWVELKV7GtA8CuOeGCVDSPhjOQTTLs4M7ZThsE4BUmfyaLt3dizrMBhbKIxfOXR0NUmHAeqZAuwqOgiTNs8GlLcQgMyEDbXjNb6pl/YbaewalQ1UWuICdBckd5c6vsZQGiaRE1z7bz6LUA7v6SZxOBF9eaNoMu/7rCpFa5g51Z6aOFVsJNZ5iZBLqNGmBgfPOoNI2KZTu+koC1/mJczvpB2JJ6q8B1pqCUzbyYbxSujmcD/rlX450/lJrAySjCHxmXAMEw=="]},{"id":"6a1c72789146bdbd03a026a5af19d5db0864da2be34e73478b932a397bae664a/3","salt":"dbc6eda939bde88e136796568bccaa57821fa3ab7e9e61e1821e8c56dfedd520","commitment":"0a8440193286b76872413cb1e96ed615f386ec405de6ee12cc755105cb428758","boxes":["/qsT9xrgG0FLLwBqP1onpLjGEx7Kh0A83+K6RZ2OLPnRLFtTPlzicrJc/D533hAqzIp0B0i8+wDCBhXdrpKTdkAoeyLXZgs0J6XUTEmcqjlPK+Ze9RG0a4/u5kRELVKxDraw8SIEal8EVs5vFobmCDuctmTOLxUPu6xaJMHoloRcsWsxS7v6cecyFBxrJE7FI0/8y3kTWA2EGsf+H2CXrQpDWQ7KREeIV3qYmjQrdQ1WDyNHcxvhR/csn4Isd5xb2x+/drPH9NeAMexcnkRkq3Sj6ZTVnFJ0bazmq21yHEIcEHeEkbNXquRqZiBa01stVYcVWW4DA7BgoSBU/cXe7EeUAc53dSXrHjCKVYk4YXwXw/fbrUYYgY1qVmyzuJFwYvlbcyh+ievHPCJxdpjyx9nLt/qdr6GDT6BweaQBQlyZcLtmlAYKiKJFBBMHHkR/YpJJpRw=","eRK8ZJ6rofMEOHypfK8EoUOAOlMURSCuBjWYQIaxyd+zhIvNWxbrIBLtsUU3JeW5124nFAfI6Qj7j2mCwMky/eVZnHzz1esBaQARinJGgYT1KLZrgNwYtB6r5rBg5hiYq4B32JKLSGBbJyNV6rHemMdIW7yyg+HAxVYqYYU3RNptNp8yarmv03sgiihVZb4OFFVgdslcsUuEgkcvPEFnGbLMnxBBj0ihcQAIoImDmPKGU4vqG5ofTUBpuoUoI4UQAuCFSCd2VmZHYGPvIrX9b7DWSH/rME/N78JRj/ouMzXX0lZNtvlVNM3G5ciMSyHiZsVi4UijDZk+i9UF0GCGSJDsvlIMXoeDCeK2yGWaJDFhmcgG+DUojwEjVA8XPkiEef9QPn9Tp3V4XFDElk/8b1gFy6TLFwah1l6Jdjj81TPa/lSUKsSaWhQjT9+3LsHZtnX3cKE=","j6StgRcnsIOJIksoS6RMMUZGBRO3mI15eZJhDt83NLY9j3ax/dbdvgj+R3sx0TlBnKWZLh9/rzTx0idqXZLMOCpMXjzVsCYjBgwHxGcoiMMxENZHiPJzvlPaKGpFfG7jWkUNmNiV4nYwB1Ei7rGRvDReXooK9jHPAD/b8ejmYav6qqKWYP8/yK6O25optAYOiW5HO/EaqNc11ncCB+dtcxAA5mWBid0mdQ3zWPQBcz4Jg1v5A5C362fG4g8bm+2DaXqbWWWlQf26HDfXGkJbRTexWV66Ak2VRy1U8FnPJ05TahZXewHePqAUJ/CPYj+WlxCv0uOVej3Bl002No6ieZmEinJ7oFnQ0YPgteq0yoa0ihkhAY6uawKjFTg91yXnLGSjuJ0d/nRTPdtjHOzowqmtvfo65fFWtF5YsIBDbj5u1OS96PcO3mtlMiED7tttVEViZPE="]}]},{"id":"04","version":"8acf0d47d5c0dfde07f1b1052ad646c5728701ac936f0a32a11f267b62a33527","prediction":{"id":"8acf0d47d5c0dfde07f1b1052ad646c5728701ac936f0a32a11f267b62a33527/prediction","salt":"cb4ccced00b81c93de94756200361f68e4848074d8876240610bd32039a6a2e3","commitment":"8039447a8dea7a338fa0417af407b92a30caf8de0beb566fc04a3af87f20c667","boxes":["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"]},"questions":[{"id":"8acf0d47d5c0dfde07f1b1052ad646c5728701ac936f0a32a11f267b62a33527/0","salt":"cc67cb02cf81b79f29832ec78af213c1b2797f6d10038b94c7fa98ca08496cf3","commitment":"fd73c691a481f365ee34cae04ce421fd11126acc2cacd305b67d4b5afa33b70d","boxes":["6Fhd/3Zi2ii08Q5KilNzlOQ740ecUwp4Tm+AunaGSzUoQSg0Dti5I30u31a+u5dRBq8Iyw3z1sBJJmZ7OdAaWUKAXLitysGT0LKE3wG8QQCTKOchX5V3CN4qeKW0f5hdb+sgz8i+CFPP+qXSGiO7i+dh/zGjv71D5SWxplnMb2keZdhN9q3PEPzzotkQgoSSbZ428VY0XHvwP2MCNd6efpC5E9tp/K68b6gnsCQ65kh1GWilKLtZ8DS3OMLc6ZSnxK589r+F9bENBuuB5eAMYtdzJV7pmH3xcB9Q1ZYjQu0fJxF5mVakHOPZb2gbIorHxUkeY3N/","wi3TheZ+3+RdD5BRy3JVzdwfmvq0SNBG02VXJfAvju7aSWB1ziO9/fdUz4j93muADjLYV+mT4BtREbI1xXD/EC90Arjelw/hw+IMZGQxdS7SFqO70LpLWP99ZswRkKiiw+hW+pBSEQwMoSOGq6RZ4Wl7SLabDp7505bClM9TYgWmnFZoiGpAnFIHGCJ53D/0YE26grhIN9CwjjMRFHfg+mC18JgZf8R2utJy9D137cXM3IIIAD1TCoYJV78rg7bWCkA7MdkaMujHM+c3WI5Kgt3EdIGU9WwiTsMRxpltJrIItrN5f5G37moTqB8D6bbXBG8zcyF9","j+MGls9BGvt7MLHRIZAMIgg8JVJYYCPwgp5MGmqZpCs/0/7RQDq7md9x6872z7LBZ0bMg4fpVY+A1/YU05kqousdvOa26zHx/fKFbCnrC61HkwOjk1RS4ied87TEVPcFoRifk1GSAQFUaFuR5XJ4IbaY/UfE6yQp/GPfBjcxtXkHfF6eish2gevaybwQK2DWoVq4jC5OV0ls+B10Nbou2fzhew3mrPco6Y9NmD7NvEZ+knNw4cYVJZpwV7XwR2jHwwCYq5qrBBIWcsFsPFgRFwN4TytUk3f0aKAlnaR3Bdwr9fztyztHYHKpGhURuwgD2w6vWApV"]},{"id":"8acf0d47d5c0dfde07f1b1052ad646c5728701ac936f0a32a11f267b62a33527/1","salt":"103a287a5cc677a10cce7932064cca767426e11626501068b31a2af85028a766","commitment":"1241430fb6363db7a6c545fcd31bde107d64e5f07f5c386b8731c17a0cae3d50","boxes":["NdUIC8IVQ/DycdQuW/MqLawQPfByF93mclLuofqx2eerQ9arldjvk9AgC+gn5ez1bpArDGZB2HRUqBDw4yxSS8jHy8gORdyPra6eN+wjfyNwXEU0mYyC1EIlsHu5it3QdBQat2RFjjVa70i/S1XaWtDyo+YSY45zfOj+1PyFXuZdHZL4bizPjAjKlPIQruAJj6n13aKCXd3E1OyCh88a/Jr9tYSWJGAOkEDg3n9ASWe4YY820vD5w80ACbMhmtLkQvBNNbemqBHqA72V2sUlPasA1SNoU8LT","ZYoF/gPdVmWm6jwVyAU9ynUw3rfIE+BNm2sNm8uevD1HHBDN78EG8ImJMpjlZimp295WkN8sHrAbFM4N0E+tUiwIC298NWA83h7gBtE0jV5US0sNuy6mwaRODTe/4w0Fe3zy4GcpqWWt/O0QWDYS8bqNZo1zvF4gf8ZKMQq5wMftRQaM0E+6uJ8hbA1YPnFmr+lDeppcbbu70erTEAdzffo5lodBaNbgtunE6nPNGLffUnMW6sqI3IKrqGGAddiZ6/wBSeniHU+QDqcB4KYoWGTTe8dtgB6i","JvQVnE+0HwrCe5Nr3+g2PhqNgbpd8k5FGbCVHYtSK1j6HuXX3lrAstyTkv/h3r+kK2pznkfFdF88n883mqjwbRIBnZz7zPHGQSlRNI6iX1xhzEklEzeoWcZjuMgo42+XAVaGMATofvOTaJ/rtbhVQvz9TTVQjepp5G+e8VPTcYZEHmz1jxf6WM/oxgRrTDUwylPkqrx4MU7lNctQ4kmeft8POBDmAtOEThLhFc2l5NAMDLYRg9GXrs2HBcIwzn2xombYAL/cKiHiv6zjgIT1l0//7rfYXgZ7"]},{"id":"8acf0d47d5c0dfde07f1b1052ad646c5728701ac936f0a32a11f267b62a33527/2","salt":"f240bc6745dc961aa3532e1afda1304e38c0bac5672e3961f612aaf436718c5e","commitment":"a50911f7cfc303ddbee5ca360ee83c38694888f7d953ca6e3e830de53c81e807","boxes":["nm1ivScmG+zWUbi/0XT3kJQ4hqa8LLQAgYIwj1F/1Qeyhs4bZGSXpA7vJh9Sh7hbf8py+86uOokE0s3/EpMG1Irh7MRDpkz46W3fkNWFVEBR40UnfahV9m2lR4OrhkG8rdEhbxXCFMgDSh5Kr8ovV9+3ptnC4iK1+lyFrqXSWrntF5HPlLWmdTNYj67Hjrrcv7HqwcxQrzIf5d9tRmYjIn6W/Iw02oZlUWynr/2TPUs7H2nQnoWym9SvhZZ7BbHTv8SRaAEaRzD90HmGzQ1FAHsrbIA88aYI","CXQyM8ty5E9rrHC/3YDqKmFUQYmXVrRDaNOz4wNxRUQPrng4Ev6fW1aVMvPwTIXQJ43HB0G6ckYDXzcDknd3UABWIOJ95eayyeEnwY8UVskb45ok/nlokTo+9R2PI7idstMiO1ofJF7kVGPxoQv5ORohvI9nFATOcbuJs6DkmSft4PebJDZvBySiyHwlxE8VeBDrkAYGm4TDaUotJxp/QLb5yGidA6KiRIxeH5Jv71bC9Z2KaL0lvuw+f6aBx873UCY+sgsXaOQSUXdKQ+Lu1mchQAnDSqIY","yOj8vR+1oe6x0MK+hEl5NsGr8FOfTM34RIuhwOkobkqynF2EEqlpa+L/DeR38KJgUqpdAmqJWy+z4gQKXPWVhVwX6fLt0m0ToTPK6E1Cv/w66CmIDhO8eDNi4yNCbpAHf2wX8nhrqS2lHNQU1NJjVKZkjQ9xrHiNvHxzvpDfjVZs5FpQ4O82lAlPV88A8e/QYfXxsvkA72ZfeKrngzXHik4e6x36pXKkM3fmBXfER9guURTyuIDk3+WogqsXDxequhQzYOhSeYxs7bZjweUDYujBCPyotpYL"]},{"id":"8acf0d47d5c0dfde07f1b1052ad646c5728701ac936f0a32a11f267b62a33527/3","salt":"88ddb56b656d3dc1d157aa2a5da31907ce70aa34af09b80cae0376784b9e13b8","commitment":"d32bc583763eb6e8b19abe913bf35ebf18c1af02b183cc0de600b04301c62cbe","boxes":["gtkAgQUl6GN/MenSWxKd9x/SnOl5o9qFMvtsVqr3V7XS9OKkbN0GXwVbB6AxetF94ugkLOfpYfZRyjv2LPq0DuqlFtirYodp7WcjpLxG4YTUbefi3Y072tnoLSh0F7+i0V36N2PeVQ8pQvURLMckVugtzEOShZxi4YIB7LSn3H0Yfi1NPmvJa8jIfQFh9cG4by/4RJCg/nEaDc8yVdzDM07ZAMb0JCaUbcHM6OqEC0D6/NPGjquJTooNwd1h1zBO7nMueTbLlDZa5odOu8pObSDn87U955jBn6+AAQglCcFE98Jd3MBabSNmew1woyjbah72ch4QvUboxmeal42S48DzE01Q74uO91Uzidhc5EqQPu2gBAL01jVHFuEi+ib4MVBV1K9ndzlUzPNa5Y7H7u1ALm4j1DgK5mn5ckVLrUQFfI2m2pAxRrW0Sm/Xo2jMZMmkvz3yxZc/P2HK/iRt/qm9jnmoBXeKYfmjVFE=","OoAAfuvXFfc4SZf81rOR60j5BakBMZnshIN44u50tSef2NDU7byLWH4mXKvfdWEcxhH3aizGmlqggG/WALnWjMkYa/2QWDc1YtDaXAUq/mKVGd2Y4b+SneeDeTE1s6tXyf9ipToEnT292hywIfMPZjLx2ITV1fktTU/qW6VNmQkQCpJP+ni5cS12QzkeFbApTTCYW0CQr0ceXkPX2wpgZ6f4hz/szd4x/24e/OrEvqDpc7hS27CvxuhgW2MvsHezmTmmH8HUGvktOs2kKUfQxuAg3nLjoM/4KMMCeFI2jUDHaVqlz7eXV0zl9pHPgW8LYwpdvSz/GXLL93Pb+S+ywSFgdM0RVKqgjIjtoSTLuOUOscm2nXtVLFv1C58BhLig9/aL6dXYwBmjzrJVNG8/Umzv5S79mO/Dx9EoQd2FYloiCEA7KtqpFibkDL/AV/HHqAVxhOfd3/CGiIfBEA7pV98MQ58n7NpYjo3mgtc=","5Qcer3S6tCYuPLlt7u1HJJMFBqCku9maQ38S5idqtf7xUaWMMh/TvXY3th4UjhfNPC6z0fyK39WFKdEZ0jv1cuoMVK7AF9dV3W6WKPU+YF24cUYhRIlJUtR/1679jfVQJEMqMjObqxQoDxmWgLvD+QXnTJZatSb5SSKKpiuZeb18dPB5KfQaPd9sFDckgmrt6DCfgcup/zDZP3688/KRvnrGIm9hTJyGLDY2CoJKyFDJhx+E/OQXK38LolAaT8WAQRA6yBZCbmBr6gBbcIqT/hnb1H7rS5HR9BV9EaAXDECw7Xot7HqxfjHdeowHmSnzjyfTllVjKKNQbsk+WhvBZQYLfQCmF8Z1tytPmJM5clUn/ZrbQaNR7F2awjc+bRpD9+J4tTFqoJgWRJ5jAHBgNiSEL98V5trMnKvFMVplTsxH9Y8xPL9UoHr0lP0EtPXcDQo9BKdKcW0suanwFWwX3S4y5FD6WCrXcGJZy84="]}]}]};
const edition = {"locale":"en","dir":"ltr","ui":{"language":"Language","draft":"Translation awaiting review","book":"Book","overview":"Course overview","contents":"Contents","notes":"Practice notes","export":"Export history","noScript":"You can read the examples and questions here. Turn on JavaScript to run the code and save your choices.","labs":"{total} short labs · JavaScript","start":"Start lesson {id}","project":"In the project","intro":"If you can read JavaScript functions and arrays, start here. These labs work on their own. The full English project includes longer readings in `lessons`.","map":"Which lessons build on each other?","mapHint":"Follow each line from the lower lesson number to the higher one. These are suggested starting points. You can open any lesson.","follows":"Builds on","begins":"Starts the course","lesson":"Lesson {id} of {total}","questions":"Questions to keep in mind","predict":"Predict the result","listing":"Starter · JavaScript function body","help":"Help used on this lesson","none":"None","example":"Notes or a worked example","person":"Another person or an AI","save":"Save prediction and run","hint":"Your first choice stays in this browser. You can revise it after the run.","change":"Change one input","starter":"Starter","repair":"Worked repair","compare":"Run the two versions to compare their results for one input.","edit":"Try your own repair","editHint":"Edit the original function body. Return a short string, a whole number or a boolean. Use up to six lines of 72 characters each.","trust":"Run only code you trust. Your edit stays in this browser and is included in the history export.","run":"Save and run my edit","apply":"Use the rule","applyHint":"Check each choice for feedback. After the last check, find the rule in your practice notes.","transfer":"Try a new case","check":"Check {n}","submit":"Check my choice","reading":"If you have the full English project, you can also read {file}.","all":"All lessons","next":"Next","seeNotes":"Read my practice notes","empty":"Try all the checks in this lesson to keep its rule here.","progress":"{done} of {total} lessons practised","history":"These notes track what you tried. Your export keeps first choices, revisions, declared help and runs. Clearing browser data removes the local copy. There is no import step.","back":"Return to contents","practised":"Practised","inside":"Inside the repair","input":"Input","fixed":"Repair","returns":"Starter returned {before}. Repair returned {after}.","running":"Running both versions…","lastEdit":"Your last saved edit is here. Run it to check the result.","saving":"Saving the edit…","editResult":"Your edit returned {value}. This run is for practice and is not graded.","receipt":"First choice · {choice} · Saved attempts {count}","choice":"You chose “{choice}”.","started":"The starter returned {value}.","match":"That matches the rule.","best":"The best choice is “{choice}”.","trap":"Compare this idea with the run. “{claim}”","reviseRun":"Save revision and run","revise":"Save revision","unsupported":"This reader needs Web Crypto and workers. Open the downloaded files in a current browser or use an HTTPS page.","storage":"Could not use local history. Keep the page open and try exporting your work. Allow site storage before submitting again.","unreadable":"Some entries are unreadable. Saving has stopped. Export your history to keep the original entries.","different":"Stored work differs from this lesson. Your history keeps the original answer. Make a new choice.","mismatch":"The program disagrees with the drawing. Please reopen this lesson from a fresh copy.","noDiagram":"No diagram for this run.","notSaved":"Could not save this choice.","noGrade":"Saved your choice, but could not record a result.","noResult":"No result.","lineLimit":"Keep one to six lines, each with 1–72 characters.","badValue":"Return a short string, a whole number or true or false.","codeError":"The worker could not run the code. Check the syntax.","timeout":"The run reached 250 ms. Check the loop or try again.","startup":"The program could not start. Please try again."},"languages":[{"tag":"en","name":"English","dir":"ltr"},{"tag":"ar","name":"العربية","dir":"rtl"},{"tag":"es","name":"Español","dir":"ltr"},{"tag":"fr","name":"Français","dir":"ltr"},{"tag":"hi","name":"हिन्दी","dir":"ltr"},{"tag":"id","name":"Bahasa Indonesia","dir":"ltr"},{"tag":"ja","name":"日本語","dir":"ltr"},{"tag":"pt-BR","name":"Português do Brasil","dir":"ltr"},{"tag":"zh-Hans","name":"简体中文","dir":"ltr"}],"fingerprints":{"en":[["da8197cc1f62573a95b3015e448bf58b43c24b0de48a3f1fa134f76f743e5954","c89bec9babb0e6a4ee0ad9e01855bb1465ae39bd99be40fe86af650a27d2f03b","7410d07a8fd97bc517654ba429f066987bc1645f583debb8987e03994bf1993c","8130a3c15e581e9c9a38ea90c156a55f988c775543431ceedfd4c3e52ae093c7","cd4c667c12880e839d8a81d481962550c0465a984c5f59cece7cdeb20efb0acd"],["08bcfc8fc72084d577578700a43ae00fc180d06334e4a8313f4cff10d4c15ffa","2ce524d29344669e4d83e8efefa4f6d66565f24708a964b069fa3b79a90a8800","9e6445740993d47da87c03da5ceb0b4f56958458ef61b2c2c108eda6b4f134d3","2fbd7668b71d0e54acbf09bebe2801c10ddaa4b0d6fc5c6b3eb0c65c23593d24","d3f2093f3d06c0b4f9e81089fd1ef77dcd56060e7c0713c59602a2908238609e"],["bdf472f0f5eff8d64dc2e6741195a9c640c75a8c45e4d31dfb3a5d37e15fd882","177a3419ef3820164bd9459a013a150f4a60e73e99b2435acb28ead307eeed3b","d19f833409b30de301ba3fd68a85f962f87553f26b8c558002dc1926d56692a5","e183b6889dbd9ded77e2948d43cc0ba023277cdce7a6b06e7b3296529c5d4046","b77c02746279de043ca9f342ef9d75dc93392afe852eed9cf69bcc7031a25360"],["6c30b8153ffbfa857cb217e26728453bae5f2ca8ad274d1dff6877be993f62f9","44e3b4bd63d198573bb7ee44eb72d8e95f6566cd033659071ec37449beecef75","db6d9788674bfd2c0477582d2d20ec7b16bd27735c12f6368f21403ce1fd8bfa","0f99047b4b57fb86a7472fb6ca1f7fe1f9cdbf4f9b382f337b671659df6ae915","334422feb315094a1819c0ff9236a09fe52ab43e8f1f899e80f0b050b153557d"]],"ar":[["bd6e1fb0715799e2ea44c9fddc79eb13a785b14d09593b6b8d2c62cbae279add","171cf6facf4e49181bbfb15d322382bc69fb21e5488e8f0134cc5d54688f17dc","86f32d7bd4b4f929519e3d0585d7f79821cda3403c11035fb55720699a9a784c","5ebb140b06c81b0224ce8229980dcc41e67d7d88a2bbddded9c07ec00a476f6e","6699a8b3ed31998e0775fddd5943a19b6d54f47917aabdbee23c87487b16c7cb"],["23dab77c13383e7a00f94e34ef2189dbf3514d40aa8920b1b8089ef659af5f96","312eaddc789f9e074ea0737c9831fbd9c5658f371dcb5d0f323ae7bd07923024","bbb7cd046fa1062bd4d245931f2052b7999cd9d1cef2fa13a379335541c00ae0","4f5df1f6351d05c2b50322e0bfc54b47f7efb2c4b08be4e308a29e542ca5db7e","952ad71833e06530a8fb500be2b035d6ff3155e82be6391ba4244faed7733edc"],["d71257e8c6ecc506b567811f0b8a867341428e7e1b640e1c321e3db7d6ab613f","7cf7f297539de6c8908ba7a69ae8db003863b31664134a23171720faa2f6a05b","dc7db26568aa99003cae1f59b635542de7f0b8d205a9bfacd5dbc4dd7dc54a04","704297bdcc466fd8b120c4bf004cb92fae7575e7a2400ea91b99cd8ca9241f59","81227b763f98b5951cee056ec106476ef6c53299a75ec2ec35e8480c5c890eee"],["a1a7ec38270481fb7cea75036a37b9bba5ea947f0d50ba1dbf30ad527ae8b855","802b45530a13bce7550c406858f8770312b1b9fb7d502f57b67674ad7fe9dcac","4158411afc6927c10d5ffaa34837fa63223554507e4127c8a374dc98b9484ffe","74c9b48fc652b92e32b224fd622d4bb75ab7fef9f935988edb25869c78ceef28","ea5602d3e31565f8f544a2c267406af42c112ba6a760cffd76a5f89ee856c419"]],"es":[["bb905791cab9b0738ac3cab56c6a21e831a27b53c1f9c3ab09f6fefd1f12fd3c","7e55aec1a77f3fd48a8851ed189cbf1721120e72aa8f0b149248f60495477fbd","da21327f35546ec407694eb9c7cae488afe1a9f5744e2b55424d9b46efc664e2","5d1e70dfb6c4568f72ee16dfe4a94cb050d79d29ecb7d36012cb13102989586d","1e448aa78c19f68eea02cd1c1a9e8272593ec8b6e2ac0efb34890844af88d670"],["15b9e04e297d1bea2b26ee2a1a73dee81ebb878866bff22d4f7bad116c2befa8","0caa8c385a67a71704995f4591e806b325edec1f687dab1988099e0dc00d8d04","1d48067be403981e1c292a1651b689d416af5f9acfbe448f4be921936f566cc7","2f25e3365a3ec5baea2f4244cb491c340a89ed322ce301a94445fc56a8bacfa5","04d0b09cc881e0f592d991ce213107edc4c8243f1cf039476bd30303fca86457"],["952eab524108d47174384a60f9cc78fdeb52f4cbc018dd9569309e67d7cad3c3","e2c849af94c1b53d613293198c8b57d29b4b9fd4751ab8bab799596a90785761","e4c996fb999a0ea99382cd5c22afd0498c2c2a1a1c2ff172e951cb0cb90fe38f","c627014131be9b548f2c42b3a764daf718d52852c342bef1dfa504546a09ff15","15611c7ce778d2a45c5c3b9fc70e57b856666831aeb33ead6bca3023e7627368"],["ffed2681bc4a54324ae0764ff81fe4e4915c4bacc1b4cd2e8e89173fc622d4dd","2617c4d1d184314d1470c526114c922f804a6caf2846582acb74e1838353db9e","fa42eed3318742b4c0d22869b7e7d73bcf926fbbf7b4b5793400e9cd85c30d71","9352da175e90ba3966730d7a8b509d1aade16f6f23a26fb4d7aa578ef6698c95","824f4cfcf52f98d7146b06d84f7f27687cb248a936b98f77e95a82ae9aa87026"]],"fr":[["c4e7a021202e5483e03568fbec19021f727ea0ec0725c0db3eb617284913a572","295575e6c8cb2cd4cf48db74b7dc52b0d5ff94dc1410b83c3fd91b8cc25dc0d9","d77b682f42b4f3353d54442cdef1763efc1cb0e15cfd5f6c2a41e0c746607876","9d7f7fd3fbf30aa05a485c9a4c2c4147111e11dcb421e1d0e4b93bfbb536ff2f","c34d33a86623f23c6600e0295b9393baf50cc8be21982035639ddcca01dc18ce"],["8e7892e6ea73741ec95924421802f246b094f18f6b1a531985f37ae28440b498","d6c8ef4ad45aa27b56ff415403736d70036c7bdbd1c4df20ef5ec3942025fd1c","9937ba0a55edcd86e2e940a978a57f5c2d094241f9218ce06a42273477a309d6","55e8dd39ad46f685407ba18ce400a5ddc2f04fdd44548ac02e6d2cd70e0a20f1","79727afeda017c74c5f4949a61ef2edf2891cb036785617d590f2b686fffff11"],["547adff105e1e4a833187522fdb617cbcbd98b2de9ae647aaf5c7f40e7e43ac7","18bf377a20a3ca9db38ec1ec3fdc29b4fae0a52c3aafa6e2306f9f5eda959214","947ae4098942274f76796bfeb71cdac1bb35b43a9815dc874e16d41f4a512b65","eb8b838fa2245891ccc8a3bfe7d857b9df8497caf9f7293248e3946fd088e32d","1aa5966b4fe859ea354af83e47437c2e071602b02f880b954480d529bc784070"],["21157b72178435dff010d21bbffc75cfe547711d997feab7debb43a7485ee451","716ce3ff3e6253b99b8565d91145efdc41a74221022349b14feb2ae3121b1fbf","c5b222098be96d950808cc315b4dfd59d3d198ad0a48170669c456fbc4f1e3c5","1e75c22c72510f4079480124a299f3563aec66870cf6affd70e8524a4d821442","5a8bde3a17bd474b5beb038ad8951292ff858f89f57a2ecb7ef44a96ead85632"]],"hi":[["72430bcd3b71f85c01fa22eae10d20b082354a7cdf30177b1dc46902c301f10d","00a85a81c815862f5e2921597dea3df073fefd63cb172f25d08d2b0907cf6f57","ef917137214a211d47e6a2493e2ffb8399cffd84433db7e962ea0ad7e35f9797","29cb28cc7831695c4691331f44e4352de1327af1cf127faa08709c86fcb067a6","5b4c0e2d3a799fca30fd82b0199540b1260ded7264d52992b0e0fc74aeb88e89"],["64dbc5163e169aa4b4e03b451dc9b07f439bbaed7105995a8e10d65d4c5af339","b834a5f7bc75b10c68ddd8bc01ce94b963a304adcffa6c7142e5f2e5652dfa6e","7845549eb97b49306e26823cb2fac53b162abb1ea804a73772f8338f6c3b068e","f98b0509e175408d2fb316a965f550d397b2a30846b8f2062e528a4addd38ee4","9fc188be1f04198a5248f22922ff31f739d0202f1503b4f67c23f1270f9a5e91"],["f919278389d1ad1bb8b61afc9eb5bb9923540b6ac7444031ff35b780c097e96d","9031edbaa85a6b276c4b10bf355c976208345eae4a1d62a076cc6cb0e1d12224","8e7774b28e0bb1b00af6c6e115bc8c2f116cf7f900ff4390b1e7326b0ee974a7","1b64f19986c85dd6285aa38ef5f413c8620eef60fff75ba870fbdd3f3b946ff3","9be627285fb62551428279459a4a7e065ec33b668564ee2d37980de2d7acef98"],["7d2b5cceef69bd82289a27661ba8898c514cc17544c4621c4bbd2ab2388fe456","8cdebad88e256a541747318a61d4cace4cdfbcbc275e7ecd9cd1a87a1ab9cdac","cd404fba1d19a000639f1f207ab5f9a35e2321b9df55f748383021fe822a4450","112635827e5a6d85940b4b44d57f6423cbc1df650b42a249cd16c35a0cdf22b5","985baecc0cfac8466a869731628275b9a05efb85e6bb109b1017356a52862f6a"]],"id":[["97b337799cd7c7d0215cef0792b47e81c247813114a87b77412546b7cfc02e4e","cce9790b6b112b80dfe723ab32075e527de172cd57860d2c14c7e98d6c08e547","a1ec646b84e491836bcb9e7760abb9fe84879e6f5b475b5aedb5cf602ea1d319","4bc1c94a7b97b294a6c8d6929ef052f297778be3554d946dc9b95b021bae0600","5c5b1ee47b05d61b43cc92df09659ce5aa7d8a0598b3d3f8fb4c6ce58635219c"],["5981c16fe66224fef32a5f49ae549dcc56d8cbc9103965e1796f10a206d8f9cd","be32a1cb9f3c87991e41de0d0bdc82957895ff857858829b64b710ff637ec17a","aeda6660eb399133b0a19989360e951848c4292d5a8d1a36bb9bafd58b1adcc3","d1f0b16b29ee47693a6dba2c616352296591ee914ab1c98b02de44d795850da6","90a6effed88314c196f8678e6e84c1fe46378c5345021af6459647eed6618085"],["11a0de7bef2dd38f6c5878b5daa754c4976df45eec0c22450bebc9b39c7eabb2","54129b5e9c745d495aafbdfef84e788b858c023a477aee7c74b3796fbfc2265e","8a3b08228a2a53995861880865beb04f0eaea3499d1677edfd95ceedba3a8d65","5514b6b69b0e0f41accd57634e3805298823ec51a678f3497d2e9966eb8ddc23","70a67d54d8e3e837d3271872204806886a4d617cc90d5e73ee73eecba5905d5c"],["a2f195efe015afd9f1097035675742e98a90bca939b925d60a4a0c651a769cce","9be9deb03796a2069ef23369417d5affd57173fadf75d80558c72e7a1964fc80","f272ddab7c1ede5eb4ef149c46e45ebf1ed6e9baae9c1938de3cf0324564dd93","e18e3d53c39760c5b68f98d34eff95831fc29f12fb24a8a8575be7b331405d89","2fbb36d109b554a028fc8f9c8eda910dac298775ab5664d5ab48048c35475d18"]],"ja":[["4baf1dddd5c260b4c82e34a0e9e5c57359fae6f412cf478952ee4425e61090ef","ee65ab9ea58edcf347b06a9e3be3e0b410341f4ab4b56a0c04999b3b6a31a30e","0f4441ea4a09a797610eb22652d4ee3722b34e8dfbce9ad5d5fbab45849d3421","ffd2f0bbdffd01c7c723dc9a7027513dacd8756dc44071348f228c1ef1456fdf","18b4d58b3625bab588725adbb3131a33e577c8fd7fe5cadf7dd03f37f3f556da"],["58136c1cad6a11ecc36f073a4deef000ce847a2cee7d33e1d75a4c77bd3cdab2","789c7dc2c1c5599e5b858f65971ba2e0cc4a8f453bce0f71a6a4dc42aa6a60aa","30b53d54219ac6e6561b4495a0ab2c1a0ba0fa5c5617e1c72e6c9d81d193f8a2","2d919f0d2c702050341e58fddc1a1a6cfa6a245d58ebc9eb3f4816f35dc9ef95","56bb3a7292dcb193bf55c07aed69d08cf45125fb70b018b3b05adadd66e7afdf"],["865131816c828790dd5b2f7315b0432a8e12318d9e273012f2998e472c1a17fb","f353bba42682cceddd42b1af834e77b2e880b709263464a2740cf26963e11e8c","c323e8a270877450141a7ae09533ce894903262bdd45d1102854f59dbc693b73","a10cadc2b526e70dcfca6084540453f00ad6ac2d9452293ddcbca1baabbfe2a5","8f2ea3648e14f173e2e272e6e831d60cdb27acb5efcc2a0774e79038f69afc1e"],["1a5de5870977fd257e08d303bb5e14f2dae64b72bb93696f074d32bc4ae435a1","ac659647a9067eec623dbbb810e2b3f88fa3922a1b9f0cc7586c348fc36d16fa","718e353c0efcc6034e178526367f1cf28048b08bbb877d1a533dded44b84990c","2ac25f0c343afee7ee1694e161c64bd049ff3637cb1780fc9b4f7e1f2eeef206","d71a5b720dcf74a2b0d7847e3987c59f7bd5bf3908c81f5c14ae43b92f4a9fe1"]],"pt-BR":[["7ec0db9f20b5b153f5487163ab1374f11466f97cc0c7b8b15500a47a5ca7777a","385810ce089e2d590f3e510cb2d2965d580b02ca0b8e0b18e6d1ff908a4a8019","5519d3818d3061424b400aebede1a62c4ba771e6c3d8bbd0d9e74badf567e655","fa1820d92313b6cf8fcc1be73f43436eaccaca32db1c0444618a80bcd09db748","c07d4b408419687748a88dacec6f1cd2882fe704c18f08f43c91e4c63df2d693"],["b6cd843ed217cec2fe27778c0ab31bffeb8a434b751720ff5c1d9a5c57e5662b","3b8ebff876205ae285b402114acd3e35c9c325fb67067599e4bc72fa87d7054c","2768633ca1731c66943ef3c13d604f4db35c887d3f56c79ee9d0be37b61bed4c","8292dc3b7a1a2da51a418982a5e769a3fb26ef3c5c3e6d202c13b5d7ffc9816d","a2189e9e8f736ee0e00dbabfb94b226002d57e9952b003197e6932392e087abd"],["18484a8acf34ff83bc907f0d7c87ff3a10773475db5e43feaed10d5d63a6f37b","a349d8554ac2f36a9dc8677eaac3357350e644253d07f10b62a98c7294c1b374","bb6c097d70ce53949e77928bc298ee7375b8e712c7b0ba43b13f81b893e8e087","368d57e9ab19e406c5976379f90a4f0c35673f63728091a5d1653f72b44df39a","83d6be5d2c21545f596ef52dffca021f1390075ec42ba7fff78faa9e4145538f"],["bf331f4b8ea3259d72879b5316029fb492ccd9a00e11350156a52e682ecb4e7f","2522028aac97b268925dbefd3104d57ce3ce38864aea0d6bae7999b13bb88cce","665f1ab7bbf2934b1333e48907a401beaca3dfce3ab3db655bac4567a30d82cc","11cbee78034d96795aedf8a45565a55680114ab7feaae7087f77c8626b02a9fd","6a72a033963f7619d200edc04c8ed7effe5df8fef807dbcbf3ef57e095d080df"]],"zh-Hans":[["f1e8ae9f7978630bb266c0a7f762a0c8e5f0c5f040b98ecd778c90417d559810","afa0b10a7f7bbca57ab78fdee71b92eb3282165592d475c4fd0b34ab853907ac","b96402136e8eeda9d8aaa5d0570b372960bc9e3981497066caeb13c72d57008a","2bfffa43c15620be151edacd14e65ae269f5c0b63d8809da8774f645155c4c2b","c3c0909dff274f940abfc60c48c1e5f66c4730791f357301112ffe8aaa0164fb"],["600f4559757e8d213e65bfdc61e99719ca25c7f2db4961e235f4cf29dfb0beb0","426a809ceca33cd8fe17549ff10426813979375307deebcff8733b6095f04cfd","41b379944b026a0c1b2228f8f1764efcf6825f2f401c6ab1f14709cb39a4c076","9db174b0677bca92117c1c4500050f6b69f0572e45c386ba07b736694d6bb4a7","f4d7a7175736c95acdeeb101ff2c5215d7a64a1390b0984f21f743d574027abb"],["ededc90993f72e1605afc79898e9814fd3bc94f4038c9b87e63346a7acbb11f7","07e69fd3765e4aa98cbde74ef1733bf1b094ca5c508a6038dd85fbb4d4dfa669","6c116d0bb7507f1ee2b6215dcf3b8528965e6a7aeaf17a0bef7aa631a4b9b629","afe0e10940d991ef111e5cdeae56994a136bfc4031502c6dbc3b86d5c895f819","992d9413848e0e5f7524b82fe3735f566e12409c4162cca2d06112bbf5171d02"],["540eeb399e0d602da319bc2d2e96025832fd12b79d3dcf1891e3f7fae6a73a44","cd2f3aad54b11c705ab922b842c1a9d58d9c218cdedb9c876812cf570639ed09","07d6fc5037bd90949987a538e699b38191d02d0db605f3e96ad5895e50819dd0","13500b37b6ae04e766058a151ee529f3f38782fa70426b81717d1f733072067b","126e0f6d520eefdaa97dcf19395b4c3456d46f1d741ddeccf50231e8756d04dc"]]}};
startBook(book, readerCodec(), historyFor(book.id, () => localStorage, Boolean(edition.languages)), () => runner(edition.ui), stateDrawing, atValue, edition, format);
})();
