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
const book = {"id":"packet-analyser","chapters":[{"id":"01","version":"73a03ed5caef6e942fe8865bf3ec183909636c36036ecd040f32372b9b97d1cd","prediction":{"id":"73a03ed5caef6e942fe8865bf3ec183909636c36036ecd040f32372b9b97d1cd/prediction","salt":"bc9dbf98aa7c8176b3c9fb0878cbc0accf498290f070791d1439ce9644c36d6f","commitment":"fbe5d92856b6233c4677be8621dee3210d0b788a36bc4f290e0b0eb93d307e74","boxes":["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"]},"questions":[{"id":"73a03ed5caef6e942fe8865bf3ec183909636c36036ecd040f32372b9b97d1cd/0","salt":"c80d6050c98f9c237509771d5e3fdfcd13a9a36d5b57194cbd90366a8838fd12","commitment":"a9ae401d6d6759478d1bdf29f97a802a0c753a527a7fdf0241a6e9794911a6b2","boxes":["fpEylFq9w1/U8pO4F9ValX8s1Y7QmJNp4HOFZY0rt5IrRtMgd3q8YmgszkNuj/epaao6Yv/5yfrPoQuWyzRaC73I484H2uTDqfLVZyPxqsyugDEjw0kXFJHDNWjvH8eecKJZ0ZTiTK7543YZD+cxTlYFQjKqZTEDNLn+902KhBuva3ztIVK1rXo5UTwYTl0djAnJVxUIOvwKEHQRWu6TJQJi6K9jBPcLGKcLbeCwpHE=","vptobAydP27/paiNDXb89VPBdy95uGsY20rrj1wqBCdUOLJwnceurmwtmObgHoNkQw/7Rvrrl9yYItU3QmtSRuQe07y8LI5ZbYZsZFXICNzNTpxiMs1jpQCZuzBIIk7qunyLA1f/xxfUvO4uSloPMK3eltkxApH5Rz6bZ+7+NBDiBeUyPyS26J9R3z1OZKgb9MCC0B3bVdiug1UXx6NRtI4CMVAx302eoT301wib16o=","fSlAg5OmmQn8e7vYEuJgyNKXMHI83/x8m1FfADBW2NALuh1wWkkH1tmbwnk0TLN2WLSoxM648zDr84iFygjBzpSisAeth/6mjGc0syTKS29aQ+kNmrxe3YbJARHvmS9RJ4OaTetmlwbtox0z7OI6k92Q/gK8tJn4u9NvTLtNNHlRFcPIAihqs8flwhxrtbQlSNrpxEEUrWXNGGAy4P/KEarfSaKaoBFOEUb0+Xc+4LQ="]},{"id":"73a03ed5caef6e942fe8865bf3ec183909636c36036ecd040f32372b9b97d1cd/1","salt":"a1013e2fdc5a3c4e344301fb101a1d749f9c104e6669e6d161a52d215dc29c27","commitment":"96c0ff34081fc0902d43c7653d4ac05809fba063e931ccda6dee93535bbe9bdd","boxes":["joC+NeNx/VSvqEpn4weFO52D0cYguifFCl3ckmMvGxsnMXugBqgGiDXjkFf968KEv8xJGYXuCnPou4HgzQgUDfzHauhKVQb4SpJb1a7FsattXax73rru+rNtZJKOomnP8kJVQ7r9BUlcEW7NCgouN1EwxwI8eiIQfq4FVB7agrGBI9CPWMMvHEKCA5PrWEI0oy+h8PgPzBFqNgPUFzAmcDL2naFj9Mn0yB4AKPOFhKeWuIvE+s56qhO+XXLHUjR2SUb4m0MObmXHbw==","H3mbG4VNbdlc3h4qIDaCTq/JNz/a9Aip76dS18g6yKYyPLLwcqmVGsrwWtpuYYWmNg+FOYUxk2ZXNjN3oJs8dWzaLBvUWsMJW37Uw41gv61CGB1sUgSk1TEOVwGyqaUOi12y5Zzh6KXS+OYYIT1uzM1N8enqTonl5U6TP969HfZQdUZad1VP6YUM1IpF429B1e80gOFxFcLFpQPaqFKtTltoYQOTSs/8jP2ibHBzEwO7ccovs88kW7kKqjrfb7/xnaQktR2MoItsyw==","z5zlf86RKkT726bStSHhwzwzb5d7Ga0knMkiO5tLv9KtBQJGB3tKIwGpmToTVs1I+I3My+uTKAfcvRmPSWUvqGQIO3/j3GhwFt6Z+RHdwn6mKPbXn8axKL7uD4PVPrbg6KKaeBLz/VC00nimM3TPemqCKGRZoIP+MQCLt7oraKPpUle3FsdBqV7uEs2AcE4at8kvebmpGd5vigcA6RxV63P219ncASu90Z5S4DjAg9gk6Bgnazsjjjzeb5d4Eujt9HJVMBiUKJwnFQ=="]},{"id":"73a03ed5caef6e942fe8865bf3ec183909636c36036ecd040f32372b9b97d1cd/2","salt":"140539bf703ccad8ca9412eddd412bbe6ebcfe55b7523da1f915aca9a3cde3e9","commitment":"179c48e5d482456ee46c05d5cc3048f850638c0eb9357e75f9b5e013815847d6","boxes":["hriKMob232Wq3k0JHD4HW44y4YC15x0XnsOK7UIHE3OV0GvxF/u3zrMyz6sxiN2lOSKIMY0EzkyiXQk/Q481C5RfkmuV6PuguVS+eF5NjaairakP9Lgt+zwjA7FD4EOo1Zr3Q44BVsjgilKMmdBprDYSxUdc0hhklT8EIJ88rvR39um1+ZGeAFN+FYWorute3zDcaXwwXLKSn1H2TGju6wkoFiSTm1HomKwKcsnKZwR5MUAEISu8mZaptjl1O2vwP1QY9/voO7naZ9AgYw==","e4XZ5zii1dxSXysDOGOEyBxCMfjqdSM2esuS4aDiVWqMtVoJvMEhqpFpxI6lXPQGd5zuYNGYcP/R7B8hn1aQj+JyV0Jo9mcXmC1fLh7UvT2d6hyF656/oxa/UUejvx90/j1ff1O0qeTn7L/pW6B/ILabvbuDFAStJSdM8hiYbinRAeDm8UpZYtkAFM49oo6U0+je8REpoqtaiIBEKGCCxmYqtpGo6kp5YWN8GHBbAtpFhopTcCmYFmi3+jqLp/doPJgPmSMS+tN8lS+KOg==","lLGhl7q/EVdIlX6asW8o2Jr0wQvyk1AosPgvgJ+Gy8D5SHp9Fqy7Bafl89vO5l4TEevq411nKPnHYY/wgjsbZKjuGFU23Vkp7lz5TdS4hnrxiFBvtm5I1BnVRBwyIZ21Gq+DNJvsR9naoe7hTEdSmz2n+u5b+26QS0r6vHDrSSrIbWYv5+bKr//M2IS0xS4Oy4/oLXzm/nBgyXbiSUj2lDV6gc5NdmLEGzl2csiCqVDzscSb/w9pu4rWaOoNEVSyv/RMXS7CzKSg0mgvVQ=="]},{"id":"73a03ed5caef6e942fe8865bf3ec183909636c36036ecd040f32372b9b97d1cd/3","salt":"294b2f9038d78a8522a752532d34cbf8442c793a06b9dea0cdec33395aa539a8","commitment":"133f2f34aac541be941531eb0ce0ef3236ba784d7e61a998d747506d8ad6bb75","boxes":["34oEHJrszEU8ZbvX5fOQ8MxjTvOrLWShwDAkJy62xNV6YlIUE8qPiG4jyfjYA6Un2MqMwr9kLgXHtNSWs0lEQJCEhSzjT6i4TrfQ8FVCYE88TJp+ETqf8NFo9V1V/At1j2vBSU6//gc8pT+ZiR0Rr3WHAqqIK5IxliEVzafFj6UJ2N7ZDv+oHYt0XZDKwf027Vn+CTyQkjJzESGc+i4+AzDJs2M7eQdRrbrdj7OjMLwDOdv+mfwWTuPxLRpD7KQR8aKCsvo0bikD7Qt84tpgYIRV0WXEAYImvgRqpgHgkD6kY/p1LdFOqJjcpppaNSUPhtzRXU82wvqnbyP9EgOI7mdBgHEo74gSJ1h926fmBZiJ1ZWBvhVdpwVyeHss6tnTNoIpwgPd9rNpv2lfVww35MgGQYhGuVi0L6siKPuMyQJqyM9LrBk7vw==","EoXBi75DRkOr6kXvZVtcvhW772paKW2XwCsC8HyoVQUJM8nzzP1prU0GKg8tmmmAw1cHDegQuR0XUM8rTn3Wwrx2V4RuShAvdNayLt+sS3d0M0WWnMtYcAgASpCzNnWlVgZ7jQyEu6bXCDHbWT4KOwAUZH3xCSo0sIyvDGCYet0BY3HtaWOnLEUi/C2LEZZx9rpgoRdG9e/1sqR0C6JHo4FzboQMmA/v/RFPf05dOkfqj8TIs3Dy6WjErpMrBtfB21TOvpPtJ0X0itOJgRPW86ccUKAMwAu/kvvFularOFiEQgd1zt7JcdBliPgg9rmK9K+hrOtaVDh3ta5s3xft3XHUv2autKUzmUizY7Pn7Zy1tgX0rmRA3jpMOmPLpNqzjAQOXxLtHxGKtX+FZUVjw7gg/ML7cwJsg7C3Cbgkpglit7wBO3k4uw==","/LvMvYp0WvfiVahYAMas7qSEfJRVX1LfQlPoN5HxssK2UZ0eB7xNerDNSDRb6KjK+9lXjlwzrIARfIrx3e8nQ7jo596RSm2GRcCPQPkWZxEoIdaxL/BmDZYOQgbM2AHUiw/KPgUOrmOFP02KVWpzYezr34R7pu5l2LHRSrHTuTvXndYMIAzCJMTClYqj8oN+piLu2ZTLeDV552A/tanRV+4eLGnwXCHmcKWZqT4GaIVlduwbk931IByMM8SrddBt9jIr9PNdUAkFgAbdPWK7WQR5h9FGPAiWwide3EEbYdw16tuqAzatnQndlMl4g/5Xg2DDO4OgrdOYw35g5QrkAVMYNy5k0dE/pniZaI1q7cxRk655/3AwktvHtR+SXXsWYnmmoVuDBgdH2YtI8m2mHkxfM/pZHwEH4xMdh4r0jkBjn9JgWo68EA=="]}]},{"id":"02","version":"2d5756e097fe761b53c5b575c3a91b213cd864da66ab3ec96c959fd6febda805","prediction":{"id":"2d5756e097fe761b53c5b575c3a91b213cd864da66ab3ec96c959fd6febda805/prediction","salt":"7c12cf73921bd192ec398a83c3b2f4929736a24e90529914d56705519d4e04a9","commitment":"ed1ac652c90c66fd083da72a80cfbd1a0aca25201619569cc3b8c5a7d3785326","boxes":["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"]},"questions":[{"id":"2d5756e097fe761b53c5b575c3a91b213cd864da66ab3ec96c959fd6febda805/0","salt":"e04a847f35f7fede07a29727d2887462045a58b9f4f6ebe05eca4301e54e087e","commitment":"81724e2f4c79c6d2e866be6d1d42fd7fc2f7bf7713547a194484a81f44440044","boxes":["7v9hbxocsryjgy3DjqjDBBtO/8iszFrSa09Bu9gMl1+XwDVxMKLv1tQsEJUDP+ZSwC6mGPVkojhDQUPOXNMUiTtEVi0RS4AwdoyyY+owXYYopvxsk3beJo0qUrOAhdhlHm+jVVrex/TKbdpj7+il8tIGrMQUl+oaRtFnSKO5VHhkJNGt9eTisLbHCKPkY6wdj+rwSzVBPBHkLXQbUQyzeVSIg9kUSMM/kKEo4wAol64X1bkOFzYRshsY2j2F2zO6eekDaAGRGVxEzti0","PnXNlbm5/zrLHbHfdBUujhhrdc1pNnzGEabX3jVmrik4FgBt6PUknz5aI5vPSuWnESvTaH3mvbefymGe/DgNMhKUiwC1kT8kpaN9Z0snFDKGUCTx+tZST8VsCWjB3jKlVdUxykTb1tSybeoo5BENdScHV7HvTtKQbfrPAlhYFL3RFHY4sy3DuUh6civiLBB/y/vQ1Eip0EnM2hYuKaaySqNk7iQQwxEnh86nq8nNxpP13dLHu5pRYH3mxQ/rVdOfAnkVVPrQJ1ACeMj9","/lANAbRGqtDPNiPjePS5Mi8A6g3p1OGowjqy493KJc3trnCLLTXmdpw/AxgP49F1txXx/lsqee5j+3UrIYmxpMRc8s/rjCVOKdLJj1etqTZPvI1cQwCkJUU2ByJqinHU1/eoZVkoV+zYszVe4729djQ2QJk7DThQXU0plVwfS82e4xFi5GBaoXqiMMGpqvEd9rzLoxp2gMMWM/r7Z7ury3kfOaULfo3aAaZvRyf3SfRrrGQqC9szOJqOiefmfvd8cG3EBkVadtknPY/a"]},{"id":"2d5756e097fe761b53c5b575c3a91b213cd864da66ab3ec96c959fd6febda805/1","salt":"d485d64b7016f399bd33c85e0beff17328cd20e54b78e429b52aba4cc2a6cfc9","commitment":"1de0d443e2a5f575f22e3ba255efea789721f1648b0ebdb0af71fefb0d8264d9","boxes":["eJ3l9v+aqWos8jupdYcX9M0R70nXoBtx3mHRZ5qX2t7P8Ao9lYYIi47Bl+bYKlqqcx0mFDlfuCJSzg5F0boPhbzJnIaaG8O3nARHmdk0x+h9GEvvQnMTfToLpd4y+Khb3QnmGD8OQYw3ZxlpaTTW+0XTbW2oAGbzdDR2vnOuVi38HX/OJZzW6dic4SLTPV0Doowi7DpcyUZN8JlI1qtdHSxq1fRxR/mARtMzAGGsBfKpHTZrg9gT3Yw9aKkoitqNokVHV5DKUxgpGr5j","0A9xvpKrh5QdDLF5dwqInO3X3IhvLjLbF76uFbe/+kWiloxOXUYrmqxYqgRfwL9V+xSwd6XpB3s0SOSBpTC2NgFHVkqSPM83Qz599eMoie9z+U0UTUc9tsVeT7OKZMlxtdl/3c25YvYQaAvr5Nr181trtYuhIgOgHj+1k2oLggfluXK8bwMHcVZPXT6fWt+RszzGcFi0t/dl0wdApBP+99R+Hb1Vfj0BZEMak7V7Y9N1ocX+fmSgKvBL0X3M5jDO/mFH20dTKqTA5Swi","llcJY/I+8Gmi73PWGSRjtidkjxHUFaDROGlU5GctP53xmRkijXz5GjpwpwJ8CKSHI9OJihJe5r9m/e1h75EUI/cToUVQrbrxV+opGMS9g1RN1TWo1PEJ6nL+v/wxn98IovdDLHRvUbBakS6ih5AHN5VTEPDV78Cyr8Df05ol95PIUqP3VQym9dY1jmpMwxNOo6sxe+l4YS/+ZK8QZDPFa0FTs4ToO117Kc4Imi+/Lxpftk1CPtWLw+Vgwg51Q68amh7LlW025+fdW34V"]},{"id":"2d5756e097fe761b53c5b575c3a91b213cd864da66ab3ec96c959fd6febda805/2","salt":"93923f7305a1d4c9d900e9b8824632ac8ce5971ab317475a582dd8432b3420e1","commitment":"4017279f99a9acd940d3f72305fdce2e335450c458a05cc35fa6fdd48559826c","boxes":["2WRnrcKTujPsAaCC1nhH9eHnb1pHLxGG4badb5YbLQlOLyGTz3el63/51yI5MwlCO1PxdhCTS+IoEqlAhBMJVFuIz35+AwMxMvpuRGfpS+L3wOjP6TXNGkjfvqwmYhlXxX4BLfjy3ZwDeV9ToQaeY106j+tpqSw44QKjSh6YTp6RTaO5w8eC6fLjQVvPbK56ebhVeWpQWs/xmauLVQR17Dg4vN1cY8u97FhaaSheq+fHCGKHjV47TjDc2kFpc/dJ5yyIZUQCuqX74cDnCRxG","YSIXx8gfSIgZDCPUYROV5D1hMZMSCIbVF2yJwYeUFEm2Xg87EOJ5K67dymVGAZdQaDGomc9NN3jmYsi49mgtt8+hHGavcAJUZY9JC197OHX9v9uLZRGBKl8bvIAHVcV/IXpExA3QyV1+mi0xva75vJqMn7351uV4o1XMT+PJwWdCera38YeOA4s9ddk6SabAUpVTNnaNRXLJLPAGCV65ZhTeyd8pWCtNY61+XYKOYjYbwKcwuX0clFEm7trMMJwqYWJdcYfsa5oRPkyD70tk","rw4Ceevk4PkjzuiHAHadh6uFlNUWpF6ylzkRhSf2sUBOFJhIQZtUNUR7f/PwgSocGeiIlVdt3m4HjmY94CGBnr8lm3DLM672FQ+o4rCzT6t091mOnn/hmfs/II+WCzWGv7p9mPPB3HGy4mdPvsZPt/jvi6GF1H48nu9C2FS5rEcNgkuZTzLABOU9SVXG4sXZjqynlzoBWuXkFyXymGsdxld8blxyHUUIOTeDGWV4/8bsesq7oMoPIedVFlnkbh4H2W5gI+KaAjaaOP9+IzjV"]},{"id":"2d5756e097fe761b53c5b575c3a91b213cd864da66ab3ec96c959fd6febda805/3","salt":"94245d6dcc4534b4c1d4c987499c821197b1de07d4e9bdab77c15aec169f93ab","commitment":"f9f071695a3e23f6cae124751f4594f4d1aaad42c642a4dce92eed302bdb37fe","boxes":["3Qahk0XEPaNSyrx/PQRsngSwuonC4h+U1setJ34ib9nuVCqgmQccL77o42InEtDyc4d9NEBoDJJdtAo1qQaMCRgbaYgilBcl2vc+e0oBfkWjoC0UbtSD7O3FS81mPvE94MYGGUE6M/GOTM4Zk8oeE3PT0SSyTD+yeGSX2u0LOj88PqcUXnosMO6ufy3m1ZRrO7PTWtfy6kR2Wclw/sRf5fVxihHtrCq4jgj1LkU25kYmgkPYbpeFAcVg/imDfIIY8xdI3zyL9B+cooByI5cXs83SyxQtWFlf2nNIuBMFWEagdkKu3MSY3MHEZGb/sUt43cE9AeKF3ZgndT6UG2XYEAZqS2cRDzlcsleUKmEU+537DSBhCWho4lDCB7zf7vcFVwD1x35NM14strYqNKwTcWR0wIhUB4klaaBMpA==","pFD7jAqA5I1AMQ4JRNKye3AcTNyVIuHgQuZGfhRK4w4LYTQ80DI5fYWt3YNFd7PcivqttlNhtiQVnRhfuGpkjG6Nif6CUVN+nGeU3RgJ2GRLibOtvXWMjnOMi7RwKbU5i0240r9bj71ALEUHsET/qqB48c2P3CZix+YUyKB4QhGojiCPBVRBqiXngroajJPodJ08e2IJORu4FQirheh5OkW6d4SlMD6rtuPyu+si6BilRV1M8ZEGb5+JeuvY0P5Hff9WTuNWXQxEBqF4mHZ4lsUAbX5BswkdCnRXKsm9heGPwSis0hTPD+75lrz54aAvG+8UATw6uUbtZzX6tb6+8MXvY2q5zmCLgA83d9OnZSaJpN6kDtm5Luh30MYEHUGmk7y2Jdcir+IS+xUwfMwVIIZD2FqEa0WLoECnuw==","uWCIaGQdJeS9rjzBWCqftGLJA08c+DJzW09sIRXLz8O8TaQ4V5J66nz1vF61MnNTkYk3OyZZ8GRh3I2HWtffXXgqYMLAg8KK0/np/edBZl0TbasPiIfvNyKx//T2mYBlyCqWihd2L39vhi0HHWWCXiyoy5TeFn/JlQYf/KXA8qmEz/RRQCbT5lkmJ/7zYpi8PoEan0n5RNmw1Lea3JRnwhIb8JYOQcMzxjVRRIiKUZIiou16C/eP5wU6AfVW+r37nBY8Gbcv9BWTDBKkD53M+Wh/aLPmXUYGBUzQN3lDtrJervnlc6bjvGG4lVGAW5JREEVDW1AgPiZZ+o7syiuEHUsd6BkZFbJp1H3FLaOiXDD1onyf/ULDEHn6mudkt1HF29GLsz/9MzAi+l9VROzdJq8yQ0J64G1OfIl3rA=="]}]},{"id":"03","version":"48b45f4f5b6b57bf39e8ce26c05017d3b2cd64a5c9d77c344cd4ce1efdd1411e","prediction":{"id":"48b45f4f5b6b57bf39e8ce26c05017d3b2cd64a5c9d77c344cd4ce1efdd1411e/prediction","salt":"e91178e1bf403b046942068aa83ddcc9aef99db896ee77c49e283ef271710473","commitment":"e2275cacd39984c107109176e37ce6d25f56dfe3df758e3370e936a865c6646b","boxes":["OoY1+6ALc27uZ8rIDO8p/A3MZZGdSrP/MCAUkUNDVng19YjGZqrFFIWRG1ei1xha8qTX/T36D80jIfkZpj2cp+s5v8Em3Ntv+rcDL3wsLzyjPnQyD0tznG2UmvYn2QvvggFVCuZWyAm87fGPCZBhSF6q7cVfUNQaRaX9Fsw8GTXg1huTVg6WoD7pf+in9wfRNk86bjSdAImLEWiKpOijnNRksv0sdHIcQxaJRURo9jdYLuqp36FJjPwylX6HWbI3pPUMs5/VKTVJ4AIDJni3tgUD17z9Zezk2dsJmTjL98lOAkSk553IAzbBpRNFuuwgHOHjNfWcwwyfqTI9oa8nggghLNnXzKdGa6imaVOZ8ZGvM+J35S0yNW3guXzLUI7C/DycfL0Ns+MwXjuXNKMqr5hS2aQZPk2LFjk1TrJoqKqM7me6MJyq5P53UBChfw1s0lKoZnXEDIDR0jH7LU0QQHZJh0tbwqjDMRcaF9mK8URYvonP1fxBt2LSkUh97+ntlTUfF8lorQ2zzn+Xz1fAu+n9cM7fycZ+TXpf736RuIm6RN3wU4hjZGfHmG8MYssNNFDHYqLThnRkEOZm3he4ncuHfGMquGNWX5KMIjyE58lFzThsYSX+wsDkNIO/bVDLR+3vOKXk73hm7hQ9i/qh1EjIjxE0rsKP5aUj/aLW6rnE2/kOpuMeDvDlZlR1dr1QHsvQWXFBjcf19yR3LyUIaO09zA0MGR6x/vRkoQylCcupOuxUOvR5rCuAjDqRDQOj7u1kWP/0oEVKglX4AnIKgSnAWHV5wPGkDfEQoD3pv3fIeXIgMNymQH9eWTGqo2WhhaA8GxJz03Sjr8j5v9+Sj5W9pke2+zfl5yt9AJVvN9wiUw3WIv4uxmSIswU86+x4FO7dl1SQXyWsiXYwYTfMUNUHP2EzSsblaA+j/01LNcHOm213paAGSDK2lf9vvleLd6RsDyDWhgbXNtStGRKz1+hTG2IBP+Vxrp6mboGI/fOKcKY6hMD3w9m01pLgoJZVnWnPoHqzm+GshOcDqOaAt7aq0+ll0Q834Ynsd8/Mwkvkof5mJGbzOkUTNLDyAmJwRkgAYOzX9rJEjynGWhkof8gIXAnUBNb5cwLAPurwHduMbv9NNZmmPU85AHqErreN+tK6gFvcnNPaAOWKzK+UDxJAdXRLsFdWaHrvbQAlS8xYxKKMgHq9CZEXxkWg/eJu9cVjFTkF+LWByv3hRjMHZ0QvNhddWKQgUHJ5yQ5Y8XPI5fLNBNsMia4CyChDJLfkkacagmqWXK4wIcGLd+fo6fYEuAaS/x5nuTcxrkhnwKs+PqGmp7iNdw4f8Y1n0oiEfLWIiYZheRrGV0VRD27bPfazx9+ckEZ3WpvHP61Xqk6Bm9CSFw3+jQ4iPmt2E67WnYuQVxDK+ro/ragA/8qifrsXJCvj6Tin5Zr9Su7ZG4opGiuIGkSSDwtshf9unYhkctTruNpyZImtt2Zie3wfnKPQ6T2ynnrxaEuoesQWiNWgZmLzfmjybaCD5Vr14h2HupFJNNZv9MYFopHMsYyvXTL/5r00353ZiK1KZmSvLM+GF+9D11o+BWBPHfKvUSBK9803rxT6Q5izplCRRKhRHWqGsq0hv6GS+BCEPKZtKS4h7DwwK7wnghTPlmelhjwyQiruc+x+IqXV2DSka4XEdVFxs0XJ10pV1+Hh10ExXM7SjbwfpJra0u8EEI4cvQNnqUl6n9fMigfuyB1H9cQLiQyauZuGDP1gfIt9HaaIJTZKGQ65LM0RzmMPJX1m8LCB/os++bACJTIijOjTOfQ8jyavR5ZbuiET/JO0ziGuGAfHg86D05NWRkUDX3AbCBvEes8Wv0wk11kQvaOHDkvnvHoje5JMnc8RbfCPcM26WW+7GAwIcU7kj764rmrs3YCbs9FXkYdOVQ3beHDTqXe86LeYRNZbYHdaqSIObshbD/fczEiB+Al0PvmBINEVSh4rLJVWVhHkFgdpAFyUHKQQ0vngmmQg4aPY85GHEYSJ4b5NyfeYfeHUMBtn09lzw6pCvgdwrNZav4gRHg5trkyB3PSRvuml5xcsF6NULgBpPY+Za/Izn9vyOiCzLXPUduqaQN0CT8nspONqxDXd2r9Rul6h8iXnEOwBVCpE5YYClhTZ2hTiAKSv+f1/SUuoocJUuHzxy6R2TevzgeJ9ne/MhouCWE4E+0p4Bfuflg6u4hVZf5Pml3/qEK1df8/MXRv9ykoKdwgdPPMakpz4BI5KpPotiscEZpvdgQcKHEfEIeUlK9q6x20C6z7g6AGm/1vlq318A4gSxHKpa7YDUWbKC+avQFwyiIy8pFJFN5BVl5THKYkinnLxykS2D6sd/mix2RsR7s+SqCBDtxw+oKWDIzRNq2M50qu4QkzBoTe6DXW5OPXoKW+c19rJu/PyOd3m8o3KQweTrLp61C0ltXOqTNQ0bzZaTc30xpFdHE9CXe9KUnWm34s8zkH9WaFqzKqn0QhZrSsHVS847GfGtfol5xToTSIinlkHi8Q46xU9OD4txlAeZzdIuKNAScHzjJwYYuMYO9WdTmKEPPnyUPlls+8xvRqEAkUJTITIyGBUKDOVT3pXZpumbiXhuR/+uRSFASSdfVY5qmUGRObnMeocXBSXAj4l0qZw5hBt74OpnaP7S7Rg0YASHOTuhvkmFwFyvkERXlJMG3W6lhBoGAePUYCSKulNCL8lB9Cj79GOeGJksDkA2GGtUoR4oBEjfBL2fvQZHAfqZRvvKawcA9c/R5eFqFH9fbyTxBS6f0li7tdDO+MzLP1Utw9mDWc983P26I7ZzbVdAPbaEPj8t1g1RCV2dTh3hYC7FZc0v3lPjh0I77Np/pzlXqFbTIqbXFfBGSE8xxGTLiU=","/qsXltfFye+PudtEfgDCAWgQDXGQQ4Wn4I1tjzY6x59JslHtxDdRIzehhdcK/k+JfgqM0csahOLbQOwLxz623DXPBjTDn5YozpZNix1i2mtBLn6KFndh2mxyk9DS7npu7mk7oscgncdkGnM8OMKozbGUJAepXKIIVIbU6KafVj1yc/STuJZuBFOw+Zk2qAmTX5kNC+lBxNhM5qbh0kRczq15cSER7XwM5AuBqlQ68ca1FqFBsBBwiVw8kQV05N+P7aLyD8ayS18tf7p0hkOmM233/7qvmDHowq4QkupnMk0mL1sUYnFGGTCZeDjkoV5JpbgHIxK6z5dcyNtlX/JEjjldqgxvrFfgzlk28WujgeGIZ7ypmSyqkFsYNh21FyOUFZLf1wj2vyXHJvEDDO1Pt6botpjlOwxRkeHxRSQwC3HGotX7j/ZBoOhXlGibG2tbXH1lHtu+tkakF2J3TxIZ6AN4IrTXtT/letHBtBK1/kgmbpZ5wOvU005xKUGk9wJBIfKZIVRkENEqXkX3KdSRNjlkjKcTGPJG9BUmIVDpcS7MrYl5IklwQImTWEKy0aAXWJflVbH2GWtt7BIcSkfqqW226qcjEZ+kQnrlbsWVZONoO5yRf+b0hYs+wApzsq/c4dMJp402W7MNHnz0XR7xq8urJLLK8EhBj2b9j5MzYYWPbfbUKBci2n+j6CpjMpoD0oI+EjCbB3Z6pehtkb3XvUPSt8OMoQqy8PGo4jKgsi8hEi3hgURS2zNwN5t7oiVI/UXrTeKHZPKDEOm77H3/iObcUJ0kx2/S9lNID//3UhbSqHDd9kwHt/qH//wLWZi2tmgLH0y0DqVwg3fM0/CJf8oDT11jHP3ZbMRdNbfVtyG6K0Sbwr1xOHG5MLlQ1NlZi4ZEYQKP0KgS2fTHmhpkpqc9SbQDv8mSd2r+G/dF9dcLMD+NUvLK0K3i+Qk9B5X8cj40OANL9wfJe0kPXK46IvYgT2dmkDTxshiRJljBHiClHIOItXZXIuAAwHLNZLAZOqqCeQk8MUGHE+F37LtQAY/I39l/MsArMxN3gz5IA3JU/i9OJQxIh83Ziep+tLMXpBlzKgqG5rLNsrfoDf7TpsEDMiA7vaTw4zHlqoaTKoHx2sfoQmnUbqsB7yIEqa63K1b3/i3oQkmGlFVvdqADwuKWh1M75IIGejfpoibq7mnaR3+YEZ0k92boS13GriSwr+5dSydFzP2GfbtZAGBCrby2Rlg7hbltocD5Tn1WUr+GdhJ0mzV88IUZEmrlj3BL5kIF3JdV4okBD/NkmIElFRmdqGP2O/bBVceEomKKTQY4SlojuRSjb3lXnz+d8wEMzS+W+WLE5wvg1ff1irJG3ryJYd3x0UZphTkxecjwxOj2SLVVQCClMPaxGBn5flmZ/hzi4Bkr1PEWX3h+u1kERxPXQaSUZ/Aw9A1Bs1ihWDTWltxSaxjusC8ayN+eJpXdQW9VaxJMgNx2SQEh/b1Ojhd+JdTdzYbOQss6xu+jBjgS7I/9ue2pFEUQi08srO8Ri9KvmrlXznpyyc3sgSz/i28tcHJspGAbNjvZb/rTcoAZPRNYLbN0D+Wr+HeMdc7/oGFEYaeA9AiGoEueWK1+GAHZ9XXnQm6C+VdeWaG53vpeDgjtMjalKeV6fx+KLH4YeEy2EHbKQ+VV5c/FfaYzQaILKjA/+U7uPxQhujDfkv7WzJoEqQ1IPhQu3eeobktWeSnKKFBkmfE6gwzxzYWTt3xjpTgj5k/0TTT2sdHS3OI/+xgFydINcSxPaZ1uF7kl9Yghg97DT84bdxHMdodjV1suos3vQ5f7muXCJhG9I3/YQmymTk4KLUu59Vr30bL3b2qhEH5apVLj1DjHaHRVXazf8rbi6ZAlszEgfFYdlaCOngaT21GUvqwKjfqo+tXKXcQ8y8lvCqD+HhfPoxbMcT6ItzGFN/iIyGz6Xoy+lMRZEdg6P5p4wDQ5Ujtff6CAMoJyrUFRSsEwV5jEEuYi4YoIAp6qZ3ow9myz/9uEkguwr0xB8yXIK0Pij+4lfmrTut4y74NQBMwokf9SoVjcRHNNrN2IbXxWsQU96EahIEXvvzXvFzbZ6UVBz5jAIIBaLIpX0Ku+Tzc3ioDhho0Cak+pWwl3pcBvcwZtopsNDWKkcpbgUuHTuOICo/ggdSrXBWkUFrIXS+WQYhk3maoNf0SF8wgdoc1FJad5WcimRRr5xrImpL1MXyJNVPR8gpfxeMeitPTzBr+ISaqdUNOLlk+HBoLfYalCrBUg5Ynn09rKoc1rGNLtAyripKNKZD387QBkkmSbOEuimgiydBOlsMV6mflMq8fQuS3IXfk1E1dl9b1IdLJZneRCL4eXOagP1ZK2kFlUgy4GlsxKPUpqcooCeyuI9GEQROjzVaN7Ci5TzyLDmfVhwUiQdbLu5b8AxO0c0VNdTCicYn3HRLvB2wAmVKSvAQHtR3+D1HtQBpP19dHk3cVWUlakeZBmcZhfRlTqtl2YQvyJp1gUTIzLmhFejVr9QSrM88DkNTFs6T8Yl+K9jcZsUcJZgfUKs+/XOHgjSzhDd95ztjx9Lvi/hnYxDuKmwqkRMpqJLCUHBSdnEw540yoA+JQZrd6xVCyLgqltRUMfaJNt4p0TbaMyJGEyuyWU0YqqOkYCrVo1dkJxLjCJA3uG+SIhhdIoOPVmAORabwQsFQNRBUE6e0rY+ec9S0dudDVxPFuzg8B3oyNiEJED9kBXeMJYL88ghE4M8o5/JuhgPqkDLQ2/mL9MfA2j/ry0Qq1mOapDBxFl/XhBn0zf8BnGsQfqMIpAipruhUjYoLt+/HfI1/GfGz3nuKFRo7gs2jkcyWiCldv2l3r6Afep1bQs3OUWltjxsvVu5zcSgg5Rd5s=","0pHzigP6QK+nN6+AkINCsSortaWIi34hlKz5kJ8i3RbdtkTH2/aHuY4gQTNa7F1p5c6scHVTUuVVrf9yVN5k9QMKOal/eC+NYNh+0E5KRqiPN8myHrvv4aGMY5EM6FQLPmVYeCH0moSCSpxlPbC6gFILbg/BTGanPoJr0GEredNIS/WeOIAHaSJnhrVtXHSvY5xXzqpZxlFX7HlrilUoBxe6TqRIo2ten/48jT8cCI1IzkONkU/+ZAuV4FpRNlOGTCLFu3VbahCN1khnJtoa176o0ppekDNTgwpQkxQbkXKmcdBY2dXNzUahMe9OXqm3rY37+TY2BwuZnpUBolxUqBMV1loTwvsZFswU6k/0JKFONqMaGVsqM5mHtGLNwHc20GFMBwFVvr9EHa1wwrtqVpI1s+yVsnHJ/w0MTh7mDTRy6xVHnQ3LKsxf/thoyjujhG7yozPjljvGXzbP6A+VPDltSQJLIxQwxb6VD4ZUva4HevJPYvL4izzpI3joljJ9hF6SzTWQDvd1WhXbG/jhjeqkYGjvWaHPVCwfIKY2erjy2Y58QXO0ng47ZXKo7V561Kt8jnru3AqkyNIqWhcLnOAeyiFy9HiyxWI/LX9PjsGsF6v3K3VcGhoU0E3E6hpLK79ifghHxHtlMDn73BAlxTj5AEQz6MitJix6mfHT5y6D7d6W1M141dnvJzNXFQzdLNkBAjomdqdMvNmrNbN3sMfFh/LFIg+LWn/Qfcmo549SFYECvALlfa61Loo7YekBnzY0kOjVI6Ds241kCnI6fzoy5tzijggASajktASmGX+hrAYI4UQ0W933IuJ03b91Cw6VMbFkVhRiOflqBohZyQnxOnDcZX7Vpv6vc3yWjkhZT/mZ5KCYV0urJ7Fk/Yhsg6XEZw+lULmmS4PSdO2Ip2vwHvTX3ja6RUZEjIJ6/uuXPgd1c6vVM8q3H+KW5UyO0mXcMnZRcunHQ1hucOdERxmoIrIgYnAyhjYq9z9eGIFcvhD+zsZkwatA9Oe/eQ8bozmXbOrCNroqyVIhUaVbDj1wiQifos+lnHUWsKpZBGAOXb5w5J4TadoqSSVjB6nbfIvseiQ2CYguwkPSxqmpFUvtCt7cBiv650dE4RJEmNbo0B55fBAlsDy8y65P3aMwx9D4xl37+wB+z8PBFNiL3j2ZIs8UmcDcyWnRZ6x9JiBXquNldchqSi7CkIUMZgDWzYCqluVToSjdYJdoyr2wTrZ+LVBxcGsWyXCwxLymUY9ioAKPZuYg4lks/Qwi9Wpb8AwiWfaZkT+Wd2m6sQfa3Gyzb0schmdu3wSkT67c93WS0vusl6xM4EqXi++kYmoyFhsG3H7rY9xZcvzAxcDBNT2WNeymt7cKM+JkAoVfXuQIrlSLeb7ngTD3y3wO9fmuc976SryrEMfqCcESTjRVzZrAU96wADyaJe7KCw4WMhHRoP3LPMjhp2RymW6ia7ZOyuqBO7W3Y9AZX+/zl809oKeH0tTzrJGExKvHW6G6ZiPwYhMsIl/9aWpT8tgyyZY5RD+CdH+ZMIX8KSSILfGEgONy2oE+r0i+5aYTQ+jmfeDyNrjC9WdpMxc44eBtgVvYyXVS94OqiLDGIEQoiLHVoEfaAoDs21GGEyNWOqRE3+C8EUWTGVC/UoFPgsrWs1i2AvfhPJPPoZhIlVAk+vc9OHzmeZjtc8Y30V73hUuzSffCSNH/mSA/KGnflbC497yjr7lY41PnqV6AcGGcIC2fPKifPgl7lyjJhJJpMdSt2vXxbu3D/ohDBuogcK7EQeGtvN7oz9xf70Z5/nysNF/Kzn0dNWsPf5Yv8yd8fjqSym7/HkpVhxcsLgCEkE0+nxCO6oeec4akzH+NBIrHHAR6e/QtujB/lykE1VuETWWYt1NF6K9Dh3cLWuIRoMIHFGSAy3GGSVuVaa4wFup2zg+b88alG62VU/gWfrCwZrUf2wtm/803AItWukJjtM6sqwG7HsTgHBClPYhYjCLvttpXlExQHmXxkTiBQGWvfU4wpDBRVuk/qe2ERYIpDzqV6nu2MrIILBBUUeLHybrlalZPiFA3HpG9dxl4q5MmLZyeqMVMvyjpG7yrfdydk3C5ytk3MM7vteRDk6gqe7vNco4orXRZ+dUOxyCHmDQGQb8Z81bQfYznOY4pK9kyCSvp6tjc/Y7v5YuScIiPn9lSB/9TCLlkdu/hAExp/ZXgJMlnrff+Y/SkP2h/TMX+e4sbz7Cf3kOxf66t5QIFU/6D/QlbCxKLKmOuYgkUOgSwDLdFOP7AhpYj9O+jzw9VCZHLh6AqMDjFIii+L24NX5MMpVYOlzoovy1W/moFOnr3+AZAR2EM+tAjMLpqXuq/wAzs+R3q4jwY2MuOR+Dza0FQgf0RJktt1JKNU0P6GygfRY/xI9qjldVl82qGToMjVuukgvQsZavheIKp+oWTTWS/5WDUV3Hq97plj4mN1MenMZXjv/giWUk438ELLSej4Gr7KsVoBSl3equuccBlxG3wPuXL+oL8IBTXB3eFjQD/J5IdwAZQumXVbTHVH8+MWJAVTV9cgJTEjgTEvy8Lq6QV5XpmHPUBH48f9NzzZJ4IRWK1cfhVjfTmR0PHBLrfPvR32+zHrGGcB8LgvqD1EjseBQSIB0l1F+tPqpXDE9mPLN+ETa55ps3yUqZGpykbcsKLannd3iUx3VeHAoUi/OmMhT8XGbUqufLq18iUpKgMGUzuzgaZnbCGCPE0w3y+2fxR6Ev48WzUfk4Ih0kSOGaKMeh5DZPVXr4Qvh+sqiwXPePM7MNCCM5PoTibQJBEoGsre74d3CW7O/3Vbmi7xlhw/PoGAg7JDzKkxCC1c84jwBJ9xxCP3iVo4MuLG1sDjINtuzPYHYK3y7ZsXAc="]},"questions":[{"id":"48b45f4f5b6b57bf39e8ce26c05017d3b2cd64a5c9d77c344cd4ce1efdd1411e/0","salt":"24eb1d7c36fd4a0ed74a07520563fe75862c41482abad7b960236cd791e5af3d","commitment":"063f5ed8d2968ee291ba5ceffd47486b8a5215715b30fdcb6333ba224db5b74e","boxes":["Fl79anhFCwAz2C6OGVBAeCsTGCkyWPZKs1B7xoGyrswQeq+rMQQLPnB+bXBNqFC/PirFp7M0xNdmlaLgrV6Fi9iOdGngWJwmqqtVEFecpx+NTE2yJf6QsY/FdhrbkBMhcnns4vRxOSunbUKPAswBNcv8nD+IOJ/gERAH3gmsbyIC7DyWg0TaBkazrr6MJRD2QpOVb6Xo1gm8CGFRVGDqf3jwZzTA3cxIrgH1S2okwEbXeI88y8S3qrwQgVBiDbGhJk8uzv/Ec6tgmC34zi2d0JF9XwEGrw==","gZ0o5WzVsjQcHLJytLvSlrVDJQ5bQ+n/9PjjLtpCiXS5Dv7hAccTIQ7ProYC7j5lPj8Qu2K7OKPEMGpbgFzF3QqJ72e8tItYAspTqSp+ocq63GF5Jc4lAaiyIU/+SlVQGK7ecUgn8dks28Uv8St18KRfPLUqoPAQp9RAr+MUNdgbNQwOwSC5BEG8LFDnexxF9oWqMt8+JmYhB8fxHJOhtopGmx++SRqz2duMnmuXrLHKYYPHz7qZIiIZnyGmjGxXNlXN6CQ0SNKdHzazrDP93jF/Q+wNYA==","L2Kyf04YGC/fs8KBHEiJ7fcyQvkXbqcrRfJfXKD4+97czC7l5RDUOdOXJBnzHquiOFbvHkj8JXowWWRXMe1obw7XR/tJO/Dz4Liiq/UbNvsDRTv4nNYQZPv/fN85huCeRv/eW00vavX990Z0+G6VR1Bli2dFER2FHqPN/p3ZZfYFqSxpk0z4TrWWkHe1agEUE7ELgTpgsD7gPMl0/GYRrWgOHLPP8K+RnVD1KGO4vTZXuo8K4kn8W3w93WyrwmS07GLeUlrxwqqUS99oj5q5UtAGqLnoSQ=="]},{"id":"48b45f4f5b6b57bf39e8ce26c05017d3b2cd64a5c9d77c344cd4ce1efdd1411e/1","salt":"d5136bdb94438afeede9f44bf710626ff968f85aa42655c11a37d765a6719a2f","commitment":"cceae60c4de9c065e4075f00b816ee91c2f12378f2e9d2d6828b637fec87ddbf","boxes":["Sfl6vOto3li8CmBVMBik1vASwb7YGAfNqXbxr0rFcgyzo/OaGjK1F859syZmgDve1mOSyKoP3gJm0lXUSbFO4k/IKik9BxlRD7cly96xrhVz2tYpLLRuOksGLB8f9Q2un+pX1hHN6Jnr0xI0W2sjiX3PSlw7Xeq+v9DI666APSZS8zzG3lz5J+xA8g6KBjk+5HEPjeYHuSpYBIpsDjibBBlzRDuvDvrF4eBY","Jdww/+4U8sPm+fW31fnIG5E5nvSNjpzZP7UDJuXiUwzTItCVnlpUKGeE/RBpUQlnNlUoG+KsSbP889wy/dRhdi/pfrjXsJNLhJarsDcRsYVBdNH2TP2xMUvDN5tpRIWyNX2bzQ6NB1/kdjNcuUF6y1J579WRx4mOma/RL9KCZri7yErLivfOUvOVTdUrcpUybJSue+WKMaAeAV17KUR1MMqJFnQCGLBnSy1p","KqFg8t/c9Si37cTT6QzXgVE/uZ6ruPxL1UBNCXmFzAEHuyvhx40IE3rQ81FvELSI6Q1jfC3KIFMHtB2YDcmuGie6wvy71oX7iPXmWhyLZAcv/oSQQOxxg5EBrwcFQTpmrlo9FB5NuPKmF7tvGZFPBY8V4T9Qsg2TAfqs+73BbqBAtGFDkYGJZE0TT+A1rVNZGoCzwEQ1O3MxDGJwvaZwnfWCU0UrtGqvWzpV"]},{"id":"48b45f4f5b6b57bf39e8ce26c05017d3b2cd64a5c9d77c344cd4ce1efdd1411e/2","salt":"5d5c9d26d78f7da0593952db404757561810976dd720594d37b4f02a0babe43b","commitment":"9e85ba37449700a24ce62f9e8c9991eb8fc42428a8fed0b13be168a471e28d7b","boxes":["+Pa1aaDY4tO2GDcDyvbhxSefQuWVhKt82JjHJOelQQDMx33u9bkJHZYZ40BCUpLBTViAxV5C6RKeGMLJZxLNekMfha3bGQx7vAqlF2HX28yFjJFMhPhvzmx090w4ZGbyYnifKE1AVNX2kO8xoMl08x4wdLj2luJz0uGMvCNteYJ8mqzMnSFqzlIvmVKSFfghas8R4N3a4yULl/wK8s7iF9wQ/msX+kPcCAcm9FZSIvXCGHFY/ZK8WG1fHHlGxjYsZzY=","74Md8/4zV2dJ0r4PTVG7ZnubvW/F36i/nF7qRnL94PfrxJARGujoJqANBPxXsSZXnUYqTtFPf9j896sdwAYYIVjT/f8E+40MiRBbuE4Gi3G3pbBwmIaXfL8cCzdHnCsGtWaHEU6Ty1DwI/3XS44vTvWK+0zbWpyWafwnEw9UEPvTlGju1rdJYRhZHWtDwDil3vFoCZTXYI+vzcBPVja1xw8YyCXhA/IzU8ypxc/OHdxhkOLU+y5Pe3LqYSrbRyhWMEg=","WyWpPkQlY1nccrE+KxaenXTUJvGE0ukRhq3l+xqx/tWlvnLGFwHLI+UVjXo6BwefnGten+ge5mpYKdLLASaU+gFly6c480lq9sRvpjDIZC2xRYMEfWE904sALs0UF/i4/Da0rtjskc4ivqjTuFplH4mjjNhsYGVQuyfDY/5kROwZKYRW9IG+QL4qQcIJ7ZC0nFUZNmDm/n5ynbkFS4pXuRx7Vb6uG+Wb65/eNJah2D8/LgcDTt/tzf27RvEb/R+HfLs="]},{"id":"48b45f4f5b6b57bf39e8ce26c05017d3b2cd64a5c9d77c344cd4ce1efdd1411e/3","salt":"69caa746174d9d44c45fda7f03f492173ddc10953fbd83639e659c14a9635058","commitment":"c6b27f3b1f47de6c6577500f9152589f848d30aad7104a4a8b5fbffb8f12bbfc","boxes":["8H9kbXFIjV59CatHoK+QJs6NLdZkAb1fgLHzk4XnhoTnEYUobT5TGT3opeoXU8XSEuSA+EdeLa4+kaXx2AyB0vWP3SG8aWPd5X6k1q2FZClCCdhEuz4IhVYTHQY2bvpHeruLteOUOiq+MKxuPWIKWHumNLbUbEF/AxkahIFWfGtYmcpyPHPcCaQ8QahZOQyx4jS4pjRF/cy6uhsfZLPHvco0xxrpYS6hpVvgb+szDPTz6SaPdZMlo8VYUWAEjw6lXS//rl286cr0dZAm8pypcciA/T/dGIwW+TwfdHevysgOKTGELNsQpogcVvAxq4g7WE8WaPRaxW84DtCkFEPxysz9sKrANSWexBZZNpOLcHzbdyFckrJ39pHg+TaMAfDISJlU+UAy8prDhwvm4Lh+BRaSMv7xIHdPCA==","xj2JelsDurYy8b6WFGLRembMPqs50w+yuNGpYi4H3v6essJ1U9JOSE//F9bJ7mGkA7k7p2MU/65SWKOS2eXnG18ZdE5fLDS9dXcQtu2EgmGxAz1IPXu3QHU9r5wM1mMyn66pjmhiasvVNiMlJboHUf+0nhVc5GWBfc1tjDD92C3i/ntk8teiUXpgL8qjelGCrKa83G/MtTL7SDm2xZ3gFdsJfrSplgFDXY3nxcUbCqPyheXQs/hxrgUzBqe/6Q1OLO4uqddMs7nicSBAayZ22ps9/mh2gBqjIDLDRgSnND2h+fguqFuM6nfwc5Sbn3yvZO01RUAJfhF46u6aeoymOvpcznuYbD1kp7OXuvOj4gBC3EKAZFgN0dqLoWtm111DbrrK51fNrL+g57YaPqWWopMahsvAI8AABQ==","Hmcg/NwuvwkBhyCCdIBvP4mB7wZzka1Pe76X+NSLcLbc+kkIvDmqNMU3vjYSzF9M7fFmJpIEzIiirsvafzqpBJu56Dm+DU9fS5Vve16883MtrIi+nLZAf6Ad6YycKEiF7jS8uDQFw7WXle9ywR9A3U6CFZ+jhtm4IbkadnzDUZL9WiAxGWRDw0DvRAoS5wjZvwRoPGL2/bkhaNdzdKN66ZOyBCxL8HL10r5mPjd+9n8SERYTueJsAdmh8Pr+0A/UMfauKpnMxdl5D2xuduOAOay8MIhe8/AjY+m5gm4QAVlT6ISWaObyqc2qvW3O2OqfZLtpjkjJdC5gfz4qqEq62w9YrMnAdZgaFp8GxAU/8YlnvZi/pzj7HnT3KOGUyS6pemkVUW2xomS5ub6Ix1uq2Nr+H4K7wr1PXA=="]}]},{"id":"04","version":"246ebce515b0cb5105ef0ca32aad8ef6b213ef7f1d2954aaa5a866136b3f8f5b","prediction":{"id":"246ebce515b0cb5105ef0ca32aad8ef6b213ef7f1d2954aaa5a866136b3f8f5b/prediction","salt":"ed6dbbdd1daae6c4c0ed8d059069e67c676421c69970d95ecd4c1da1f4ca127c","commitment":"77d384bfa4f87ee9b5fabbc7a3b1156ce1efdc1008cf86ff56df7697e229ae6b","boxes":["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"]},"questions":[{"id":"246ebce515b0cb5105ef0ca32aad8ef6b213ef7f1d2954aaa5a866136b3f8f5b/0","salt":"2821e244150e6f6433efceb9c056b95cd1f2a6fac00a728ee97adef8df3f71d2","commitment":"615216254dfae31cd65ce1454e5c8da615af1e9d434c74523ec8aacb18e6c397","boxes":["Ctdh5F7WQ5jO1JV/2Rz3/24eGc4rX6LIGHGufUyyW2iRk+Rs6BP9ATj0dC11+/fdgr5ZBUg2FZs7e4sK5qb1tTxdftrTF4R2Gi3POPqeYflZm6yLt3t5iHNuz9v5aAMocbrPVedqQHi5Arbkc6HjroaWqSLTkXUXuJlVuThuqDHmgX8IQTgXoF8AdOG+zaDs0SX7C/i8sM0v7tM7WCu6Kzd/1hwNUqlBAHkeqAWaQNuazHEj+v3XP6LTkpBzbob+SATYoXYPhIkr9ewzgceG24UVhz35O8/1h+JRpW0rri3o+KBIrGQT7r7MX+g=","LjtDCgUvrK2NRvLNwVTSPnuK/Q08BtPO/RrAHrVeNL2zh+F6JAQQPx3JMBtLMXjJ5AepUnSf5i3+R0h/+wjSBLPmRJZRP7sPkm3OxbjWR2A+tKNEKap7mEpKUqXRmD4PosF9w7uufmBOI1I+MLtkHURuqbgZOrYn48AxximuZbZsDJPoolB0ncc3kHYJcGP4mWg13bKHH6wE2TW1EBXbFRUvKXOWmwyhghFf4/r6pULEMSivzcjB5egHVVpYaPGeqMfHrtAEtaVzYikLPLTAnvfd6c1njquQFjYKCUAnXdrWtEr1IZywStvPklw=","zc0cuj+fVjiKmhzMf5+6zrh3UClgat7xtnXEefrwGU2Tsv8yW7+gNbvRqNxYh4HyhJNl+S9RouznmGDj1oTvhqqnUig5BFpOtO4+gDmckkBgTsx5ciOWNT79edFERrTirXTamxox58qi2SmxJtXU3QB6uAWRFUXWPQni7Iqjjkgpqfvn43DjemCLw+0yUrEiX5cSckLmsoufBTKxR6Y+Ug1UaR5P09KhHu/0q0hekcy2E9yllmwCYZWP3idvXJfBxuTglUGTE85sSv3hfZNJxQJLuzWzSwue2uggNyJJpe02rMxgZSFpAkSk6og="]},{"id":"246ebce515b0cb5105ef0ca32aad8ef6b213ef7f1d2954aaa5a866136b3f8f5b/1","salt":"d8a80e4dbc8784649797335cda2496d6a96332837fb73994c049d8123dad2019","commitment":"3e414d670a114197b39b8b24d5748b1356ddf3f001561080df140cd370f0989c","boxes":["//7kV7GGM8F/B2t456YLYjGGyImewj2h6NIfxwtNlSgQGAOCbOuVkYqIp0ehZSALXWOxaQRNA98AJuXTL8uqRfmtl/0HHK72Vimy3qTMzehs/9pPri4fq0/uhDxt/26TCfKX1UCToxTN1o3q9tE1VRFgsRuoxirjFzQ5C0iaVJp1qf4xpXrEF5k7PdX8Q2EhiUlWaCnEJEz0wk+Oxn51ovLML/OCu+XZoOh+cQKdnCK0aHOxIdYPdZAuVW4IdDa9yPM8Bpbn+APY9MYHOvxEs5/xsMUs755yEiUFqgxO","1Vg/GgnYVg6vVfKnX9evPMjlN1MNRxy4ATyl4t8wsm3yibTF/JUiyQOcw9g21wTDwOzq8m0i7soLKPdxr1qTJ1Ib+Ig7O/6r9ziQBVQ2fkbrOdI1J+QXIGPLMxKrr9U3PFKxaFg34197AYvXJkQ182IQDgdk1182lQQN/PwEHrvw5Qt07dGwj7OBZLbdgP3NB8IExQR0zH3hz8dkHYLQqWWgAisFMhYzXPy7Zl98FNWRUWLqrFM7FFU7bflxb/WF2C6A6zn2nOsdZs75/DZFjB7Ux1iE8eWmQdc2iDKs","E4hBdhefrp7UFhfM9FRR4+vSzRPLiokbI/wTeT2FKkp/NrKxbFOzrq9SCIv0e6G58BMm1MizaSi2ow6kGDT2CM5oFZgWknc9ZDtsliMOuAYu4hlgvUgrnkk4tjNDlMwyNPvcCxJG5+HdgaQy17JIBzSArA+wZXyRiH4hz+8k1OQoU6kz4qOln2d92LTjrsLQQIlpu3EIxGvhXhFaR30cHQeDBp3NgA20bV/dV6mlY4v9Iz0MOch4n8U/iz2ld4qp/vU+20dpFxcpa/GhBRwkvMtKf5etRsUgd5dIO1fW"]},{"id":"246ebce515b0cb5105ef0ca32aad8ef6b213ef7f1d2954aaa5a866136b3f8f5b/2","salt":"de50b5ea9f38e66694b65fe0620ff5a6e57b7724e43db096f7348b77bf73b82f","commitment":"7608cc5fcfa0e77632ed96efc9e0290995e165214eb2ce7e5ec051ce8870c56b","boxes":["tvpS5Vfn4jIm17DCWjZPaxPkNS33mb5/dObXFJ+97lKVLPJZY60TVyJDSNWFpwk1YM9jdhJJCFWGTBQ/X4jgIBhJIWLIpqC+HaeCnouip4B75qP1bofC03XVvdt03boZuekd7meI7rAOUvbehVGHPdhf7S9nzVdjjMX2/Shnqam7W4dv7nWoWC2X4OkkkQBNI5TE82S29GeVPMCkHAGcSCaZ9e3OSvjkqmAyBx+Pgr0ck4Ri8Gr23/5cox56hk8pB6r9eV+HpSMYmU+GTpe5n+Gov4S3k6MmeJN7NinJYrkVMBjTyX4=","KbDsgEJsVOQZawjGOOIce7OZUl1cbzo1SuUiij0KndSgGsDjFOh0B+Cn0PSSc9c+Kg3L38guJrCBz8DevPWNVMDUqp+8wpRziMcTENWOnfrQeabUWAqAkerNe43uFzGo/SaeZVFdL9owMIaZdn5vHltMZo5Kz8rOe2/bHdcA/VFaNucqUsxZ0TSQbr5JGr8GCJOOuZnoeI6Lf5dpu+Z3hIVjmJpgVfCP1JNkth7PiYig2N6hSNw5OyEPaeArAJ6FhyVoz7qKxUpGAknog8wpMNhuNmqxN7XH0UIbPmYR+5XhHR9hP9k=","EvToat1Nqyk1Oi/NNIre+cHEb2Zo5Nfbuc1dFZrlgL3zsiHIRO7bqNsjB9ehsTpRLv3DFJNacTKIk3EI8wUBr04K7iQQp5SUkTYVf2sp1vV9rmAC6fhwLHOrUBvRo/ZJA8L1n9lLnVkMTwErVxpB1FlXVs9OdHx9bnmyn3mDUhr8R/dhI5h/r6kFU3rrW+Zx3OBI6Cnt3JXTPtudksXUzLxXqXe+88cyFvEuE6PrAfuKGZPB9a38Nf6G20sef/eQpWVAuNRqSb4FlFHh+CgqnXIMTzbYr0W7/rx2XlrkBMNt6tHJzmg="]},{"id":"246ebce515b0cb5105ef0ca32aad8ef6b213ef7f1d2954aaa5a866136b3f8f5b/3","salt":"a8ec3f4a396e5fd333327bb37e7d1aa89bc842533bfcc5cca5a89b592bf6e4a7","commitment":"f3ddbc296f8fd138ceeefa16814708c0bbcaa7215457538513eeaf617dd0aa3f","boxes":["s4rrk9TJuOH+AINwrJTfQlLf5o3bwYWA6/J6P5394GB6w8OnAMt49xPOUk5D9g5CsdvcFpMV54ucial3rRm93TNXK7GKrbmImtpdJqywfUH/K8Df9n7C+xOzfLJH3RkBOisPtDHnOr3LZvAWR6u47dk8c3lHWJITJyid8VBpj3eDLcp2gHGPq7Wl5egdHafo28iSrik3h4HjllxlDCS0EkIivZGGhhdRvVueC+icXbMIw8Z/j04gME7ljnQEy1vfvaJeHcXijyecQQ0QRPbe0uS8Hq2jGCpbCeqra6mwttE+IeDdZoHJJfpqdRxBaNNsbmfaONCTsgreODQ/dRYKCi5cwL8dQaGBHhorHtaKaxb7F9wuMCFrkKiAsFCAyti8VPE5/NloPzjeQIrvNQ8bcMndipqxdJlh0Mw1jSkhPUNeBddP6oHMn9YYKr7vDYuTVXIPKOtZMNTbAeqIF1TYryeoltr8FioWsv9e2o0m18BXnDft/fo0/CkDQg==","MyGPJuLLUAfBNYjbBWD2F0z5ZVZwufNogk5lRYtSYCVRR5n4r/eGocd9jX9H+2C+wBmXbJn1nOG4kGfm9G+KXprkAZmGCEVmVEnc/iDkpzRqwK89s++qbh6mDPxYM88BbZIN/M1CZfJ+h8Br0t9g5DdnNU5/3WjmQbWJ9jVK6wea9sIiE2T/rTipgUOt3iIq5qV9DWsibemUFi1NO8Gfkoofwp/kDvVgJ/EdVnthW+jCoLcv0BeKf+1/7A0p4lxe1y3ZwfJTrA73o8iAAG0UPPgXIQsN4db1a4do6oYOmb8E7n8lcLLrgmv9Y0Bh05CCah6AmUiNU5yzjVMEq/KmkAy088mjSyWUX2KSz3haQMKUCb5neVSbUNMn1O19uxw89sgA6Q3HXyjcpcu4949UfEQtzrg72uANYaXq4dpT/Fbixat7HwUGKxRfqQWLdKDBkXDQHYzCBLaLaEhz1jvvjCST3XMhUMbH57u031PaGhajWeM+sAWZL6acPg==","9ZINDtK/5PLgaBozC5AqT0rcy3ulRBTxeGt3mIe1yW3pHekLbdf3sMko0jz+Asw2lpy+Itn5iF0852vaOzOwMY+wJd2ENTRom5nF/2vB1xzX129/rXY86uu7zHOpGGemJ5f5N6CRcFlzFz1z8hiQW3sRBruWNZ8KEHi99DLSoiG6hkLqaEtDO5YeeCDBhOsLcrX1hUjONOIxBSPy+KFCCk+jNsIY1pVRaPIoDno0R8WbsB9LawGCjP+yjW2TJ48VYpzWTEEDcwi9Bc1LVjf1r01DMl8Qgb17DW6tFqkuuOqKvu402Szym7UV3lSpe0Szii7xYdVjzl+cqeReFW4aHN+ah1wc//bNxvhZOtIbXqQWIMbPZgu9dLNDYgLn8kANUY78Ew1pnNTr4PTA4J/TTtFOkJQ12liKBCRDEjYdvfn1//2np0Xl/zT/VNW5ub3CFxijUfVMoDUxnaj5hrTcUWkCRRs2gDz1j+hV3+00o5yxC4F/qZYxV3wW2g=="]}]}]};
const edition = {"locale":"en","dir":"ltr","ui":{"language":"Language","draft":"Translation awaiting review","book":"Book","overview":"Course overview","contents":"Contents","notes":"Practice notes","export":"Export history","noScript":"You can read the examples and questions here. Turn on JavaScript to run the code and save your choices.","labs":"{total} short labs · JavaScript","start":"Start lesson {id}","project":"In the project","intro":"If you can read JavaScript functions and arrays, start here. These labs work on their own. The full English project includes longer readings in `lessons`.","map":"Which lessons build on each other?","mapHint":"Follow each line from the lower lesson number to the higher one. These are suggested starting points. You can open any lesson.","follows":"Builds on","begins":"Starts the course","lesson":"Lesson {id} of {total}","questions":"Questions to keep in mind","predict":"Predict the result","listing":"Starter · JavaScript function body","help":"Help used on this lesson","none":"None","example":"Notes or a worked example","person":"Another person or an AI","save":"Save prediction and run","hint":"Your first choice stays in this browser. You can revise it after the run.","change":"Change one input","starter":"Starter","repair":"Worked repair","compare":"Run the two versions to compare their results for one input.","edit":"Try your own repair","editHint":"Edit the original function body. Return a short string, a whole number or a boolean. Use up to six lines of 72 characters each.","trust":"Run only code you trust. Your edit stays in this browser and is included in the history export.","run":"Save and run my edit","apply":"Use the rule","applyHint":"Check each choice for feedback. After the last check, find the rule in your practice notes.","transfer":"Try a new case","check":"Check {n}","submit":"Check my choice","reading":"If you have the full English project, you can also read {file}.","all":"All lessons","next":"Next","seeNotes":"Read my practice notes","empty":"Try all the checks in this lesson to keep its rule here.","progress":"{done} of {total} lessons practised","history":"These notes track what you tried. Your export keeps first choices, revisions, declared help and runs. Clearing browser data removes the local copy. There is no import step.","back":"Return to contents","practised":"Practised","inside":"Inside the repair","input":"Input","fixed":"Repair","returns":"Starter returned {before}. Repair returned {after}.","running":"Running both versions…","lastEdit":"Your last saved edit is here. Run it to check the result.","saving":"Saving the edit…","editResult":"Your edit returned {value}. This run is for practice and is not graded.","receipt":"First choice · {choice} · Saved attempts {count}","choice":"You chose “{choice}”.","started":"The starter returned {value}.","match":"That matches the rule.","best":"The best choice is “{choice}”.","trap":"Compare this idea with the run. “{claim}”","reviseRun":"Save revision and run","revise":"Save revision","unsupported":"This reader needs Web Crypto and workers. Open the downloaded files in a current browser or use an HTTPS page.","storage":"Could not use local history. Keep the page open and try exporting your work. Allow site storage before submitting again.","unreadable":"Some entries are unreadable. Saving has stopped. Export your history to keep the original entries.","different":"Stored work differs from this lesson. Your history keeps the original answer. Make a new choice.","mismatch":"The program disagrees with the drawing. Please reopen this lesson from a fresh copy.","noDiagram":"No diagram for this run.","notSaved":"Could not save this choice.","noGrade":"Saved your choice, but could not record a result.","noResult":"No result.","lineLimit":"Keep one to six lines, each with 1–72 characters.","badValue":"Return a short string, a whole number or true or false.","codeError":"The worker could not run the code. Check the syntax.","timeout":"The run reached 250 ms. Check the loop or try again.","startup":"The program could not start. Please try again."},"languages":[{"tag":"en","name":"English","dir":"ltr"},{"tag":"ar","name":"العربية","dir":"rtl"},{"tag":"es","name":"Español","dir":"ltr"},{"tag":"fr","name":"Français","dir":"ltr"},{"tag":"hi","name":"हिन्दी","dir":"ltr"},{"tag":"id","name":"Bahasa Indonesia","dir":"ltr"},{"tag":"ja","name":"日本語","dir":"ltr"},{"tag":"pt-BR","name":"Português do Brasil","dir":"ltr"},{"tag":"zh-Hans","name":"简体中文","dir":"ltr"}],"fingerprints":{"en":[["bfce91b5f4c7a3bd9d5c7533be12dae9722c5a33bc163699aee7cf5c0ef2d2cd","915574c7b9c533e96b25a09a886e56245ea59ce772e47a5cedf0e126dbd275a4","9318e8f3b74b10effbe5dda971e6ba87354f68273be46583f66c5066d99a2ed9","a3261eeec13ee001672e201c73d5afbf349917cc5cc80d8f9bb6f22cb76794b1","1c524e783d664f1c2dd9176729d67417449882b294671a57f63d27da0fe684e9"],["c0dfb2c0027039f8559f6b2e2c592a2517995457e87f2b90b39fa4b2f7845cd9","84444e42a6d7f35353f8c20eb2785229bff4955ff809435df5356287e450d1da","a17621fad6dea28d07d40a82f5342544f7a32b88782e0f27edb849f318882ba4","93519d7643baa3cdb127cbbafea7208b7a4cf8b1a57da72125de246dcb099c04","3f5e753c03f021e2025d3285299ab2b2ed443f94c1495328dedf98eeeea1326b"],["405ec3a933dc3d4b25fb93b432e0d1406c371424be2294596b67daa9c20da69a","39fcca2e96d5496149e19ac405cc345ed75e9b2129429a0992e66fbe6c5bd650","07b2b992989541b5b48616c2e9fc8f3fa75034888260a0c164f05d8bac51289b","2d45919414e08f1d70a1cafc607766720e328035d0e44a3b52d4a3597318392f","ca7285abeaaee6c32686b9cfa201198007c2b1f0018fe240bbfca538ce3316fc"],["a1fe97ab34e9a6f981cb8f7f0086c94cfdd8a45ab1759845cf2eace8562e78ba","cd9f4c111116a9a8465e013b7b16569cb5192f1c8c62439db97bdf7e5171738c","1c9e2fa9897c6971b4dbf20d84b5f0cbd91b419ea3adc26cf3f6fb83babc8616","9aa8db70ac620066616dc70064d66dd4ed1baf4ace9d8f09799c5042ab9953bf","598f9589b818a4e2eacf6e32a25e6274c09e912fb88052ccd1b33df75f40f6db"]],"ar":[["03c92adc353ebdde4df4bc7011b4f3f76cc8687229e79b9a2608f67a57b26be5","5a42c061c4deeafbc8b86e7d4050dcc50e261db3f741f6e5ecd30830b27a9654","c6dad72fcea82c67350b42abcaedf7cd756d4bb21a760baabe8c0e0a25ecf02d","837dbaa74c39e27b8f442aa9635a365cf7065717aa73f0f1b1ef87e35ace9735","1dcbce84e1bef1b18fbb8378b73b528c5ea68f07df643c662d019a0a20a3e7ac"],["423dce04350b4d4d6cc3edb42a06ae35609a6d1e188982a77e14293c08888799","857c0c301789a40fee532ffb6d85df96a87a0ee80bc86be71b522945a45154dd","6e7d07efdfec3b3fdc34e905362a4d844772828ff3b31d20e4804cb0bae83052","6589d9cc4a82ab093bc1e758460fee067f0c9b61fb711ae19cb97ccf239fe5a5","830a350a75ece99c8f6777d5883b90c0ce83ad50712372ed9e26a269ef7ef121"],["3ce6ef770977eabaee8f92449ac73da835ecbd0f7a71127ff75877978ca048d8","c6174af2cff6c2bdea7e459aae99856ac4b106d0ab5615fcaead18185242dd01","c3870bc9a606deb6ec84448c603b0faae5d2b63cb412b93f6e548edfee1f8862","5ddc10fba967193f8567585a5e01492a990d2f1949d1b63d188d920055076402","8671e6dd277fa4da68cff49ca3b95a6ad78bb01d250f62b9df784f7b710c032c"],["772d7cd5b239c4857d2bd0398be9d015047895be841cfb9b4224c1d737a07ba2","05c1f37b0bbd743ea2bfa74c565b1447cad5aac942b4d651c0995757ce57547b","53957b7a4da06787cd89f4323bed8f30827963df0c43e1693d8e45a964c3e7fd","f9b3c331a55e5cec421a1c55b75fafa0d853fa2eb10ad7de2db1bb65f6762f21","967cc98c4d79a0aeef455efadafe9929a6c2841770bf0be7b98b6dacfc108a83"]],"es":[["af5bd45bbc8057b32e3b947fe4a1fc49819722bbafa785a8f4c4b5e9c985f232","c02db0fd96b038b39fe255fb88511b5506bd19615398d5d49c65a05cc9adc340","1d7a4e56efb91d368921b9b5a48fac5594204f21103d33382eb4d9d69ec42959","8756079be09cf3f007ca284b45a1a49289eb5f6922c70376f15baf0f78fdaf24","c469a05d7823c69311c3cc377c8d304f7dde021b52121fc61c6d3dbbbf2b7c17"],["f1f11009dd45af05c4ff17cdc7e2519510b8c32c2c7aff552a6be91cd7250745","67a9d1d6123f7986cfdfb52340b812de866b6576437f59093717dfbdc703099f","0b7dc8afad96542461a22e3223af03b434550d77af6fe2f2cb3c865cd76f630a","e12fc2309a9e7e8d7a9ec970826681aa2a0dea779766d313642edc34e97a6d96","a6cddd77dff1a493937e50e923abdac8420de58855f02d6f387d82ad412c47c4"],["dcaf925fa3cd3d51a5fc2948655d89cb31908514be28e87abcb93254737041ba","0af4fd5d44ae9be1c4d82366aaf368f681e6622ce4ba03635334969f15a09fb5","dc2240f54d90107d08d6549e2294ed2959041b9bc8c333f10604a2bb50e69f8a","4a707b2e5b754dc3969f30e753e99d1846ad04424b4b934a199ca3f8d851938e","8cfe7129f29b2557ac90ce10d254933f420ed06f850fde7751e90f9efefed099"],["2f72aada2281d21d5918a36f38179cc3ca1b0754af11dd86ceb0ed3c5e815e73","82ca4f9d3751edbba73c8560ecfac14e048c760da7b7c6579645e3dd6008b0fa","91c0801f21f205d96b1b8f60271821e4154f52314e0f24a36a4b679715737b0f","434da86cb9b477c1b3c9d2956a4346f004807096b7ea1eeb34bbd48738c692e4","ce79eaee108654fdb1661acfa18f64113163beb868f19b469e2e073dd19daa6a"]],"fr":[["ab31b37bc8a7d23969b7797ea3d90915e3363e90689c5233235e248bf7aa5521","bb53f574d444309008e540282d81f573da715d88aa1cc6549daa79d31592cf76","4831bde25a94f479847b7622ad989f56f5b150cd31865936fbf33d1cad39752d","1a2cd78dadf4fef216ff95f42b0070f258a6864de05b4b1c807a1bfc803014f3","9dc798efe58e1ede1aa4eafade280b21cec81ac14e6b8e7f8b5e610f08d38e29"],["0469b158062b660c2e1a6313a2efa0525b53cbed5618285dcdde3095141a668c","207bed040abbdefc48a7cc14cb2d294920c77336204bba78814e7a30030d7f37","37a9f8af5f3d2ab671fe8ed91e70201c485e89c23eb9219be8457f4dcc50e362","0b058ec1f1c638fd6060983738eb72dd333e78438bbe43c6f7eb2150d34a4563","e682f2ac48055f13e8aa00a1f3bed1adb60e1eb88b24b4173fb38e1ad3a7ea45"],["4e7154cd9159e943af5c17303c3eb238f68391ce2b4e4dc5ecd084539c0d0849","f31676a462c253c7928f285b40964302fa494b5b7a19f7c0018ae178476dcb1d","a46267b36927a30c77e7e1cf58d71d3509e09b53117687e469bc2dddd540be80","7bdd501208e54a235324e182e4aa6d2a083a8533755386f6a8f1a25cafad14c5","37108b323946b45613283c9545d0f356dedcc426e05611aea7655b8c765c4605"],["15242df88336e4461aa0400103f69312869da5e69e26fa33a26cc26a67eb0c77","4a2b31fea258a573945541992f5a56f29b60d367e082a045b9b6c225ad27a885","5739169ad74a898d517f42260e0290d71e2c9db452ff469afebfba69ce4ccb46","1948a538c9b8e46d730b45132ed5d0a3a60761fe949802b0edbb7b3952d3bc34","e25351bc1dbc852d4075797ad5a2914d93acd71a9faa7e7ceae83e2f20949e62"]],"hi":[["d7ccba630a54a6c77c18a9261b1ce65221fee1c283b20cc8824d80998a87aede","935e6e21ac98524e8715eaf4000d7efeeae5f0ea59f8919ad107a8f7a9ce564c","71e04e711073ba32ab3f7a9d424c89755ed56858ed7bd383bdc90b9bdd3ceef6","62f52ed8731b72c2b584656f0653c3156293890e08aba0b99a4cd1b28ee3519f","564a27ee6804584e8a9b6e95ed7236dc4a2c792f4da858a06dc065e22fb33e6b"],["b750d7e582846a99e1dd871c2ab39d06753ec38d604cfd9d0ff118ae6f6de796","f213a011afb93e9bfd3c97f8eb6ff1df932393682aa1ea82df8a94fee8ee1801","20de0d0b5cc04aca8f6e942c00fa28ba0d54f8ba75c96f0789ed29da4a8ebdb2","174ebe8773be7225e9ea8750405ae5aea6485cd327572b6499a1f7ca4cab2259","2c12a7611c9b6e4e7c3ab7264fd9a4da07465590ba137e0989a4e8b5d0c8dff5"],["7f5eb372afc543f53aed4f63edce653c6c5a2bff06ba5a9dfbc7ad856143577b","a3bac7bca317bfbcc557a968620f5383ed015311c1744c73c010fff4b15ffd52","c51c5915d4c108ef512b4a0a0622ad2431247ae96e66c2072438714bfaeddde5","c3ec1fad4fe4373dc16be11ce1f8c517ed5f5c9cd9451844f8785710f9098aa9","ce8cff6be74ebca064e13475273fff248f5d14cf65a3f6dd5c81a8a87f19b877"],["5be30911f8c480dfd417ed69e3cf10f6be0f5dc88a1b8bb44538779fc3fa7a7e","a73e650f943bb6accfbd11c9b74d85eddb921926aeed2f39e55d1425d0d279c0","063b03e80f56f3820971509340687b6aa8f90a9ed8f5b7366efa4b38b3497a28","9f0477117719b9713bae02d9708fd24ad8ad61e4351479e1024d072a667bf5ec","6aa835d3a7b61b452e30c7f1cff2bc988940f9193ed129017b2b36f52f6a1b61"]],"id":[["56fe25a91ec84ded62c704bd5864b876378d9ec17b28412fdf401e03972aabed","a81067cef60b0268b80fd95fa6a0d562e87744ee2e0f7ab633c9cfca172d75a7","917f2b5e61b146d85485196bbfef49f4f986fd42c3d39806e6a59679a8e48c99","5f355f8204a9b2034374cd18eed66115f707e9c09495c0ead227011a105918c2","d5da01fe3952e13acd164b79caf575c33d89fb2eb01ef85a7ec9af0ff2be8b6c"],["23f738f8517d7f4d0d903b58f31afe64d52e3b330a62436307403a031be455c5","e9258cbcc31a40c65e8ccf574a7e308e1d95f8433503e9b8267b144e0d9e5782","844f2fe225365806873ad95914173d053c09e338199e91d887aecb2b6e157645","e719c3084428fe2b63f611694e3a73442a65961725019e6da7c3da4309411457","ab3577952d732325e7b55a900534711819b1596af355b765cac72cdbf8903619"],["56b44e8072803abbc38118b930902dc8c6eb9a23a323035a8308f3e73d070361","c82c66a2e9d4469edca3917e87bf37035ed1c66b4ddbd15fc1c472532bf2b1f5","20228eeb02f4f5af730e86176aea8c5204ebeccba33ec14eaac31baeaeaadc7a","48505c899b10a74477002756ce36f9920a3dd33e37a1d8b10ae663155a4029eb","f12047908c46deaf28fdd4e506681151249bc5d52e0361c5940dbe21084edbf0"],["c4a64dc85cd7ee4b783bbb1038fe013a5f773d368c4b2c63895bd15589220549","a078e1799c2385a6fb18476e3df589e3e37772349cb5e5512b13229c1d8b67fe","a42a92c88901dd3dd2006946ba7a15ed436baedc246899171ae131040660a562","fd01dd386540c3ac43bfdb12eeac4a720ed19192901dd4609b3e6f1c0d5489fd","0c4f2f780b8f11de8e9288005c407580994cda61be12f004d90287cfab80f7ee"]],"ja":[["efbff69e6f2f21c4872a020c4bc1b71154df598b4524122da9c9a5fa66079210","989561a43416f78d806b1f223a706b0be76abdd54e6318e3aae27ad8aaa0cec9","86e0bf2a1bb5629c2c2d8fc5226734c670b4d66c181e9bdff3a4cd13f8dc779b","2084355d2d7adf3b0a357fac65f457f2280d078949f013ee554af29c0772be87","8150b8703e358d7009ec8bbea45f3441b7f8f7125044b4a16c15a5b10a0ca7b9"],["a5c2bbf71b5a24f442b7c22573ada8aa38a38d6ca91970a15d9ab1590df73ff9","ae36beb1b32e949f99d5a02ab2a7254ca634b1da6e8a4fee8ceba2a7f878252e","76819ece63ef6c957a4a2ab437faf0ac943bb0ab82ecc24becaea9001a068ada","1aee6539392a2e9fabd7c290fd13f73322e21ab2d81d282f9d420cb36f60a29b","239c0429b226c7004f98a9b885e4f4cb0cf8c2b0255a3abbf45427ad2c023937"],["661c28331c61577c489373477ae67dcec3b4bfe768649ff770f1fb93bc5efcb4","6c156d8f4bb052c454dba2b8b38f202ec9fb162c0f479c5008e50aa5b2ded268","9f8791ef57b08929599b701702446691fb975f3d44ee776d322c3abcabd51d8d","8c8473eae10af31fd1f00861cd6bdd1f2d254f5da7761946ceb8c53305912fd6","05d869215eb1d7d44578de3003b1c58bbdc4081cf891bf43696f5306489d7f8f"],["fc3f8a09a80e27b7c71fd83a65a91f5b247b4f9daa8b24b7362989796cc03650","49a6bc93a4e539d2a8737e6d70a41dc974217dfe5cf425daf8ac4614eb1e8b93","464a568a12c8e64c4ccb83666b80f3c069b33c125021b071e81d954f95f0dec9","8de6e90c19144cf1bfd01125113384f9c96e24519da5dc2af06fdf2b19a14077","48893cadab10f5d77dfaee3d3b677ef1d01563a1a9006adf56bdc97f93fa5e28"]],"pt-BR":[["2949ec7a0e61c5c8d46d85d627ff0783bba8236a54a090116850bb98636ab8b4","2c72fe9bcb435618c8a7b7ec3ac9419348a8a766e933c32db0a1a0e90c03b7e5","016c129cc768fba8afefac12f55f26c20a3984a5337fbf86753034d09fd3b6c5","c9e333a2b44de0b680c6caee6a4aeb23bc0dba476cd53396c70f75b8bf6a80e4","fd3c0dda30c0cd1f8e52abe53aeb09ad6a6f1b814b7b758a08b025e3d537dd30"],["e0a386b5dcc1f5b37ff9ac85802d1ecbfc10d0707efabd71a4860d4defeca379","386415e34fdab3f8b51b9577869ada676a322244c2eb171ee191568dd4f067dc","d83bbadac6fdf12d7f9b26505e0023a57c041d8c72cd64cd7467d3f68bf699c7","2d1c05af50146b6f387e0629f5beb215191fb431d940078fa6cf8d2134acb192","798b55b0a9e689b537f03980600614a2dec31dd08c6918fb8ad91d8b827bfedf"],["4f04ae5126a3a69ddbfbde49622511325fb88b6be1bf65affb145c428819873a","95732122a834748edf61ab78e663d175492381aba00d3442199f30dc37655a6c","705817d8ddf2585a1caa430c6dfe9f601037a3f75bf6df5a19a144813fa3a327","6b912b9a87caf211387edfbf1a5d9e3a3c1dd92f2be5e700453cb35994df0e35","2cecfab6f7dbf21a51fd23a1c3f0603e36110cbbaee5fee7515faf19a358ec7a"],["4448f9ad368529128b98361aea11df7131b06073cf185d6fda2dcb78e4cd6921","7a47881a2516fad4ec6cf0a530b242579326917b49031c616b5a4844a5121574","29353711b42e6a1c4d1979758b75cb885daf56ab642b8e8ac290dfc7668bf137","55496cb4e164880716ec4f11acdab7456b2c1fdf09ea39cec55b8419f0d0eeb1","c2e088c89923c4ab7bcb04a5bcc0975c064f51c1fa4846c0a28336c51f078cf2"]],"zh-Hans":[["cc342c55ee140aa1bd37ab241d102ab53893a51af5a349f6594125c828b2a262","a2f565cd5ee9e8ceda78d5b5185d4312db8a867ed5277e2446135308d10bfd4c","b01abca2175b53cb3b02054de486fbed8f0734a5ffbc70f4f30cc5b3ed765749","74aef9a5f261f50bcba567ba44fbbadbbb5a54c74bfa38d33674fba880d57e64","794f5ad4151cfc6ed422558ecaf3b27e20626746e4809b2069e421bf281bbdc7"],["ffe1f987fc31edc2d14f6959690b6001408f691610ddf468b8f222ac1a290da1","b472ba5e3ad3de37503f8beea159fc8611da36c59db0e06d4067c6e96fe9124b","b4d6b627f773505c8fa3ed4c311bbe7fdd2d7908e242643d15c97ef6fcf5fade","3447564f7aaf593d68acb3756d8a540099103f1945487fb61269de59aab7c973","c5e9e9686b827dff7856b90594bf180e31dfd9d682007a24cc764ac9d7cd5306"],["f8c20209d0a8418c3adfaf0e86eb4f9686d0169e2e3f12f3a0792f006ac31be8","78f1e32e69fb86f07ef57ddd66298a2b30799373a7d6d17a5454d9d0fbd3f50c","025a5557e74cc95eeba675ec64d3b09d5cde39360665bbceac5e6fab2af1063e","7a8e4441780914a18ec7cd7cd34a5c55a7cf81e4dce632c777932fc772c22114","2383da5550d27b78fd174e0674a2884e75442908991898289e3a1df4c8d960a7"],["3c9280b647a1b9e23b0557c01ad7987b93913f66d8023f7980ef9fcf808a2650","4f2ffee56ea138d7c0f6c72303d286b5164df656dd06e4bdd98036d008451cb2","7635f655a3fa2c773202f257421e0f911f0d582e041d3596c2b9548367450f2f","6754286cde1976a0b38f98c03f37899d63a2cb69f837098081d551a3946508cc","41f570da1844f1b1eb7dc62f5a199411319aaa45ea0e967ebba7da8d08f94052"]]}};
startBook(book, readerCodec(), historyFor(book.id, () => localStorage, Boolean(edition.languages)), () => runner(edition.ui), stateDrawing, atValue, edition, format);
})();
