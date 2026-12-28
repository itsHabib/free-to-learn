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
const book = {"id":"packet-analyser","chapters":[{"id":"01","version":"73a03ed5caef6e942fe8865bf3ec183909636c36036ecd040f32372b9b97d1cd","prediction":{"id":"73a03ed5caef6e942fe8865bf3ec183909636c36036ecd040f32372b9b97d1cd/prediction","salt":"a95ddcfba4038b2232fe76a8720a524075f679dace6f594da264e5b30fdee463","commitment":"d2f5edf905d4da7ee82903f549b62c13fd09196266d67e8d352ed9c175277dc1","boxes":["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"]},"questions":[{"id":"73a03ed5caef6e942fe8865bf3ec183909636c36036ecd040f32372b9b97d1cd/0","salt":"22aad60fbddc7a4fb66ed7c271a1a41176265e76c8723e506189bb672314ca23","commitment":"4c94fa19dac379c6af65eb0b81bedb35dec0cb1b058b16ac0e8b31cfcc87eb6e","boxes":["JrPZZpKH1rBE5x1PegXCXmGRoU4Ugw044dqMudTCCG7gCtH2FW9zdepxEXqofWUDEQgDWOH1+nnTHwEsF6s6oBeEe23sJYT7gVNZaOK4UPz8d51m7hrR/J9g0++sMe+00IfTY4MkzO4Hd3jdjbGFKv1Vjk7Z0WDpcqYo+dR/aeO4f5DT7wZ2xzYL8iRYD7F1i3UzQ1exz0V+Utzw9X04BkkV+kY5k7JE4RlcBx2AFVLtVSbrRQ==","V4SDgrKVUlTSn5q2HjtZrPnB9kV7SRyN42jejZzBJU99+fXjISGPaQrr+5srofz1RlIPzFeSCuIKg7XbuDuAuR7AV3l4yC2noXiioOmHPjTHkuXy5Q4pB5M3xOpxN+wnpiuIj5qlVOD/zlTz5SNZiDWCkRV8+XetWfBMrVLEE6iLXJHxI1qp2tFisxd7fL+sQ3pJRY7j3i9V0AvXEuPbSzTfve0mBHP124Yd4w39eXkxlxL+lw==","dDbJ3R8CWd7F+753Z1cDIoof7e29YXSXF8CM4a4j5NSN+WEFyfpG5wcIUOlyfdmNpU8txisIRHdNWzwnK+edB27Jn1fXuwU4dZTnbB6cCneyp0kIE5cDYwMLyPeiwD/Sv4PrSMdm1qIruTu73ly0JqijCo4SVPiLBssQgXeSVJ0gUc45CQU/99AN01+u2biX7sc+NXlaKSbk/fckU+X5CAdhsFQZvI1Imp1mYXfDc/7M3QWNUw=="]},{"id":"73a03ed5caef6e942fe8865bf3ec183909636c36036ecd040f32372b9b97d1cd/1","salt":"a29b2de826b45b906b8f2326f71a14796b848ff45d2abc1ce7851958891a503b","commitment":"7533d0fdce97e1008cc67dd0156bb455a25d80cd08f415cb9eaf7da0fdde9323","boxes":["X8q2oUavftbl57MEz0hXaXIflX70c41Uf+sDk6yoPI3aWi4Ms3q7qNnK5dfQBp+4O+w5YnpaiXqXnFxT3USw86TnBWTk2c0Cm/MKjthDWS1kgGRFc4YMFUJBkAAvkWn9+k2HoYAJ0jknEZRz6rkn5K5Tgo54NI+CMp4MaD9LEai8GigG+FGn4e1qcIYTHA+Jr2PTwlFH1AgQHuBoI0XFJOC2tUq3iBmLfYVaMpr7Ta9A92YxnNNYpAm8ZW+206jzFxn8Bgpfo4Jhp29oHXvEE+3AWr0M3SdtiaXw+Mc4mFyvul844J9JPhbWqrAQDVql1eETl40knQ6aQjJf9g==","QiSJCE3F9sbaYw+HbDwivz8NuNxjcM3FIUKhwKx8x27ahe70cwdndGyoeXXiC98BfCeOG+hMlSM0yM3GiSByigqI5tsOWSxt2UqyVMRcXXjlFtHbTVMrWkVNd4+1ii+j3ePRpWt09CKN91JXAeupSC4N8zWMk3AMugpLs4uPbKf9V0OrlxiTgshDTKgZni1JrG6MgKYUf3bTk7MoQznc3nY4s/BFrG8H8CYYnKelEVA8NyjBw0gwX89g+qIJtratRVkq4nL1Hy5KD6puzRYW3SYHUSw5JPy+i56Q/WsudI1drCgHwjpUx4UDU0l+d8aiJ+hTy6Axtj1vDqfkig==","S264Z0RV5nftwSSRbNadXTSAWfb3903+uvpDhVYFWVOg1n6QUH+rS2vfyDiU2GYOn+KdbDWZiRYxEvW2IV08o47YbnYiXPjbJyYTg/BIF56CSJf1gP3wU1mePJKbVvfQCPW8MP+LuNhz1Qfqfitg49x4Ejntl1mK+s591T8b7PQRTLT+e49ChWdxzMAGlkZCfOscbbU1SrzKgZlx0vd8ryRbq+gQg1faBrE/ZAQGz5I88912dBhzupsnV7qpl19M3GR+eKzLawgj0S6rMMAEgDMP7Ty1/nudgFBW8tG4BJIbBhgu2cdEahY8S6GC1Qlt89aI0qtx16bxn/joaQ=="]},{"id":"73a03ed5caef6e942fe8865bf3ec183909636c36036ecd040f32372b9b97d1cd/2","salt":"1c367ec88d966ff61d38f7ec49a51675c142011d1a5696fac9e0d9c76bcb989c","commitment":"f0f8295f5c28f5d4bcf1dd2f62b414ee677191ba48f1949f283a5ea660fb2511","boxes":["STtUqtR1g5yh4aJcTAI8LaOAK2AiBAYKpHVG8e2YdZvNl2kOwRzYHWmH+qtDVJbH8c/uF5yz7XzoQScPJwlMgEOQErtwqJ2UsamuUEr6/NZV5gfN17tkrPmhrmY32flP6sLbUP5L4fZy6BC6DWxyHjyk62DJFBH4ez3iIUgGjbaC8pb+Wc+rQe7CbOmxlZQvP/Tj05CzFXSqg5IAmduOs54MHizxiovRrK6ZOiWeHv5pDYbOtkjhKrbLey5XoThXEkbEFTW8U5UiKrMI30tSaaExQQHiDfwJneH+6kUBd0jWDLweiil2sAKvclsd2y/ZuCeVi8iJ+LgAXBY=","35f2HQPk2y4ZFP1SpkbyA1oOp/cYL92RZ/gENHVhsvKYJ4beH9sc46NCxA9RQ3VbW5AYadGCT453jQmNTolg90QDXNZO5X6o6ynsWBCmZDd4vLrlskuwBpCicxJBs+r88NYmuVLAv+Ra1CqrA5yXINZ1/fhnYRMNgkuGtK95O3jNUvMGOXTmDBJhx4Kqx9ZaOupqtBEGyVykIyk6t+yhfMn+4i2OCSZ/LHl0v5Qf3qjiYLi0SxYDGNvpbc5GRuKyD8UHe4QKoYa7xFbKq0rHYyXOaJImRajyuO5ymHNNACn4wTPbW5IaWHMqL6GUQc7VpUZbi/oyFtKms1A=","1jEqRaeWnspnUkh5I1Uo3fNwzfoZzs5W/K/R0RfU2bLnOeDchxLk2C/km7nlFJ6AhOChq90wfIYEt+6bMexo6LlWRE2nlgzvqQjz1INt8nCwnoQHfuPnty2Lidg0EUxAdxEKAEAmZURbPmP234K5FfvkQatlU8M5l352vL//WpqntF6+yIMv4XYB/Bw7zNJKodzQx77bkHhgG+2XTHBoRxA8nTe9AM3WJu/xngFLATY+g8Dm1e6OX6VfpOgZKwbiOmzCmgf/omDAfDaqfbpdW8QL3HYhf4DauZsSpZezxmYt5f9YXol039HSEgtUjxb8G6mdKgm3T9xg0aE="]},{"id":"73a03ed5caef6e942fe8865bf3ec183909636c36036ecd040f32372b9b97d1cd/3","salt":"9a285fc6a40611472dffb2ded7af0f05f68d4b4cec69f50962671b666c1aba43","commitment":"c41100b8de753ef3e9dfa6ad78a18bc86f49f1a445f19bf0092e80b4aa8ee6f7","boxes":["yQGNfd2M1voUoeq8FEeyMyTxPt2Brg95VNnLlyzNBi6HX5isRRi/KOy3GgHyA/YH2PIkIvIl2YrgPYZAf5BducUFu7r54C2huU4Kx3pBQ7lhmYRV354aKOIEn0ihfcJqU2tFvd5r9cli1oLmG5tyOYTt8VHnAz6Ao70KrIN7OichiNB1+rMKrq5nDXzF+t1TFPwr/0GEsGuGvUHebPaNKO4rz2GUGs9bSAbfPBG0/zICRjejrUtUgXeKi8+KdKK0q2Jm/xnv83KKnOYMQkNts/8R1LksFeoX6tMyCOTl/s+aMcUvXYE52RmYkFRUamSkte87AHFn71MiZ15TTPbmJVjwSIl1HIGwg7wF+BLs7CTCQBl/TXyMpH3HaVE4Sg0OZjBndRJ7XPatFilVJltew0V9+kJkIu8eiqBDlkQe+vPUYvfin69+vu48J1VpznyVzH+x6FxEZ2k=","1If6i0JIQTXNph6+Q2eMcZWGziVZ+XMwsl1NxIhodso0j+q9rQkwZyFwcr5nHkVTGMYoRAVjUWpVdFgC+xQnQgoBZcz/x/zguapjVkFZD74ZT4Gj7UeLQ27uwcyoM2oIpUVISoymxuAUzhcHaGiKsImx27SpGp0jjJRH4OXRxM6D+RJpK3PhODJ2leL8hOTLBJ4IABsL0M2aZWLO2aRw9fRjnUa3CqlEoH44DNBdYkH3ywkEPksfCCJddW3QwN9SujN9HZ8C6YlI5wyEU89Is0zawi6XuBzAOgKkr6rnwmr5XBqOt3o8uQ0Em7afv38x3i6+8bxwYLnRIyZdK8jNawYqc0Vr2CYSNwWjXrWaRDkd57eM/H3nyAyoFZTBJt71dX0EMHBdpf2qASV6ToHF/fJzPtcPGO2kVUoo1ccO4wX4vZ2BKJcSa8fQiOPXMqPhTBkXvqkbmso=","zlCwUwR+oVsHDE8K/90KSseDtcCve3+ROcTcFTrBPcOy7l776LglmYFmk0B2iirv6Qb/OXZccjwLTzLiwMCPH0B35hzYWTFO0sZ7Jxv9dpZ1yL/xHW5WEOqPZd9hZ8l+oMO6L/RoESaA/wahurnjYPY8fV/84V2b+wQ7NXVUJQ0Lgel0bPyxaIzJnV7dzxw6IvAzmBLHDZxKbHnQRkZ2DicNOs/pMefJI1wnGS0FsJUv/07YQAzDw0YJ6cRmZvc5ie+5SA48nRFKlxKonmH7eUuBVatA58oWes3zfjKu2eK9/Ehx6okTelnDvPl7FQJ5pqokMMi8Od3cHc0ngT94s6/xZR3sIysoTnvfZkStDqgonOScDiQC9AIHhdiB8s39ylBQhlnDWqdabkqw3sI6xzCkMZXQAERkyQ3O6qg9T6PiNWoegJUvVg1bOpqn4EwU/bI7+EalIRE="]}]},{"id":"02","version":"2d5756e097fe761b53c5b575c3a91b213cd864da66ab3ec96c959fd6febda805","prediction":{"id":"2d5756e097fe761b53c5b575c3a91b213cd864da66ab3ec96c959fd6febda805/prediction","salt":"b9abea2d90c5e5f155600afb1eedb88511a66587b7e8982ca8b6e209220cb209","commitment":"5f4da51dea059fb31959796dde9093a4131ffbf2bc78498b4fc144bc125779ba","boxes":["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"]},"questions":[{"id":"2d5756e097fe761b53c5b575c3a91b213cd864da66ab3ec96c959fd6febda805/0","salt":"103025ac44c0880f21c8c4190a376fd4d43f1f1f0efb9b26d5328737c9781c47","commitment":"1e9cd78883c6f66df7ecb5d1f1279036060356e5ce63e3bcd2a64850290a69a6","boxes":["5Bz+CRNFNhuMcPq6PFNUTCXxelFDH/5mTBP07oox1k+hvsmXwXHcq7oER3ZIth1OGcgmSAdpX/4cDbeA0C126QgyILSJviZsH3OwmvLTjUMFaeYs5uwI+Pzx8OK4fMgWcsnOQLJ/o62RBZYaOqKPklgVNtfonVE9BzU+sUSRd9ZgAUBJVkUlMW4kdaxtnO5u2h34VQRALPXa/xe5YWALPt9hWINpYwl79Qv8CRoZyOU+PLdPpWptIZ0KvceGbvJVn1kNozV07x63P3LSL8ysnYjTaw==","+ci+r7Iiui0rdkD60efHZICZ2uMwasNtj9iKayHBY+Dbyfa7jUhOrCwpnaziTpaexofMfOFK8pHhoMU1eRo3rYfamrEI0bHkMHNdogUkGgOGHaTxK9PeUiSTc1DyeJTPbzw2aMG5MT8PNRQK8kAkrjmiBpw3PVhELAOBfWss0JOnvXlPmA9/hUvDJMkqk11y6I1vFuZ8RLN6qeYYz/zLf9u1JY3h0hb0BlxFzE1EkQroq7WGfkO1ecvIjA26a+KSOBbmmVy3cYiIrmeYx3X546esQQ==","JMmCkTBXkCqcAqb9XoHj2KcF0yGlRn4FZCPpEV7Xm1xPG/KmT2ErPyxFegA1KxivwIMbUQ6alnw73D3aE8FrAzqauc2iQd3YU+Lzksj7TVNn4g0dsPYuhI/DlrTZYoGGjCrIhySgRPc5DDWmX6jzKTD7Q1BR0a+7REw0IJljdlXkBU3i4FXkgQz+AIWSZdn1D+ymVywIF1MoWIeDQTMJ3mBSHcpthwQ+ZKHgYqhZ4YaZ6rb5ltUbBoo/gX6uPlMEaJtEO+pMEpD2iYLk18Q96dXNvw=="]},{"id":"2d5756e097fe761b53c5b575c3a91b213cd864da66ab3ec96c959fd6febda805/1","salt":"5e1d6f8551c3b9ab12671ed5452d13bbb3fb38c3d4988da9716d9cf1378f1f40","commitment":"56ad7407a4e42bb14ba1f02fdec61c00aa1e70872219a74c1489701a21f9080d","boxes":["GewnAqeULU+0WV+CrWfbXdA/P5QAtHL6XqVTJC2LOSWZScj6EQqRAdYIi+h3pWFD0ZC9IeyZQ0Zia4X/S1Mbvubc1h6UuZacMQI52vPFC0kMLpQMSicZX+yfUOrW7Q4dlOoi2+4dsy/v3Vz27xY4hZIP6AWOjapZZYbk4PQjqGRafnBlSjpDQMhxGoMmuKUp/WbAXC7YgsxTNiwOIUmWUCs8QMgCPG/IbG+bIm3u2vP0UCP39vVyAJd3/tjc0DhbzrWUTNLiTdWhwMJz0/mnnKA1fLYCsIWSmo3T3Ncj2MN0wgegudsxSZvBOa8gUyL1hYq/UT1S1VdQXEpAPZw7yUx/aeHLybbAyYvzoQ==","x8sn9oH5+BcheRDCuklfsJbDPpLfN4lVLUzupEaNnwkFpymTlNHgIWl278l+Unr89HSSlTbTReaqzumXqgKkz3LWZy4hUTUqtX8OjxtQX6JLP8WEaCxW7RfytLf7L6zaLZ+bsJ7BdZOl0RjPpcnn+n4Asejd8H9HC8MTQsZv7qI6hg066YRltCi0fmWnPdRnQHgDSlOH85h1uvzl8nDNAigMz9S0DBhYJVu2rWrrI+HA+mBnyoWToeQV4K08PhAR/8UXV1tA+ZVFAupyy0gPNvX8mbjrR6YDLoMMs+2Njt+/Ha7Rok0u8ffO3YHgLrMWov977g+JNY/ukG3LERdz1Nvizns8vD57w5gvZA==","El08YwQ30ZyXG0A5koPBGBW5AHsF3FZwqOFUY/X19xN79h0t0V7j6ecDJ2hD15iVeb+QhH6w0nApg9Smt7iVWa9vSdQmkpGOOLd8Ad8P30kiuPrI8/Eaoy42XJ3MYnC9e+eXpfTwYoQpgSTMfRetlSPYEc7qd4vlcdO7FRfS66TokzetTVekhTXZHJROlKqGFbchfKaiVBbKQSNs4TNQUF3reVthbkbcDakZd9cIdPv0sac3wTgdfpO0kZeEjSnk6dx3/o6dqfL4mpsG6/lEnOaO4ZFFMocrDaHEACT5fkadx8mTOtQDz7XdmQGJoMtvKkZZxvuTmb9sa6ASDCfbmJAq4vpAOos2yKT90A=="]},{"id":"2d5756e097fe761b53c5b575c3a91b213cd864da66ab3ec96c959fd6febda805/2","salt":"a322a7cb23a930b5db70d585180d7bc369f8da9961b6147d33a0203acef3338b","commitment":"e92cda2d7da0395b528ddd8b9e5c4d47f281ac4dc58caf91e6eacd92af5739d2","boxes":["rgseQbYm+zlbiAtWYUPpNu5oYBUv519XMknAwgm/seh+aMF9sya17bTPcTJQ0MPdrRe097PRXA5j8An84wvWN8SYV1CyJlKQmymOv9iUEDXsqCDVHMX48LZ1VT5WgEQiC8poduxUSFGUpvn69tmF28zrmuMzJq14ZSCIMO2tficVra6A0A1NkyIBgTe9cNdg86urMrsg7pJ4qUMq6KOBkKNqDM7GEyw6nQoo5mtRIFSDOjq3KgZOJgU70osmbCi/SkBjZmvuaVdUw88g/pBRcRgfhCRVARWu/AM=","aqBTs8OQmNzP+A8604zOuVL9xwy4eYe7N5DNGXDnQfK8Ib4jH+R5h8mS1C6RuJ11aR6MLD4Gby1ITulcZVEsKipSUKWq6ew36CvrWthV+ANDUjLlsbLj01XLPxgmK1hQpCOXrqceFB0byaDXHn6tdCOgUld5ZyU+4VYSLCot9nc7Zv7vYX2J9ovUDpDCWIp8ecCvC9lxTuokiJKyS1IRAJBe+pKeFV9PCKXmmK//fciXphtz7SuRZAiXClfNpKVC5KkMrt/yIXSgsMu+YcrYSygw3DiiYT9Cppk=","YTRluNuS/knaJf0ObaHGSjYZe/SHsSYuaaNLk3lwAocbcVhs0C3YyxSAunaldg4KFIDdKHRf8qi724DmDH/eAG3KP5tJOYxke/4XYpXMLQCKd9NtzlBBlBr/MmArl4OCTJN+R1MwquK1/RFi+MVa4xrZbQ54RGqtidRnUdDxsfgs/IxHk7G4V5bw/PT9SQaZdMx7G8kT0UrPkIA2sk7Zha2yvcYfmQQYTrCQbxhxtVcSQVAqsdPYWOHlXBaSl92LD80PcqQFvpYunPr4AIiKWsSAOuYdDav20pw="]},{"id":"2d5756e097fe761b53c5b575c3a91b213cd864da66ab3ec96c959fd6febda805/3","salt":"0ef0110f7c6b6e0f1dd144117c5899f1cb48f1a353d4b9d00dc46c6dc616cbed","commitment":"e70c1a35d7d1577ea76acdea228a892ad38b61995cfa5c26e78e923658a583ad","boxes":["Duh+etm+HkKc2elUsPszzvAUv6bmXdxy2Nx39TkLUsKpHFLT2eIVyh/mH4Q9Sb37dgEKs6Q4HOhSOkHtFgBw6T1SLbF4oPh2MSKiR2BuUqOCvhL42XxeuVSnUUe2fxr95taIhacemAKcOKnaqDaJRWNDvdX7gQNHIwTI3Sm8NGcf39hy4J8JTmgvz0RX1fmYfqaRmoFbX7AXqCYcqzYkqSUvl1fRssQSDD9cPQekZ2jCQUFNwpZqH8yowVoRswzNvbHSskIzv7mIDY9WrJx14MhSc9bNVskCfIKlZwsDC4dcgeOkRVOJZGSElQJAAQVFaQVdARSIqoF5l7iXDM1/NeBscs5iAyHT1CmXYVCN5BV6czIoVbs8PamJklhPsTeaJ6sDPaKIWMUimP+BzLT6RoULrm0Gyhd09RMpZOYQENdf1Wck58uWVqkD+u2z4rEo9GOOb4+8bGErrenVHbOVyH2aavDkKg==","wn54BERPeJCF2iTYhQIBkKxmF4kP1elQivYa1uOpxYTKFEWQOF4DYcm2SaBNvr60744CJRm8mpFId2H7bn6CdIjzIDtLWXIsSKW32HCflfj1xmXCkTr4sUBUqQC9d7fLm9kgXhNXjdbZ1vE/pDcDcv4mKBca8xcmESktWLy5FB/SSQZhqvAhxRQG5nII7piDOa1bgyt0ZMi14yZsXe/lnmznl65W7lhVdg21dly5wsgQz+/oaq1HaGPsXMVJGOnloAVSJy9XvXnzE5YUMDW8CMppsaE2t+4tU2b6RucsPYvXr6NMS+K4d93ea/nvBrk0jPmI7AxeXNEJgKw30/LOR5PcBTC8cap2Q3vc78uNflm6NE4RVDS/BJfWOnwUFCf/DCs7mF3BAXMnu1HUbemzzx3Z1LvpoFpSuV0cpNLmAXf4F60ozIkj3u4f8yE28wUkT8QA+/9ewRVB9C6w5G/hGzctPGJWkQ==","DRbX0zFniGy+XeNoRT+WTCTR5RtqRjjh5pZ51uhmY0XJkZmeUrNTGkG/cdbjOAtblf6JNqpNvCBg79LstDqiqMrwbo0V5+FvT3BshP9/caJpS7ICnuhHnynsOyuTaXWIofjRwjml6DI5TMbUpcCpuqO3ORxCzniBMO3/jU9HZodcDhSrttkFGh6G+Lg1ukbWsLuzIF4g13hTHi5OCKNypZFKap7sUOglJjn1t7VR4V+X9y8Y0p5uwOY2pK/quK9jXts8/cY/8cQZ6tOZLHBS8kwvBDlqk8JjSHaiZx4FW84mkSFkajh3yJAFF2tSbum1d+NfG4PwC/1nyYti093lTiOPzQ5OO+yx7k7+qz2I2PDqNoo20b4vo5lusmXvGTTbRSDd9BgOUkq86iJPAoC93Tc78I3FyvEC6uhjqpFIb6jWsIVT62tP+Yd/df7exKtcOMwxe6uscPeqqhQVaxr8g/5kZaeWew=="]}]},{"id":"03","version":"48b45f4f5b6b57bf39e8ce26c05017d3b2cd64a5c9d77c344cd4ce1efdd1411e","prediction":{"id":"48b45f4f5b6b57bf39e8ce26c05017d3b2cd64a5c9d77c344cd4ce1efdd1411e/prediction","salt":"6d812f56c3bec0626422a1f427597bb96ddca747f758bc406b6cd37bb071e82d","commitment":"13fd009ef94ea1163473b9822896b4d84ad0a3fa61995030faf37cd03d4a8954","boxes":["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"]},"questions":[{"id":"48b45f4f5b6b57bf39e8ce26c05017d3b2cd64a5c9d77c344cd4ce1efdd1411e/0","salt":"dd5ebf6b917136411a7f5344f66a7aa6b891d0af5b82841a1e8b5c6d59c76c70","commitment":"c28ca9445a7bf21e632aeeccfbab92997ccf6c99078bb3cc402a783521532749","boxes":["UnnNIr+FgFhbpie/quCJ8NWAaMWw6mGpTG5tY4DWkk6Ccb4TWeoCHLSQ9QDT0tG3CKsVbEo06DuST/sNqj3dhXYBwa9GjlGsCW/XuaHOv1jk1asXSLdwO3HzMcZxS91O68i4wwvueGU6Dl0Rhl5NsfDqcjsGuZaOaPOU+Yz/TzFJek9reg7jgFNA8OGPsnRgx9Bb2PJA4h67UUOBWvLdxlu2TL2bvy4+XjjMlVHG8d4=","IliXTCm8xRJ/3fLh/3Tvzy0vRMpKWCR+skWmlWKBabW/Q5NLPb0c+QvrQ5uxBGsMqQaaGcWaaIB0BLSiBFMDlNbnbZoWzOzQw1+OZrSG+zIv1uDguqB9IOd2ER851myCo8of3+uytC/kKRHhBBoaqQfRQcC4F+IKdAKKoX1zaTxIf7pkvYgMJbTNuLoy9hZAGJdCLMlvAactlmMgc8BZilB+wq7drgGVe/u07/fdo5o=","q/xsa+2upkpLCVinKBYnUsk//TVC3KCAZdusEDLThjhGgrCWclAp0FDdUv7TAggt1JRvkTqscVjXVFI5mJYCDqa4jUQ2R+8pJxgE7h556LAvejFXgsjfoEIVMeNitKLTkR/qVIMerTzUVNKK/5SkFe5Z1bgcC2gNnoa5rL6UR/HwkBZlecWBbIz3qGzdhCB7WRqA+gR0vym+6qTE61ItL6pigF6UtD8L1BuJhKb0rb0="]},{"id":"48b45f4f5b6b57bf39e8ce26c05017d3b2cd64a5c9d77c344cd4ce1efdd1411e/1","salt":"183152bbd3d5deceabe457b8828e156796c89ea5e154d2d16ae153c9700b4e8d","commitment":"0bc29c2f7d98f2276a7b16c5c180e5401be36fc5db9a501c295a3ee38765ba2f","boxes":["j6VGrrWhAvDsq2BUSiJKqHAXFZWjHZwWcZ2JrO7ZplFi6H4I0ZyvOfblDj+UD3bHpTk7mXZRVvB8TU9dg1kTKivOZvuJ8akrK1P0eVmUnM461FTrEGPDpUwBijGRJwY8gm+I7AZH+S1Qd+EkPphjZJTGzYZRpeaJfgIMmERNvcymoTtO6nC6+oG8UE+IBvbW1unvayw1Eu2acaRaxHaoFQqiXz1IgMp8EjnLAoI=","CS7YceHXnn0aPE9SCbeOUgHk09WuMOTHxnuSMeKoqwzEa5+XFdMFJaGnHbFmNNh/z+VDJnaeJtXXvW5chAKiPMSVWtmr5jyUcGu3PSUlAMZ1GZC/EC2mpXqRDoYgXf0Yix9aNEpOk+HdE8F7B8rhcDp0uojbed4/6TFCMRIr3g+2ucgbQ79As9ElEQtZNDakeZRK5/PlJs3hfUUbXgPAi+gZR5LfNHpVyyMF3w0=","TZPvfNJIeJml6mmZvktLdZ8UHbX0KcsLNGCcJ+GmYo+VBipMUXPU6FwRTzhWW6H74n3+S45vIjMTUjJ51VTnDTbT4meB7wyEbgol2FxwKoHunwW6jbLEquPKqf3Xaqit4H2eMzIwaOhpokmXCRA49TH3mfOI+/mwmLlkE3WtPsAKUc1Jh6lPT3YAkl6/Tdhh9Xx7ACXe0zYcJXvvz1JYMILceGnXkVWQIwVcOac="]},{"id":"48b45f4f5b6b57bf39e8ce26c05017d3b2cd64a5c9d77c344cd4ce1efdd1411e/2","salt":"062b54ac0d9f677199c8a198809887b9657d047cc0f8e891babc44b9fc744e0e","commitment":"5f23703e4a1672fbb5100f739d828ed4c7c6b3956c08dfce5c37a916cbe3b7be","boxes":["zr7LusoEFfmQfm2xRVt1l75YqCbkd/D+bu0oHrm/QxWy1MHiwhRhEFm0wuSOPWeNUaU3rQbvAsQjaElPSHStPV6tF8Ofo0AWDLIKPa4CG4MlZDbKWOrpUyPXC3ubMn2/JBBnwlk9kyKg8QOPRT4KWU5JkFdIAD4u5sSFbF1TQ2glkt7CbBkVvlYqbkuoZdIdH6B2RLpjgQuepnAMuiBsDjKbyf2FRFHwalYm2H3j902R2KZTTRxuhB8qukTbIg==","WNmv1bp81vo47dfBFM6A2oaqX/9rrDiQeQaJzRHeCtmfs4zFTbvpCI4tgRu4vpg4DlrQGnKD+nBXlYGSAAuXlnSAeo4fiST38eL4X57sOQ5giew9qN8kqWk7Z64IcwQNQYhfgFOnUdBQkzxAOuCFSTQsy6sYIV5veoPylfYb/mvo0WS8uuW9HLHPSCekzoR0tCm/oTNvXZfENvabUu+RshDGGNkJoKYonepK/jCp7oMFWFd39Na2RCbQGRfyDw==","pEy64BSTwRpb2rDdUFoEc7Av58Pk8LN4ezQrnSyS5TjEkXm2C7RUQWjg+sQqXyhat+O1WkacdblTvJWLrMN5ZgOSK/1EwuszYbQMjuuSATKI0BHb6PBG0i6qBfFpuyDsPUVDOYgHFHqYYZ4/0APm+u7VgOOjI3PFhTzoYIUtaR5pbO1re2rYh9J0vqknGEVsUDkBJmGsX2jQUqZV2rtQ1kShEP+zuEyZmbMIddu4QidrwZsWNYfs/GEJjTPXOA=="]},{"id":"48b45f4f5b6b57bf39e8ce26c05017d3b2cd64a5c9d77c344cd4ce1efdd1411e/3","salt":"742dcb46ca5095b6ee4774805725a0733e37d4807aec33b4bd7d679b338a004f","commitment":"ca6ed4436c19e81cfa7ad2fe5655cc070d404ccf72e864f56e176083f448b778","boxes":["FcBgYMnu/605u8i0WkAb8cDvfqVOwfUiUsmiCfT0A6vmY2fhh/IEoX/jnrV0Fco5GyotceI1PEttwyQ0VfH2I2eWRQy4xZ+lZ9GCjs6bDAb8J8UopF+2rfrW1Ci++GMqVvYFiOIVbIzPg7zyooBrJ+/ncPG+HseVWgsDajlgx7g3bOc5OgiMNxz14g1u4mx7lrDElaikzO9m5iaKEl7fqACOhP/+nJoH+RQNIX/O6PjPeux9ay56x6/LXcH1L+WJM/GBT+uB0OdcWOdc3UcqsvFckdl3NTez2MQ+YG/7g+3RVXGlIX71Qph8nEgFlNBRfA4xEEdYgMR7y7ZRiUpxijOOzqTi9jBJfuRsr5SLQPKR+tzZTqWlnq8MxMJ3KnwLmEf2eWesVSxD9RGzZLKnNkbS0w6c565vcuxYY3mTAJZoe5fGcL5SO72suJyDOXvX1HwYffLiylm+EmWM/TMoa4bdKZQk8kxh","WoUVmcBzJ7apIWTrV91vOgBFrM80MwxTlLt7RJIHhdqVhzdM+rgue4O/qKf7mq8gJJ50GyNPTb7ca+ygCenmM59JOUUj+SX6coV9KfjAc/N9G/F+EDVgOJ7Eoj8/gpQiJ7Ps8y3TBfirToQTsvr4QU67oNCvQbYv+Lwlj3FbDG5qHL8qwUhs3tOiatyzf+D4AXqW9NNFnmwZ0WCYnb+jBaWyekiDjWjbbSiAnIG80qssMsOOPeNK015t1qPxnR54cYQHYO44+WLpW+ikcxWDNwsagsDTgtJLc3iN07XEUwGHSU41I94zYIlVJodMBv9eO/RWknApCwkl+UnU2NGwMAPERV+1ij/cJNuDPmaCMLFn2I7YSMlMTjVHi2pdJR7Wr8lvKJtvkaQqQ3C0kjvGq7Wz0u7S+qNK8+Cqo0KUl5XyebKpxp9J+5LtLc9XMzFac0Y75qdCQb4M7qk1g6iNDLJu5/yc88CQ","0Slm8RUxNodNx5/p/ISTFGK6p0Hs3kIaPKZSgRq+IK3ETfGqAID6U0gFsAZ6lKD3lhY/SuVjjj576pKU7f2KbhLZrrLHqi4lXLnzTIrTf4/F+iemcD5QmyelN/t8AmbO4bJeru4ueuGk4ZazgtWP7hHquoePgLKl3BP6BpjQOsf4GD5fmlRgQIZ/ZatFXlyEt9IEa8z2/04nfT3S5kGfYrLyIfMuOs98btQ8lNFDk+0UcA8UaRyAa6pqAl58PvqfYVbaFmOpD7BAwIpEblx1E8qudcHJ+3IV5GCog9n6ijksO6tTZqEEOrb2oK7apsSbobYL3XqaC84bPnS2Xi16Wp6fF/Fa/inQDswLRJ2hsHlXMwMhpvbWjadmNDDJs6D8bE+RYA+LSLQRxNocbTioA+mhsVhiXg+yVnBg0e+Fv5TbBjpur25/MRAEVGLTuDdqEFXBOmMoa2fGGj+JARIr0KGl66R9BnzV"]}]},{"id":"04","version":"246ebce515b0cb5105ef0ca32aad8ef6b213ef7f1d2954aaa5a866136b3f8f5b","prediction":{"id":"246ebce515b0cb5105ef0ca32aad8ef6b213ef7f1d2954aaa5a866136b3f8f5b/prediction","salt":"3906ce69ec5cb34be52539ecbd4106158827a6a9a526187de33dd1f8e90b0641","commitment":"1f28c560b66c61167a2208dc935fe34a2e28d03fa4914903949c5bbd7aeab68f","boxes":["NlH7kn1rGykADLRatktWgq0xgpcibN0ExMEYogWKf2Wt5vf79QGc81NWwt1iBGHXjrmrK2HUfRBKzFpa35+5sA2nVmwNJt2Rp2g3KBE9dorx+wkNx/9wTp6sKKd8t82lXGCi7BWIfdGmEczLKslQE6rivOHt340L/CiMYOhMfosvkW9fllNLvzrOom2x7o8ESxUiS3/lCZEmc2Xg5NcrgBf5Wk0Sk+VADSK383nZAtuoQklkPfvNPe1Owb9j9L57e0OIiYt042r6MnHVOK39cGKZ3b9yzmwk8hb6oHtOZZi/RDIcN2jb8J1gMT0OpA9rVhc3b9bHn6ODWKXIJHLIDDN0s1ydLhRMqvlZEK/c3axvZQvIofG1qBG32Z5/iQGkXbsKfJiS1HRNWA5hJzrtDYC4QwRMP5E0M4Q6Fz1Geozd7PzaCKYsGHOFO4T+Wd+hh1QXAOGdUYU2GVJdxRHHhfwjVbW1qBcC/YWE34a+opqSxR+Iq7qovodgGv1alnNuSL0uqjMRVJjmwWEZdVlcm+nfM1TSisjVlaD/EfUr8s4zXjwQfLjvY0LweOTqBLPzXQ7Ol4QyxrirdFmbEMtlfTAOEWyWRRbud1oFH9EqM2rMyh8Vf/WZjt5oeyHO/CmvrzDyRDk95FvBrvpFHdZYDDvYRXBuAIWx5yqYSw8s9quXGfklxA9fXPTB+n9wE+BhIANG0EeOLl3lzJ++OgE4t7KELiOAmoIFNtdrUllNwFc/mU0NsOpBE3rGXVP4JeHcibAN027V68wi4hxp3pyfePj8JKQqndEQMr4TtpcTeGceQKEhaqx7MHD4xbSXtI2pDmrXdzlga8gzXNX+n0UCtD45sZ8beWn4H7sRyhj3Bis4V5j5e/OQ/OorCjhgcLpMe2iwCwGjJIvtz8AK6oQ1KqiS84IhKER6VYGIsj0SdEyqV13EOTfjAWgE4TtBB8fE9ADxOPYtmS/pKLUvrsuWcpCigP0sUhHEzinNT3SkNrjv66QuiNknTCw7AaXYAu57ZM71s3fnOOQaFuDIfKSzxXiUKzkG8TzqfTHK0MPxrP8gpNvb/AwauvvIBG6UOcPy+p4115xcuAx/dXyAbxHYv9uuhXR3H0VGtk4jz4xK87//iHsxkSuJ8J4y8MTATKs37r47uGfms7rsIEXAxurgFnYJZ5GBVBL+PFGHV3SZZ18YnJib9dPzQAxCq5NNtftbHMnvbGeVrEpvisiu1YY+wc/b1sHHzklzAMLxNf5pBZzDKO0PJsYXKujfjWbs8kKkR8MkVZ36l0alOUeNGziwG2E3gL5xnL1eKPefHjZFH0SVrr+IQR7Rn2ugQ55Bmsi+JqniUBboV3P9Xnya3FBe064U8/ocZWOzDVgSFGCyLChvJxTu+xlRybQE5EWIYYEY1/LeyE3UmKx6O7rTCC/SJ+fLEGe1H6Z8GN/+v0FS1ZROZ0IKF+PPY2LFZKTqh4VxAtay8ed4Uc+dZhRs6Zpg7LVs6vL1dolycozoflotEAxXngN6U9TShvYc4epIEaUAcy/MqLnHd6Kz2yCDW31bV3Osx7g0/l5cO6NsNjNu2e2I+haxOClOrquN4zzmkySuejDDjcRJLZweuCDO99dSeUwV5vha5ree2G2bOIRkH52RhXevHSYT0ydWIY+btiVvxCsC1h8Co96wgUWmjqRxaZy23VRZBW4JCc++LojdMlT5Ng9oI+QPo13eW5kWP1dfhrbi8FfBK2eHy/TnKSnw0OlR3AppuzRRCXlg6H420dU3Jd6Cr99y88IqJgVzT/jADAPEUpX+fdxYTrR4CacBADPxYziEywI7TCt2Lka3PW/fwW188+dH7D8FuRvPKCsAnEqW+j4MvKc2v2+8Bx/LMmIF/yh9bsR6aRs32aByKqN3qjNcp1K7j242dw0YO1DStLmENqE4mle9/SY9uycVM1s3nh2DIvumwX45Ahidp9Zj/z4O1FuuqUlElEAsAL3d6iBpthp8GEciB71PYH+TwvI/ewbJoSuvYw3KoE3OWDCJIn9VHXEfEE8lidHWagP1NqlhBWTJNvrtgez37k9QI6GXl4/XIWXfZuIfGEaAK9AHkDBCNW5o6XhEBY0KJmklFUq9lHGiP3jKWqGG/ep4ExCMWP/CNpXGbDCVAdGQMg7owu1E1OarH6DLAkwje3zotR9GSybs6pSO3Lqf0+NJMkoNPIEBOIoZpkRqohyrbsS7lpMo/YoTXazote4sEUUBi1o4ZjUByg/IlbmI/XPbvfgqvXE7p2S0RyJYnWAt13jUKgDs1tzrZnEsaFocM2Xg86tcKWu0LU/UC1BSbwsaJvKFaQhhN+2KbaQoa5/fsQi9H3oon9TdAzWRLgzIJUZCniqw1xpKeR6X9Mvq1Ookha8RPD8HKrLNI0jxLdFPzYL1AK5LZFJxaEBypBy3mFGR+HxEPVMWrxGXJrRTJgv5yYCUtuSDdRtYYlYI8lJnFPTFomzXL/hOqZRbJvMNOFpZVMfFdu1nIn4K/uVki9FyZXGfITg7kHFUygQDz9AjtdBh4rDrCu92nExgKCWPo3Yn3LA5YYGo092jF0a4oLgZ6tLo40v8FQ3VeMVSslwE4cBD1Suy6ITe/FDMROvSkyCrMzKNisn8caCTWZJSZ04fbFYWwMxr5nsUCy9pyIiDxNGhqSiWMQ/ZeRLTId6hP4TjEoq+1u1nPWfS6GR38Vzdl19pfxd6KFG80cp3Qw59hTWWwkpppOo6RfE7daUspIYCDpHDrQrxpXET+q9f9Pu/HgelB2L+ZjseLeqEEGy3bjcrmjblcKsQ1/UpH37Lw2cFzNoSictrWdzSnd+ngywJPmFcJO/CAlUOqezfINdzrs4nFbBlHIH8hRgKHuy7fxAEgAiGW0KsncHsJrxIMiesOrCTo/OQwaPGPWENR4FB/3S0x6A4wZjGteuC/8e+M4wBL6GFIrWHN6FJUyGsgfygwkQe/ZNvfP2zHmh8ngReUAVjETfXpgc51s8MAQuu4DSQ7DaTVPiiT3NzvMFyAUsqyJ3/dwuj3OPfBQpS+bXIPmvKpq9QmXZgi1AtH/X0IV3hBqMzB+OqK6pltrmdAwJoWS+si4s2zRm+8KV7g6inuWovh5ERqbpdHCHckFc0Zr3xlGvzU/gZxrY7avFjA7DM9ciqgsdr5UTuUWPBje+zlJbUqvXrUm4lZap76BL7uD132Ayec1drqWTmN0E5tUxmUlktWF9v0NUVLiBHdLJ7M9lGPXrqGPZ5H3HyvU3FiYyiFNZPr4YF8kuM0Nxq0lgvw2c1bDo7Hq9MpqHvVF43/h2PoM8kXpyomU0yIse+D6x8Z7cCFtwHCi+wI9rKa1+DIHUJp52BIevf1hBbSwQbQdk5AY4Uf/1Zhvl+fkOybA9sLcjhhrX8CjzccDaQlQSYcGFshAiGxLHp4FhRGat5zBvNiNLZyJsn5ddtU8SgdSuh4itEovcnXVz5nsJ+mm0GYRYpAFaExMLSPi1h8QoF9ijlm00K5bWWWPaCjPzPsMa52vty1tJD4xtAIu4acS+wOBpAGZ/sNzB76pEa1aJ1lE0c+XA0M9CeAmAgtUSJBp+Bw609iWRwmNW//0q2Ld6bUhrB3hy1WVX03VyIlUshHeLyP2NFkES60vMwGTPEzBFKxUdE4YkTyo6N4j8B8XiMzUPmbXKZMuyp18OYJ6mdNjpFbFYLmyXYdtCQCpcJTWje5NUh98d+5bMmvvfXOA7ZZ6DQ6W0YVqiPjjy/mnLgm08mprcyikc99rAeSwZvnWNU3z8rhLuQSHFk9ms9lobcsz2h6cC6TFHmcd7hw8YDKNoVbIYhy+dMyorxvRYiKy/qCYIk+dPZnWRaaV0nWrlZCEIvysn7d0hWGj7JkdAm271CyRnVTviMY4rwE4bP4U5dT4U9zea1S3wdRBiYc4a7fPjSTCQV05qOIyDKKlKkhB0ifNgnNs0VpeeUY3SmiVjFNXeQ22VmxwrlNqZ9pvzv49/zHwIgpc/RDonepWulgcyDZ6lTVYa/8gDVOpVrXCTYFmDLP3dNgBEX0agPlXNOn02M1QjbcxtJSr6IiTiFejhjvoum5R0lc9MLQAoJyZ0zrvAsMYX/44SPFv4h0loFPpZL47wrgMvsWDBmwvUlu203/7Pcn/kG7I47KLd0/B46xSQNfKolz4lbbntACeLqX1CspjQOJadrNZ9WfapLBAKopJdGOGdIdNuRZ/IRiB/j130AY1su040q4VDtH8CTLEF86h6oMkNbgFiVox3KlHdVnW3g5yyLMQqlkfrMocxjSJQv9f1RuvSdn/omJWOKDur5YoOxKThf3hNIVq2rInNTRiDzF+nPkN6wpYiEVtFfnUqdqFMH86HyRQa5/KzGBFLGyoSBkwKdrLtlX10=","qXHA/lOROWuXtsK3AaqAyWQl1oPaz4wTrvIdZ6Ufn4Hai8GCauWBzzoXZJWa7cutBxI5w093bewTffRz72BstSRWLIYl/9u+RqhVfvQHiVrEnZxb0fkLjHqfkuEA5Gy3jQhqTSI4dd73dPgoPNAQpTHhQAZX3tJa7/TJSnVSEhSAvzLvKqztn8RZdOOQSkT8VdIwR9nWRt5+fcbWjRiUsVCa9cPIVHegMnvj0Zmk1+MaN6e7MVl3l2BZotfMJSxVfiF6+bmkcHThGiwF/bSIxh9pHVmldYndvtcvm6+yCCyykENx/pnarpPw+0pJYFaDPuGkPhu+qLKifx6kqM/4lhxaOAqQpvz1EUJvN82oEvW4rlugXlYCXW1Ol8q480wYyNWixMuh+7UZbu+jCqvK0LxIZpKmlwRKPXnnBuodMAiIYIhGUn9GhvjJ0cuWV8urq9XhgZWUCJ0N3suUzFV+HTQZjeNCW6x7OgMgSxQ2n40WJ+UPqQfWFvwI4AxayRoxJhwzWRmT2h0WPcS4b7wJU5ycEL/ibWkr6d3ScKh2HPPzsNCqmy4Uq1mmDf+CYh5AwjW1tPI3x4UTfNnfRlvCK3Qj1Petb5W7hBjZ9yfFiRl+u8BkmfLqgEsntATNeceRAcWG+/rD9NGnysj9lbvUrNakP1EDbS05H05136XZLYgCzs5ZkGW5aZY371DB34zQCDV2bHCNMdI3zOgCC8X1w6WLOKuoGWJ1XbOjqstPynpUFzggz1hOK47lZh5oE/2B7egQHhQ3kY9D3iWMTkxdRmuORcPAw8UGCJk09b2Jl25PXnHs7euBoKriBa/4EBTsquVTKLlTzMWOCmZad7GJOCHIZDqMI2esYFwdslnVtxqDWEdrnRTvDNtxkzboYfHgpc13p4UfPZsab3gRScnt7HtJRUvGzfD8JDcI7B/Yyz2ebzIg8ta4mTVjD1R69tHVB8T2DoANepIAiVLK6HNcSSl1Gmv1kBc4E4kd12sU+fe4wrBdJVztcNZN7msERPMsUxmugfQL/eL+9tWCGIqI5bY+U9UDkL5gOh9Yldhb/hSghTnrgf9vAxrXHspiSN6CMYmjRPfh2zCn3bjRDjsclSzYmohQPQetcHW8RDOFA44/6FDeJ1H7kUW8tkQC0PjUnpcyX10BJ1E08gDYGa+Qpa/okrrJpzaaSzyeEFNjkInkRYJk+jEYnL15FOvxDSSJCk/p6d0x66U8V1rlPKrKhEJ0Z7ybKAArAzBg35DRVjz0X5ZmEiO+9AU9JXReR8tn8fEu1mjvnNT7pvPCSJ4IMh4d20LhuGmrowc6fQmfZPrD6ftoju67RiAA4JhYed1WPtkZ/tZsZxd1e4lYyZyRb8ilamZnK+1Iqb9m1XcLCFdTmYOemLH7/TjdSgtDCytmfX6egon+PgT+OUqBeV9ZId/nX7d+o7bHzfwtjlsR0iindUVCW6ckvdhMNvihVblJVl1l20ixNBDGsnWSqSdf2ejE5QCyFeYXQ9dh8o3mcWsCBrloH4KRAWDqZfeKlQ2BCVXWDXE3MBV3tRCTysnCRdhiw9JG/e8WzFP4CvapIKnHPAB3cfT0mDk9KMN5v2CMzkDsOv68w7B/5Ei/rH9GX3JlvcUtZMqVIJHcdvLPjFcC01UcQx3tgNskvpX/ldnYPT60meT0Y7zT5Ee7E0WNfxS/cdY+JPfwtfECM1GVnsiKqnIU4tjdh45eS6/E7eih7UXM/qsz/edOZK2dFT+PCU8ut4LQQah+wCY/W24xr8xn9fWVXUMTZJ8Bvh6Dc/XJ64bKMT/Q5tVVlu/MIYS4rxWg++J4jHcbF8N2rHP1dDbClifr5wCxNdjOSfsLjBJuPB1QY8hpwM6ERBBOTbZ63NzAnzTWzQIY5Wv8tZad48nocUGYx2TAOCrt7QjD2XQwRLrwg/XHAnWn3eLwkVGhJT6DAXw5qlhCxn0OYo/i+Xtg0dTbcOzNcP/1t72wtlO0A9DFjNtc16sfG/HOUeauIJRalhbVJGT0ek/MFMhU7p72XwKA9f44ZDfD2FqIuqhtATSmpWRfM1nZVZqTrYv6LbOz6z9rqzUA71zxgfG2p3uDwsmiEBeRBCuJKUHjmhb/UhZ+9GzTWQzVJ+r5vHCARlUnJbUo5De/JUZH9qhiW0fEoLlRCPMsxrdphRsk5VEJgA0p74pgpn0NZ/7vub500RuD9YS8cjT0C6S1Re42ZRO/F5+1EUsnKWX40GqmxNgPcn1oM+s5e6x32V7Psf9S6JgWQfxOeXsOjxuWmPxZJ9+d6BQxHC+EXBFDzKseR5RdJZxdIp8qHYezGlJIHd8g0fDQWja89uqiTx9ZDWvLoIEDT/M4UiJQbGzokoGY0gh2PMIWiYyrUtkOQv+UOtVnvMH98YqZTXngM6ucT3HDveoAQhv7WRtFXspr+pEOShVUolAxqgVY8fy+u8y2vowcphH4NtwCFuRFPypiWCJjKxUZZYfbGmgvEJWq9fdLm5Ixsc7xZgUiK28sOZly2kn9cPk/ENFW8Qgl5eHrzZq8MM3foxgLKbtt28xvNTthsKm+Cm2vvEmJGyqeCz7GnDSe5lPDkWVtgp0GDBW8wsUKdG1JqOLsI9v/YYbjknt1gonAvECHSYRqzQYReTsbYECmi2syJzpxF1KwZqpwWe8wrHOcPCOhgR5Z6MOtdJ0IyMUEKvryjEYJiauGOEoIe18u3CdQaSCschrrv8FNEP0+wKxDsVEClm2hF293KEzsWwc6elEXJVK1+gERhKey2swZHJj/0FYITm2o5Os8kCLSyj8OklJEJEJb/JIURYvFQ/c4tPxGi5lNE2/lw5n6RduwDFA6Jgq6nlMtlTWtnO7s02EPv/cv5wBe8SEN44D5sxRgAKT0Gg7xc1XMHcU/TWmGE6osaMSKLFryHFvnullA1MxxvDtJQVQEa9MFFvNX2pynyraSKvXMcuL1NjgEVGFfn6afpOQa/DYXnkBuKT8Ov7hddGonaM581zm/T9iG+6oFie8Kjnczb0W2UINPIleaVuXdFb4U1DOe2bNzh4ZBq721UuiN8EG1e10/aAjHoIbG22UVoHJNEDuFyXDYB1C7LsrEbkI/no/TqPrbXbXdfcduds++ALOzf9l6NNdA1OH7rpqtecH4klTbSemYY0WuKDmiftd+8Y4pFWGolPFzrQz5hUotgYUnur+frANkb1ldoh1InKqvjnfimN0rghpIY213guxc31IVa4qOeRVkaXDvW2wFwxUTXRAGNMbCr1kmHmLYfT9wZwNk18XClYSJ3QXSd9j+u8i4qytO5PHWG6CNSO4dYtijhjmPi4q2qRBBT4Ck3zfwf+MlE8LDM+cEWsixTB0AdbP7hZVZO1wPOYvwuzfmtI/niv7V3KrP5L7cWWldIFg9PkDd5sYvxkSWw+ctReV6htB7rPGWR3xJZ5c2oOXsShjV8hqwHRULkMtvFfAiBkJQrCHO2zbuzaEqmcbDda9uGrBBzGwbV6xaMOZsF+mNwwyjwtQNMiB3csn5E486c0ZWkRUIuyVCLG6gOCOo4E2VyNOT1dHJ2SxXx7LZvCHzpF0hWUMCoygqn1DTgRGb66SgjcYIlSn8wMseAgjbvytPJOM6ghfiE65EN8Xjz8clvjDmjPN/M0rMJiBTH73dt5LgCGAwnT2z0hTMdfs8r79EH9GEl2JdquTMPAPchTyDq9FzaJ5QxP07TK70+e0xozo7YA1pQuPQ66ExbfHsyVd/4K/Q54tJCe2D712zsL3vf462N/egHDXRXewGQpBSjXeSpwQns9cYUIU/yFbE27MAV/MQorSFl+duKxWSLMBqZ+fNPGVkBLovrQYSGrCznOwJLs0SvRdYFx6wSSEDhafPRIcItl7MZbfhEEbrqQgp3eY8kGM7DNzN1USxYc56aknJ4+kaVoyCj8ylBNqoOyEMPRmfstJ1Ykr+abbePpobyEOOFI/SYax+Mh+2dOTCFvBHNZ9bKLj+nZ+QUSKJI6eqylx1HnPnDI27B0AoNHDckDm2nGNB439DMCHf0lD1V0xJ+o+CkTfRcYebLYv9Hp8AYcMcKmwRpW81aPAF4GkLBd37DRdobDrG0AqkQ+rgS24UWCW96nI3FSI0D9O3XPDC1ZlKPfkPkd2uizUFh8pphJKArRQ7/TBLd9WuERL7n7TT+7W5ofZjR9kZTaxY6Szu7hqulyNtCU5u+bkWtNH6cLEoUo2Rhjs+orHWzKDwx5AN8P2m7t2IHbWJtO90lyWSRsxLNwgpTanV8rakJjGMlxEtcIALkusRzB7AfclWo8yx+rQSw45ojC+gS0uzcsyEqRyRUbpF1IZqqfe8BDs5nEPg3NnsEhquvGQY+/s7q1jfAKVp0QyHwId50hrmzlooLeSTfRi//WI=","Zf66cJM8FIjQpS2Ms1x6I7Z4xbjigTN+/+d8Z1CVjDYOrPr3t0ZMAlPHq9jWd/oeCyDLr5bGaButZA3uB6n/j28CSkDubJkAAWdMW8Rx5v1Kg/aLNq/+ifTl0BtwqDlfHpxQPzFR91morMT00ty27GIpWJGnPDTgvRJ+K1BFdRYNZFpVxLhbAzvO8oP/Q4KFGTCbl+jFDbFNAR3w4oFTdBl1OEY/LRHDgjvhgpbpwj9yt1QK8mtKULo/SXbKBPy5BxhuKzWETqXoA8kXxyNyd+uzbxlktXS/iSC9LjYgxyR0NStB9+odlqlgpXc1hirVDdfjZ9XUu/kfmmZnaqghntpX820B8l9Zffiy0s3iB2Hh/yhUe6d5D/f66UJJMDReZy8zK+EjZ8Vvx6DPEvtQvHeEiKgDD5Ds3m1Own6aqzvOYKrzSFykzC+y9FzIXG3i6WRaax5zwArSubkuFbK++3tHz4JZa7uWxtLvcgEALkKbnXWroVW7NesZjT5fZ1M+MCcoZxsuzOrZJlRNUsFhYA0MV1vtDMumr3gieWT5f+PsjBlQmEnuIkHm4gY88Ux22tylibf4mqdo5Kx+juCuEGRIa4CnkpNFOkCrA/u6Dx/opCQ5vx7qMtJsaBscFDybm1XmuukpS/CLabPug75gJorrKFYqbId//zYf723QA45IYIiye935vb0cyARaqe+1CSjaSN1azRJpshSJXCkHQmeALHYci10bDmfRAsCK0qbwUFlIenTEm1dfNInPUag+bnWWUA9k1+ATsjG5gd6s/k+OKhEeFHrdj9xjCqBoR1Z6USR2cnBllUVxUg5NJ3VXcfR59NaDG9aoiHp+MYkP1b4PqWzhzbb1VwNlanKoGItGtbRWlkOnuJT6BR+/QGx6yC+jmsMrIMOJuqJBNMuaXaJfFYqvBZMGFtL1N6Qhqhe+vbLFuDbOJw62436wts3Je+x6AVPA93ARJfEVpxZrx53bbSDihahxZsIT9T1wH3b9C7FDmSM1iUkuU3j75QMj86o4Fuq3xn6RKaYCWocJS8LqbM7XyCrzzVjKAj70rVlXvtxOpEVosCBQOyz3vFTvSy6SBYjvweSB08V6YaoJr4vLEso3qbO3IKS5iIjVkAV28YI5YZ6ce0Pt66rTrR7DzcospaMF8S2hVVHwJfaivFVwFNj7aZu9mQ2Do76dXPRdx++aLvmNkiYFovyqmal07m/M0SafDI3cHh7eJ454RmFeY5neFFD/HwqczgIaRhN+B/Hcb0iSKwhB2YO7ivXMdCTPUfbKkrWzjx6UF6wxn1/KHvjiSKY5QV1P//rZViINqOuf0Jya+cGrs3AWNqR/db58ylDcBEU31T58IddOX/bLxdO9Oh90kUvA0CTJIUVpDLTgdvhzYH/OTcIt07DItqsd0LZ58NCjWUUSnZMJF4Xym+4iFtSD4FUKNjcOpg9GtwNDKZWxP8YrD2InKH86jRZ5hhBt0gyqObXgma3a5v0PvGfgyR8gLO6A38gdROrTyJrayXONl5KvqtU5rh/nsulFzR2FNaF6FtqLI5qxXLIQnPAgjiWvnUBM2VJrE9WFr/TotAeeOAXn6ZxA7u9ok4l6VGGRrfG9NeqeXXn9eTs0XDRsa5XymbwkxPgwVWt/bvU9BE4sqcEEkV8gXkuLid7GZR/RQRkI5U48uwawE1WC1A/ie4VGTPCFHDXzD6bfFNBwsCaMS11hDuDwF6Vbi/7pSqeIHq9Cq0MZEkmpiDFD0xMJwoiTiyfiioz1ckE9Yr7jxVODLqDGgP7NgN4wXiPJChdxZFBKPaMz8/XczAgELb6pKJ0CBjJUg7SCG8+820WVZPOTxzcqDRoL/yTOxRXR4YIhE3BhxjNprE5/Piv0U/nwbCXNmPM40i6Wls1WjXWMiLOz8gw+jUMF3GyR04lqe2FLC+ZThi6vx7thQS57m1R+4IyLFeXIneAH1ntJmR3wDvNqM0DGNj1eXgy8/89agvkVRbR6nYuFrq3ejIbDXdWeHdZX8YIVb2vEnNboFJlmu2Os357xyfaRm2AEkTDoWgaF1u6JJLNfCikii/UQoCsWYPlgy9eM9MByV21ggAtW9C3vcu16orS2NeyaHlVQ4YtImRcenmMiWft32viMgezIGxDHTNrGa95qenbNsHsnHErQqeaKogIV+qxEj8iH8zHpnxSeVYKk2LkoLWPTeQfSC57SR9HD2J00kMSmq5DGbQopF/tad5Rpy3F5g/7UqEO9rI8bp94G+/YyAIEdRlhWi2GlAxTdPaEmtY3H8WyVEPhFsEoMNHjaOgAw2XKmWNxCoCK2VcZRTV8tEE0pYxpyk4eI9fZzC26b79AkGLswiMup6iFZboM7cTKzc26PZPtVNemTKMj6sfV01lU8FE6ktjlRxUWaBYZ/31c54do4pYGE+2BZY8joyErK203eZcIQ7+U/dAJfYDDJiWXCP+Djt3jNkYBVqzuT9DvJtL+sbS2o9remP7yQ1luyGmvrfKkJElcWyW6oYSBqHrtzglGi/KMwMsM5KwnHMtD6fw0RU1Mrp278IFvQXRki3dQ72c6HEBgadwf2AyUbfuENTEXj+aUeyy8obvGCPHstfPS6OLUylHXU1J8m7sYpTWxCPK66pJKu/RX8IMWJqMLVWiSZvja5mBDRs76t0pupLwu1z4iOyySLC32j5/r8EhMFsjvIoJg8QO2mOadE8HcmF/3sMt6saMh7I41JZyumGMU5DqyGKPDBPhBJRlGPEqXTfhrX3vnTWbgc1kvFQIle4j1VC7PDqXaUV4pgJEoYUD8e+ccO9bUgBGXl1/XEUPi7YVFLb6GnM1DA+CKShNxVqf1Zy9F5vp0mcfugvU2Fs9RtIC0WIfh/cJFcn8bdN0/7TIScRkiyKgvaHUYrQOKBTH7X32JbUSc6mmtGWr8z+6s0Rbp0vLJScvx/FicMe/QResaZFZ6wYA8B81yllMsqOpUNUJIcFpUqQvzGYoelyRBpz+1MrszuMsa8TyvHhuBsrLijRdXvKjSPyjSUgmUJYUB0mICfc1HguVvfRrSbnZljiZ+DagX+jlpRjccaV48dyrc8+UkqYukP7CfR/B9N6RcfLiqidbXp6iySt6J5OIGgKEqrgF+v9xvtjEXS+jxG6Muj7GdQ9gbjVFaVPDaqFQr4ltWxhytrQEoTqrrvbXL0kNQQg4bKjMdfRvhQlIra6jkI/4H8rzZLi8WX0G6ibUnGa69av1eDjW352OoHAtcesbQ93FchuMFFqkaJipG5k4TI6KtoBGc/NHnhbeN8tKgtAmD63RQb/PINbUV9R7Y431Hv9NC0gpUyFlIF57y0isYjh0vwqF+cB48WYKSCOax7q8dAqJc84yi8p4TmYbDW9IKKMYHzAI23baZBedv8uiw+Oz47E/gogpN57TU/QkKvrxtpybPUXyztBNXTSU0YERVsJiCJkX7RCOd9S+fJZusIDOw647Pb6ixIhrd6AgwXa+XN88f8eFdaXZHsoxqNO5cUT88M2XGPvvDZvyXFIS/3xBvKVmOWKouD/3oCgUWKrgtLvXJBuhFK2y6w+jEkwT/acJ3c6V3Z/wA3TkJZln5vHcRUWAwDWa0CSGE//eQ052kWEzjClBOkGgVur1yuAR77U+KJYdgHNLPMZLM2EGJm27mC9Fs1q9fXmMQc9lMFrM153yj3Zl9uMHGgg9SkXjvECkIS7zPTlHggqTjUJrj3KZsawsrS6ymD9m70lTTLg79TFyvaTfYk9Ic5wIM2jRv6nJ6nLN2gsELW6tFWGjZlzrBo5oGPXw0VU4QIJ9ep5CW80LFhqWbn37/rNF2i6owMfbveGOgHKJSgWIFBDfaJZjcJAeL49VitJ1c7IpwQNWy8l2c4H+vQrHC+P23ANvQOevnr3Ed0jLcoDdFYcHHKBXhFf/RImTgv0R7ssTNBC+NHfr6A9qRjImjSAonukAqSdVpWf3alYvXQ16tSNtnZX/jSG5bqNu+zygZC/ShnJZcewz0WAC+b8P646JTwJlw0hUzaFpb/9HX5H1g20Lc7Iqv96wMPNYVibud2inNNYLKqgH3vnriHPmjd9kWXexoxXfLzzo3cOyy0xyig4rm50XUkez/XO++84YKsHPbSKlEmxFPOwJKrSQBk6dSMnXXXtlMc+X3FaMOW1H/J5sTlu1fpUesw9QQUXhpd/ZmCs59B3YNj7YShTxv6dnybbT7jSVKa+td8UXie8BVViZ/arGe3r3VY19PIVV7xKWXEg1Owacki72oCXW1I/ZnipzaFkpT1r6uN9Szn4hC5go+xIUPnEGwDz9VEyCDykNObpmu4HeHVuc4HLmjJ/21x3vd4kMkdawPm4B23Pefa47YrWFLgAGwGd9sZk44qAg32M8nQenCdX0g="]},"questions":[{"id":"246ebce515b0cb5105ef0ca32aad8ef6b213ef7f1d2954aaa5a866136b3f8f5b/0","salt":"304a62f7412f871cdc69667e42e80518aff3bc7b1a598bdbf82996280b5ee3bf","commitment":"a134fab405acd64f01361a3120d85db8e49be526a681e73cd6984e6d20c8b610","boxes":["wTM9gbDqbxc4wKrcyqFNxklvT7wjG7NkzTpNA5VK6GzXIwU3QNSxOKCgoGBrQwnSaX+gar+8bstYZ8wlz6d6qck2cGYnAAwRki+qnXspiwTvme6JIulIdzKPnksPR5oXSD8HTA68GX0vakZyeY8krIo/FIJn7D6nD4xc/J/rYEVl93Ae0tJWOZ8pxmW58epkKg0AFmEZhsDe7glGT/xQ8+InIspKi+ZQpIrkEBsLXqI7/UmEo67etfy8lbBybBz2K9E0N32Si6vJMwIlHecmntvZtUxXZGCcrhfCaD4vUBRheIw=","+xEhErkswD98+S/uKmV7/3b9Bq8pGgF7I4vfrzUaFgPOuMKZFNuX6lRtG41yOZ2nDjWmHUw3nHiSS7liwwAPX+LvOHFVI7PMqwHx0wskCNDyTCzWtIrwqppKeO/Qq128fXmlhzC2yeKsBkdhW0reqIdhZlZezVWaizDNu/JjnuEAG8HaSMPEj7E6J7E7MnU8xWpeW5iNswnuEcNeRYA/5f6birOKeTxxpiQHjFuwur4BKBqq7o053xpyM1zZ2rrT3A7QWZHANIax2TZxN8mN5I86yRYkqpwsspaglrGXwlrEuWY=","G5VREhBQIJl11b27nYivbCO6rRye7NFmfppg88H/W3Rl5Z8hlxHxac6C6tAWAS6wqaTGpxAJrhxodWCCQAkbLnJII3wCg+pXTAY/nExJ70uCUKV8Xe2Lbb26js2vT+I7g+zlgqaRoZWaJa/o0sVF9bjX+v0sapepc/bMMT6afD7yNi0DP5n7k7tgcng7FkCSaxx5gleVPFkZ/vMoeewItWnNkfSvFb/GpNQ6qbt8fGMMqY8PeGJQSAJBqYFurM81epkjKa9/UjvMmd558WYrjYTmhclfV/WBdxEVc1Nl+bIR9PM="]},{"id":"246ebce515b0cb5105ef0ca32aad8ef6b213ef7f1d2954aaa5a866136b3f8f5b/1","salt":"bc2a812b560a8e1e0d2230ba8dcd7517a67e5b7cf29941c1c4928b8e689016dc","commitment":"94adb3a5c6bc3e4e67c864c374942b417e3cde9bbb9a965d8d021a866b8e2ae7","boxes":["Dxnss2NWBLJS8TqamUcCPoctSH4IjYJGx0xIJyXa5jO751rpM79AOfQURWvSNYSeuS4BBHIKZr2qwMxfuRr9UxmD7NM75uGNwxtkEr77g+cg2e24JUxhmlUDHUDIdbK0sqUY3ocrfH7AbtcYAtuf3tZQmGUgAdsR8AqgP2cHyc0X7MCASF4zZRg9YTBMVEf8iTkle6ju2M8xWSAVfEC62FedzNqqyjtT1GWjMVKqx/0=","baUANqsd9Zae+0ZCCzEr2VU66c1QwdZRg99IS+c9g46wso+lQ9JsEOBFUXodXJnfIR+RLDCMX+J0L2Q7JccyHdzIQ+EStCf3VXIVbbImb4za2I3dBBnXWYsGN7UTZmOcaWCYK/vZUGSKuahazBNeJvkWJ+ZTo6PYJEtAMT9M9LYCjKGDXcFSO2Ufgma+vJQbmNTdlvzegK474vpZ3ihYahr/V+q7hUcKRbsgM5Y8oyk=","cUHog8K9rHYQZnF9KJo4c2Z504IFjJW9y6v1a2WvKtpAvLw7QMjnj3tFSd0BP+Dc+C5RbGAu5gn1a2xe07doIohDagb2DAhpvdvWCVaZAJClZ9wgRB3gOBKL1kqt7Mc7DSffiX2iwq+OqOaTdrZ2gMBlQu7JSTr1a5FHo161NOMXtvQcgItNus536JNlPBMTAxo/AFDtvcMfKoH0NfCYYAPZPhLxrAve2PJH7uTun4U="]},{"id":"246ebce515b0cb5105ef0ca32aad8ef6b213ef7f1d2954aaa5a866136b3f8f5b/2","salt":"611b4ca5f7e10df5d9cd46fdda9d7d24e6c465df89e7f0d8c5fc1a5bf4f8a96f","commitment":"2f4a088d1bddaec2a48a7bac3a2ea6912ff9bc3a4ff5625a121cd309722c5f23","boxes":["1LCX6JwUUbnryqB5mymXmIzzxFPHs2c8SlKE+oFH6SbPPGl1cckcB6bqkmvaAKVIx8gbcTIzw65lGmgIfk8Hcpm1y3P589Li48gROlSo8HZZY9f4vv0HAtv1kFjqbEvqcooWg+XqKShOR6b13HwYKFCpvcaaxwEo7bdjLG+QNY/15Hvwe2cTIx1/KtdJ/kiKufU3eqJmKUHCT9oIomgN/1LodNrD7sib3jrbcntHwfn3kuOw9x595WdxjFU9ZSBwXpb7rGmfKm7jig==","xZ6wor73j5PX49gJWNp/7znCTYZMbN73sv2tzUhGInDgVYSIq0w5JlgGOx6PFJHYBJmepIjWy96NpIKCI7kQZdnIZmk8x03Vq07JDZ8CoXPeoWdjvHV+1alykE7NUixcH/op3NpoA9Ufq/OPkMCW8GTbvgrermpP1MrMEdq0NLnKZPxRtcwQxxCeWQsFT0BqCfOldWhRw+qZ+M3GIFCUm+Q3uPphCX3yUV0FDmAxxbDtX4VpTUmg3Yf/cruQeWRQlxgafwLz3cm4uA==","ea9P6bo+QOTfhdNMxQ7h1QwucH6ifwqbm0wzJDP8oNLZq+3xEKXnup6WnvqJXJcjQmWj1Q6+1K3Nj53w+Lz8dZW6U/CQon9rYo6PVgIEH6OYIpWvPUIjVqmP5rved3UPNf66bIrjuW6/06KamUMHCrXwq9YNjq3VAVIjEn7JxV+TO4fLRO+ExKj9RoJNg2637nc44byUgJELtSYNZ4043yow5/o3MtUsNRzZP2njPdcdA5fst4bdMIU4ApdZOijsF4ldibNLR8qqQQ=="]},{"id":"246ebce515b0cb5105ef0ca32aad8ef6b213ef7f1d2954aaa5a866136b3f8f5b/3","salt":"61aeb2206edb4069019b7ae0350d8f4db3c380be54752544729b228c6fab6458","commitment":"f7c378bc5ce2ade309d877641445503e770e871af2edc7c7c7a064d1eaee31eb","boxes":["2fHR+PRxheYzwdwapyxZwqgu71KR4Gu1wK74wWz39Bgj5MyDffoX0YLS5qqSA+qw0AQjAr41paF240ID/7b7wboO6vdZwCBKBBmofg57z9Rvzv5c0b8VM+4Piw10sdqfy8YRlXe6rgV+YwjL30B7Gfhys9LhRFHDwBVKe31Sc28zPjDr5oDWzkV9b6VpLWiLav4b21vhdNeLDcU2wOnJGbeSmcPDyF72d5iWvCdUCLarbC10v4bLWHZN0twPHXbqcGP3NMm0Y3IZa1/c5RTBhp1s6XOXYwZ5Ahlx2zMVq2YaMllC9GEgk+zRRGEMKeMHch1qTPk8wpEV3TVz6E28OZeSKq+DPwAsMOu2mrfx3T6AzTzVNY7c1zArLtU7Hn1kaI+9HiSLOnSm6aqBRaLMObwQ0H+4WrKQSsueTb6AQaeyKuxVogBEzmkHe/a7x5fOr3ip995fMOL3OBTjwNEgEeHTPiDe51lvuYPZjkRRorCJEsQtPiY2h5pqOygGAenbxjUiwzRT8/7um4n+RQpu2EBCKV0Mjwr1QxeDDcMpWg==","0av3pQa18gN6DkmdHdtT2toK72LkOlV9pwmMs2VuI/XUj3kPkJ8vyW6IEWDjfbKF0Nl2jGdh5LGPPqc6fPwZbqUTGrSpWhC2GA6vm4u3KyC0UjGHfj2BwM82O83ajayB5X3Vq//TjUVr2rgxjhcYRMGWo/M/IqbQxzlXsQg4j3Pm3ac2HnGwBId+IWKQNGob1YiWv6FEHS/TfHx0WQ4QvkFwD7J0+/B3K95ciHzcu+HSyoS25zNYsSdRUflNvLSiam5EHEvg0I2tD0TEwL6WIk99dVcNHK9Akenb1P6LNsuKtmruqasCiGcqiXj6LxYckkpaRLFDazlpqS1msr7afaJ/iayNEXc8i1OFHeoPB+0Jgwtmx4uPjM1L4Hb+sutHHmzCIvDVo06sAbB6DN01iuMKzwGJCbDA4n6+S0RiHQLZ1VRFIGMffqQBzEGCTAXbc0ICCpMPYjs6+nayV50LxYuW3xYsNhzGrl2kKK/oobF9tOQa1A/4t1o3rfR0niKDwJ4mPyHlfbz2jm3nNHyCQk0cInG+w3gI/XJYZh1/SA==","pMg6g2sT1V85QftnLS6ePlA0qxICQt7W8L9DXteBd/gDdhT/IKubYzSyjQt7QYU3J/QL7/WbXPT9M5L26MUBVI/OkhLUX8GuyM6WKYqXllXhE3vjEYDSNkM8ficIhyQihVwWglXcOsgzFv7PSaScTcSO09V8BSPIC2nzrQuWCD5yzocFsx4H5qyZ4uaHC2osewazWoB20tU5glDNL2NfB4eQhmGuaqyxYlUulyC7CmYvxLLMfCK5jKC3v2RdgjLllLvKYX4W2RYwMeIHSOMeufCEkoGla1jPB3JnCTrL3MiaqTI2B1eKZbjgcSRSO0YMKe9hCX3VVHs7tcHKROVgqYxwFu6beP6NaPNdiBFVvJvQAoygOaM8UN+75vN51UGeuEssWY+Iru7ED8JZMO/kvGbncLxj4fe/NA7TY//J2BENqMHdVpwzDB4p5xLqHSnEN3uy3JQD5roZTrc5wDDdQmRqIM/winAQ4P5VrOTJ9ReX+TvqmMUtqzOBccD2pQRGrGGV3E5FA0vt4WH+lcDYNs767jCnYYgzwVqjehy1hQ=="]}]}]};
const edition = {"locale":"zh-Hans","dir":"ltr","ui":{"language":"语言","draft":"译文待审校","book":"课程导航","overview":"课程概览","contents":"目录","notes":"练习笔记","export":"导出历史记录","noScript":"你可以在这里阅读示例和问题。要运行代码并保存选择，请启用 JavaScript。","labs":"{total} 个小实验 · JavaScript","start":"开始第 {id} 课","project":"项目中要实现的功能","intro":"如果你能读懂 JavaScript 函数和数组，就从这里开始。完成这些练习无需其他文件。英文版完整项目的 `lessons` 文件夹中有更详细的讲解。","map":"各课之间有什么先后关系？","mapHint":"顺着连线，从编号小的课看到编号大的课。这只是建议的学习顺序，你可以打开任意一课。","follows":"建议先学","begins":"课程起点","lesson":"第 {id} 课，共 {total} 课","questions":"带着这些问题往下看","predict":"预测运行结果","listing":"原始代码 · JavaScript 函数体","help":"这节课你借助了什么？","none":"独立完成","example":"笔记或例题解答","person":"其他人或人工智能","save":"保存预测并运行","hint":"这个浏览器会保留你的第一次选择。代码运行后，你可以修改答案。","change":"改变一个输入","starter":"原始代码","repair":"修正示例","compare":"用同一个输入运行两个版本，比较它们的结果。","edit":"试着自己修正","editHint":"修改原来的函数体，让它返回短字符串、整数或布尔值。最多写六行，每行不超过 72 个字符。","trust":"请只运行你信任的代码。修改后的代码保存在这个浏览器中，导出的历史记录也会包含它。","run":"保存并运行我的代码","apply":"运用规则","applyHint":"每次核对答案后都会显示解释。核对完最后一道题，就能在练习笔记里找到这条规则。","transfer":"换个情境试试","check":"练习 {n}","submit":"核对我的答案","reading":"如果你有英文版完整项目，还可以阅读 {file}。","all":"所有课时","next":"下一课","seeNotes":"查看我的练习笔记","empty":"做完本课的所有练习，这里就会记下本课的规则。","progress":"已练习 {done} 课，共 {total} 课","history":"笔记会记录你的练习情况。导出的历史记录包括首次选择、后续修改、你注明的求助情况和运行记录。清除浏览器数据会删除本地副本。导出的记录无法重新导入。","back":"返回目录","practised":"已练习","inside":"修正过程","input":"输入","fixed":"修正示例","returns":"原始代码返回 {before}，修正示例返回 {after}。","running":"正在运行两个版本…","lastEdit":"这是你上次保存的代码。运行一下，看看结果。","saving":"正在保存修改…","editResult":"你的代码返回了 {value}。这次运行只供练习，不计分。","receipt":"首次选择 · {choice} · 已保存 {count} 次作答","choice":"你选了“{choice}”。","started":"原始代码返回了 {value}。","match":"这个选择符合规则。","best":"最合适的答案是“{choice}”。","trap":"“{claim}”对照运行结果，看看这个想法是否成立。","reviseRun":"保存新预测并运行","revise":"保存修改后的答案","unsupported":"本页需要 Web Crypto 和 Web Workers。请用较新的浏览器打开下载的文件，或访问 HTTPS 页面。","storage":"无法使用本地历史记录。请保持页面打开，尝试导出你的记录。再次提交前，请允许此网站在本地存储数据。","unreadable":"部分记录无法读取，现已暂停保存。请导出历史记录，保留原始数据。","different":"已保存的答案与本课不符。原答案仍保留在历史记录中，请重新选择。","mismatch":"程序的结果与图示不符。请用一份新的课程副本重新打开本课。","noDiagram":"本次运行无法显示图示。","notSaved":"未能保存这次选择。","noGrade":"已保存你的选择，但未能记录结果。","noResult":"没有得到结果。","lineLimit":"请写一到六行，每行 1 到 72 个字符。","badValue":"请返回短字符串、整数或布尔值（true 或 false）。","codeError":"代码无法运行。请检查语法。","timeout":"运行时间已达到 250 毫秒的上限。请检查循环或重试。","startup":"程序未能启动，请重试。"},"languages":[{"tag":"en","name":"English","dir":"ltr"},{"tag":"ar","name":"العربية","dir":"rtl"},{"tag":"es","name":"Español","dir":"ltr"},{"tag":"fr","name":"Français","dir":"ltr"},{"tag":"hi","name":"हिन्दी","dir":"ltr"},{"tag":"id","name":"Bahasa Indonesia","dir":"ltr"},{"tag":"ja","name":"日本語","dir":"ltr"},{"tag":"pt-BR","name":"Português do Brasil","dir":"ltr"},{"tag":"zh-Hans","name":"简体中文","dir":"ltr"}],"fingerprints":{"en":[["bfce91b5f4c7a3bd9d5c7533be12dae9722c5a33bc163699aee7cf5c0ef2d2cd","915574c7b9c533e96b25a09a886e56245ea59ce772e47a5cedf0e126dbd275a4","9318e8f3b74b10effbe5dda971e6ba87354f68273be46583f66c5066d99a2ed9","a3261eeec13ee001672e201c73d5afbf349917cc5cc80d8f9bb6f22cb76794b1","1c524e783d664f1c2dd9176729d67417449882b294671a57f63d27da0fe684e9"],["c0dfb2c0027039f8559f6b2e2c592a2517995457e87f2b90b39fa4b2f7845cd9","84444e42a6d7f35353f8c20eb2785229bff4955ff809435df5356287e450d1da","a17621fad6dea28d07d40a82f5342544f7a32b88782e0f27edb849f318882ba4","93519d7643baa3cdb127cbbafea7208b7a4cf8b1a57da72125de246dcb099c04","3f5e753c03f021e2025d3285299ab2b2ed443f94c1495328dedf98eeeea1326b"],["405ec3a933dc3d4b25fb93b432e0d1406c371424be2294596b67daa9c20da69a","39fcca2e96d5496149e19ac405cc345ed75e9b2129429a0992e66fbe6c5bd650","07b2b992989541b5b48616c2e9fc8f3fa75034888260a0c164f05d8bac51289b","2d45919414e08f1d70a1cafc607766720e328035d0e44a3b52d4a3597318392f","ca7285abeaaee6c32686b9cfa201198007c2b1f0018fe240bbfca538ce3316fc"],["a1fe97ab34e9a6f981cb8f7f0086c94cfdd8a45ab1759845cf2eace8562e78ba","cd9f4c111116a9a8465e013b7b16569cb5192f1c8c62439db97bdf7e5171738c","1c9e2fa9897c6971b4dbf20d84b5f0cbd91b419ea3adc26cf3f6fb83babc8616","9aa8db70ac620066616dc70064d66dd4ed1baf4ace9d8f09799c5042ab9953bf","598f9589b818a4e2eacf6e32a25e6274c09e912fb88052ccd1b33df75f40f6db"]],"ar":[["03c92adc353ebdde4df4bc7011b4f3f76cc8687229e79b9a2608f67a57b26be5","5a42c061c4deeafbc8b86e7d4050dcc50e261db3f741f6e5ecd30830b27a9654","c6dad72fcea82c67350b42abcaedf7cd756d4bb21a760baabe8c0e0a25ecf02d","837dbaa74c39e27b8f442aa9635a365cf7065717aa73f0f1b1ef87e35ace9735","1dcbce84e1bef1b18fbb8378b73b528c5ea68f07df643c662d019a0a20a3e7ac"],["423dce04350b4d4d6cc3edb42a06ae35609a6d1e188982a77e14293c08888799","857c0c301789a40fee532ffb6d85df96a87a0ee80bc86be71b522945a45154dd","6e7d07efdfec3b3fdc34e905362a4d844772828ff3b31d20e4804cb0bae83052","6589d9cc4a82ab093bc1e758460fee067f0c9b61fb711ae19cb97ccf239fe5a5","830a350a75ece99c8f6777d5883b90c0ce83ad50712372ed9e26a269ef7ef121"],["3ce6ef770977eabaee8f92449ac73da835ecbd0f7a71127ff75877978ca048d8","c6174af2cff6c2bdea7e459aae99856ac4b106d0ab5615fcaead18185242dd01","c3870bc9a606deb6ec84448c603b0faae5d2b63cb412b93f6e548edfee1f8862","5ddc10fba967193f8567585a5e01492a990d2f1949d1b63d188d920055076402","8671e6dd277fa4da68cff49ca3b95a6ad78bb01d250f62b9df784f7b710c032c"],["772d7cd5b239c4857d2bd0398be9d015047895be841cfb9b4224c1d737a07ba2","05c1f37b0bbd743ea2bfa74c565b1447cad5aac942b4d651c0995757ce57547b","53957b7a4da06787cd89f4323bed8f30827963df0c43e1693d8e45a964c3e7fd","f9b3c331a55e5cec421a1c55b75fafa0d853fa2eb10ad7de2db1bb65f6762f21","967cc98c4d79a0aeef455efadafe9929a6c2841770bf0be7b98b6dacfc108a83"]],"es":[["af5bd45bbc8057b32e3b947fe4a1fc49819722bbafa785a8f4c4b5e9c985f232","c02db0fd96b038b39fe255fb88511b5506bd19615398d5d49c65a05cc9adc340","1d7a4e56efb91d368921b9b5a48fac5594204f21103d33382eb4d9d69ec42959","8756079be09cf3f007ca284b45a1a49289eb5f6922c70376f15baf0f78fdaf24","c469a05d7823c69311c3cc377c8d304f7dde021b52121fc61c6d3dbbbf2b7c17"],["f1f11009dd45af05c4ff17cdc7e2519510b8c32c2c7aff552a6be91cd7250745","67a9d1d6123f7986cfdfb52340b812de866b6576437f59093717dfbdc703099f","0b7dc8afad96542461a22e3223af03b434550d77af6fe2f2cb3c865cd76f630a","e12fc2309a9e7e8d7a9ec970826681aa2a0dea779766d313642edc34e97a6d96","a6cddd77dff1a493937e50e923abdac8420de58855f02d6f387d82ad412c47c4"],["dcaf925fa3cd3d51a5fc2948655d89cb31908514be28e87abcb93254737041ba","0af4fd5d44ae9be1c4d82366aaf368f681e6622ce4ba03635334969f15a09fb5","dc2240f54d90107d08d6549e2294ed2959041b9bc8c333f10604a2bb50e69f8a","4a707b2e5b754dc3969f30e753e99d1846ad04424b4b934a199ca3f8d851938e","8cfe7129f29b2557ac90ce10d254933f420ed06f850fde7751e90f9efefed099"],["2f72aada2281d21d5918a36f38179cc3ca1b0754af11dd86ceb0ed3c5e815e73","82ca4f9d3751edbba73c8560ecfac14e048c760da7b7c6579645e3dd6008b0fa","91c0801f21f205d96b1b8f60271821e4154f52314e0f24a36a4b679715737b0f","434da86cb9b477c1b3c9d2956a4346f004807096b7ea1eeb34bbd48738c692e4","ce79eaee108654fdb1661acfa18f64113163beb868f19b469e2e073dd19daa6a"]],"fr":[["ab31b37bc8a7d23969b7797ea3d90915e3363e90689c5233235e248bf7aa5521","bb53f574d444309008e540282d81f573da715d88aa1cc6549daa79d31592cf76","4831bde25a94f479847b7622ad989f56f5b150cd31865936fbf33d1cad39752d","1a2cd78dadf4fef216ff95f42b0070f258a6864de05b4b1c807a1bfc803014f3","9dc798efe58e1ede1aa4eafade280b21cec81ac14e6b8e7f8b5e610f08d38e29"],["0469b158062b660c2e1a6313a2efa0525b53cbed5618285dcdde3095141a668c","207bed040abbdefc48a7cc14cb2d294920c77336204bba78814e7a30030d7f37","37a9f8af5f3d2ab671fe8ed91e70201c485e89c23eb9219be8457f4dcc50e362","0b058ec1f1c638fd6060983738eb72dd333e78438bbe43c6f7eb2150d34a4563","e682f2ac48055f13e8aa00a1f3bed1adb60e1eb88b24b4173fb38e1ad3a7ea45"],["4e7154cd9159e943af5c17303c3eb238f68391ce2b4e4dc5ecd084539c0d0849","f31676a462c253c7928f285b40964302fa494b5b7a19f7c0018ae178476dcb1d","a46267b36927a30c77e7e1cf58d71d3509e09b53117687e469bc2dddd540be80","7bdd501208e54a235324e182e4aa6d2a083a8533755386f6a8f1a25cafad14c5","37108b323946b45613283c9545d0f356dedcc426e05611aea7655b8c765c4605"],["15242df88336e4461aa0400103f69312869da5e69e26fa33a26cc26a67eb0c77","4a2b31fea258a573945541992f5a56f29b60d367e082a045b9b6c225ad27a885","5739169ad74a898d517f42260e0290d71e2c9db452ff469afebfba69ce4ccb46","1948a538c9b8e46d730b45132ed5d0a3a60761fe949802b0edbb7b3952d3bc34","e25351bc1dbc852d4075797ad5a2914d93acd71a9faa7e7ceae83e2f20949e62"]],"hi":[["d7ccba630a54a6c77c18a9261b1ce65221fee1c283b20cc8824d80998a87aede","935e6e21ac98524e8715eaf4000d7efeeae5f0ea59f8919ad107a8f7a9ce564c","71e04e711073ba32ab3f7a9d424c89755ed56858ed7bd383bdc90b9bdd3ceef6","62f52ed8731b72c2b584656f0653c3156293890e08aba0b99a4cd1b28ee3519f","564a27ee6804584e8a9b6e95ed7236dc4a2c792f4da858a06dc065e22fb33e6b"],["b750d7e582846a99e1dd871c2ab39d06753ec38d604cfd9d0ff118ae6f6de796","f213a011afb93e9bfd3c97f8eb6ff1df932393682aa1ea82df8a94fee8ee1801","20de0d0b5cc04aca8f6e942c00fa28ba0d54f8ba75c96f0789ed29da4a8ebdb2","174ebe8773be7225e9ea8750405ae5aea6485cd327572b6499a1f7ca4cab2259","2c12a7611c9b6e4e7c3ab7264fd9a4da07465590ba137e0989a4e8b5d0c8dff5"],["7f5eb372afc543f53aed4f63edce653c6c5a2bff06ba5a9dfbc7ad856143577b","a3bac7bca317bfbcc557a968620f5383ed015311c1744c73c010fff4b15ffd52","c51c5915d4c108ef512b4a0a0622ad2431247ae96e66c2072438714bfaeddde5","c3ec1fad4fe4373dc16be11ce1f8c517ed5f5c9cd9451844f8785710f9098aa9","ce8cff6be74ebca064e13475273fff248f5d14cf65a3f6dd5c81a8a87f19b877"],["5be30911f8c480dfd417ed69e3cf10f6be0f5dc88a1b8bb44538779fc3fa7a7e","a73e650f943bb6accfbd11c9b74d85eddb921926aeed2f39e55d1425d0d279c0","063b03e80f56f3820971509340687b6aa8f90a9ed8f5b7366efa4b38b3497a28","9f0477117719b9713bae02d9708fd24ad8ad61e4351479e1024d072a667bf5ec","6aa835d3a7b61b452e30c7f1cff2bc988940f9193ed129017b2b36f52f6a1b61"]],"id":[["56fe25a91ec84ded62c704bd5864b876378d9ec17b28412fdf401e03972aabed","a81067cef60b0268b80fd95fa6a0d562e87744ee2e0f7ab633c9cfca172d75a7","917f2b5e61b146d85485196bbfef49f4f986fd42c3d39806e6a59679a8e48c99","5f355f8204a9b2034374cd18eed66115f707e9c09495c0ead227011a105918c2","d5da01fe3952e13acd164b79caf575c33d89fb2eb01ef85a7ec9af0ff2be8b6c"],["23f738f8517d7f4d0d903b58f31afe64d52e3b330a62436307403a031be455c5","e9258cbcc31a40c65e8ccf574a7e308e1d95f8433503e9b8267b144e0d9e5782","844f2fe225365806873ad95914173d053c09e338199e91d887aecb2b6e157645","e719c3084428fe2b63f611694e3a73442a65961725019e6da7c3da4309411457","ab3577952d732325e7b55a900534711819b1596af355b765cac72cdbf8903619"],["56b44e8072803abbc38118b930902dc8c6eb9a23a323035a8308f3e73d070361","c82c66a2e9d4469edca3917e87bf37035ed1c66b4ddbd15fc1c472532bf2b1f5","20228eeb02f4f5af730e86176aea8c5204ebeccba33ec14eaac31baeaeaadc7a","48505c899b10a74477002756ce36f9920a3dd33e37a1d8b10ae663155a4029eb","f12047908c46deaf28fdd4e506681151249bc5d52e0361c5940dbe21084edbf0"],["c4a64dc85cd7ee4b783bbb1038fe013a5f773d368c4b2c63895bd15589220549","a078e1799c2385a6fb18476e3df589e3e37772349cb5e5512b13229c1d8b67fe","a42a92c88901dd3dd2006946ba7a15ed436baedc246899171ae131040660a562","fd01dd386540c3ac43bfdb12eeac4a720ed19192901dd4609b3e6f1c0d5489fd","0c4f2f780b8f11de8e9288005c407580994cda61be12f004d90287cfab80f7ee"]],"ja":[["efbff69e6f2f21c4872a020c4bc1b71154df598b4524122da9c9a5fa66079210","989561a43416f78d806b1f223a706b0be76abdd54e6318e3aae27ad8aaa0cec9","86e0bf2a1bb5629c2c2d8fc5226734c670b4d66c181e9bdff3a4cd13f8dc779b","2084355d2d7adf3b0a357fac65f457f2280d078949f013ee554af29c0772be87","8150b8703e358d7009ec8bbea45f3441b7f8f7125044b4a16c15a5b10a0ca7b9"],["a5c2bbf71b5a24f442b7c22573ada8aa38a38d6ca91970a15d9ab1590df73ff9","ae36beb1b32e949f99d5a02ab2a7254ca634b1da6e8a4fee8ceba2a7f878252e","76819ece63ef6c957a4a2ab437faf0ac943bb0ab82ecc24becaea9001a068ada","1aee6539392a2e9fabd7c290fd13f73322e21ab2d81d282f9d420cb36f60a29b","239c0429b226c7004f98a9b885e4f4cb0cf8c2b0255a3abbf45427ad2c023937"],["661c28331c61577c489373477ae67dcec3b4bfe768649ff770f1fb93bc5efcb4","6c156d8f4bb052c454dba2b8b38f202ec9fb162c0f479c5008e50aa5b2ded268","9f8791ef57b08929599b701702446691fb975f3d44ee776d322c3abcabd51d8d","8c8473eae10af31fd1f00861cd6bdd1f2d254f5da7761946ceb8c53305912fd6","05d869215eb1d7d44578de3003b1c58bbdc4081cf891bf43696f5306489d7f8f"],["fc3f8a09a80e27b7c71fd83a65a91f5b247b4f9daa8b24b7362989796cc03650","49a6bc93a4e539d2a8737e6d70a41dc974217dfe5cf425daf8ac4614eb1e8b93","464a568a12c8e64c4ccb83666b80f3c069b33c125021b071e81d954f95f0dec9","8de6e90c19144cf1bfd01125113384f9c96e24519da5dc2af06fdf2b19a14077","48893cadab10f5d77dfaee3d3b677ef1d01563a1a9006adf56bdc97f93fa5e28"]],"pt-BR":[["2949ec7a0e61c5c8d46d85d627ff0783bba8236a54a090116850bb98636ab8b4","2c72fe9bcb435618c8a7b7ec3ac9419348a8a766e933c32db0a1a0e90c03b7e5","016c129cc768fba8afefac12f55f26c20a3984a5337fbf86753034d09fd3b6c5","c9e333a2b44de0b680c6caee6a4aeb23bc0dba476cd53396c70f75b8bf6a80e4","fd3c0dda30c0cd1f8e52abe53aeb09ad6a6f1b814b7b758a08b025e3d537dd30"],["e0a386b5dcc1f5b37ff9ac85802d1ecbfc10d0707efabd71a4860d4defeca379","386415e34fdab3f8b51b9577869ada676a322244c2eb171ee191568dd4f067dc","d83bbadac6fdf12d7f9b26505e0023a57c041d8c72cd64cd7467d3f68bf699c7","2d1c05af50146b6f387e0629f5beb215191fb431d940078fa6cf8d2134acb192","798b55b0a9e689b537f03980600614a2dec31dd08c6918fb8ad91d8b827bfedf"],["4f04ae5126a3a69ddbfbde49622511325fb88b6be1bf65affb145c428819873a","95732122a834748edf61ab78e663d175492381aba00d3442199f30dc37655a6c","705817d8ddf2585a1caa430c6dfe9f601037a3f75bf6df5a19a144813fa3a327","6b912b9a87caf211387edfbf1a5d9e3a3c1dd92f2be5e700453cb35994df0e35","2cecfab6f7dbf21a51fd23a1c3f0603e36110cbbaee5fee7515faf19a358ec7a"],["4448f9ad368529128b98361aea11df7131b06073cf185d6fda2dcb78e4cd6921","7a47881a2516fad4ec6cf0a530b242579326917b49031c616b5a4844a5121574","29353711b42e6a1c4d1979758b75cb885daf56ab642b8e8ac290dfc7668bf137","55496cb4e164880716ec4f11acdab7456b2c1fdf09ea39cec55b8419f0d0eeb1","c2e088c89923c4ab7bcb04a5bcc0975c064f51c1fa4846c0a28336c51f078cf2"]],"zh-Hans":[["cc342c55ee140aa1bd37ab241d102ab53893a51af5a349f6594125c828b2a262","a2f565cd5ee9e8ceda78d5b5185d4312db8a867ed5277e2446135308d10bfd4c","b01abca2175b53cb3b02054de486fbed8f0734a5ffbc70f4f30cc5b3ed765749","74aef9a5f261f50bcba567ba44fbbadbbb5a54c74bfa38d33674fba880d57e64","794f5ad4151cfc6ed422558ecaf3b27e20626746e4809b2069e421bf281bbdc7"],["ffe1f987fc31edc2d14f6959690b6001408f691610ddf468b8f222ac1a290da1","b472ba5e3ad3de37503f8beea159fc8611da36c59db0e06d4067c6e96fe9124b","b4d6b627f773505c8fa3ed4c311bbe7fdd2d7908e242643d15c97ef6fcf5fade","3447564f7aaf593d68acb3756d8a540099103f1945487fb61269de59aab7c973","c5e9e9686b827dff7856b90594bf180e31dfd9d682007a24cc764ac9d7cd5306"],["f8c20209d0a8418c3adfaf0e86eb4f9686d0169e2e3f12f3a0792f006ac31be8","78f1e32e69fb86f07ef57ddd66298a2b30799373a7d6d17a5454d9d0fbd3f50c","025a5557e74cc95eeba675ec64d3b09d5cde39360665bbceac5e6fab2af1063e","7a8e4441780914a18ec7cd7cd34a5c55a7cf81e4dce632c777932fc772c22114","2383da5550d27b78fd174e0674a2884e75442908991898289e3a1df4c8d960a7"],["3c9280b647a1b9e23b0557c01ad7987b93913f66d8023f7980ef9fcf808a2650","4f2ffee56ea138d7c0f6c72303d286b5164df656dd06e4bdd98036d008451cb2","7635f655a3fa2c773202f257421e0f911f0d582e041d3596c2b9548367450f2f","6754286cde1976a0b38f98c03f37899d63a2cb69f837098081d551a3946508cc","41f570da1844f1b1eb7dc62f5a199411319aaa45ea0e967ebba7da8d08f94052"]]}};
startBook(book, readerCodec(), historyFor(book.id, () => localStorage, Boolean(edition.languages)), () => runner(edition.ui), stateDrawing, atValue, edition, format);
})();
