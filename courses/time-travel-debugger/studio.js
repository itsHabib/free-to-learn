(() => {
  'use strict';

  const moves = ['Bumped', 'Tilted', 'Falling', 'Broken'];
  const crashStops = ['Bump', 'Tilt', 'Fall', 'Broken'];
  const distances = ['one step', 'two steps', 'three steps'];
  const edits = [
    { step: 1, name: 'Fill', water: 4 },
    { step: 2, name: 'Pour', water: 2 },
    { step: 3, name: 'Peek inside' },
    { step: 4, name: 'Spill', water: 0 },
  ];
  const clockTape = [8];
  const openAt = hour => hour < 9;
  const choose = (value, label) => ({ value, label });

  const rungs = [
    {
      slug: 'step-backward', title: 'Rewind the Crash',
      brief: 'The vase broke. Choose how far to rewind the recording.',
      policy: 'Rewind distance', settings: [choose('1', 'One step'), choose('2', 'Two steps'), choose('3', 'Three steps')],
      question: value => 'How does the vase look ' + distances[Number(value) - 1] + ' before the crash?',
      choices: moves.slice(0, 3),
      inspect(value) {
        const step = 3 - Number(value);
        return { answer: moves[step], why: 'Go back ' + distances[Number(value) - 1] + ' from Broken to ' + crashStops[step] + '. You see the vase as it was then.' };
      },
      draw(value, show) {
        const step = show ? 3 - Number(value) : 3;
        return [room(step) + rail(step), 'Paused at ' + crashStops[step]];
      },
    },
    {
      slug: 'keyframe-budget', title: 'Room Saves & Notes',
      brief: 'Only three full room saves fit. Save step 1 first. Action notes remember what the player did between saves.',
      policy: 'Save the room every', settings: [choose('1', 'One step'), choose('2', 'Two steps'), choose('4', 'Four steps')],
      initial: '4', question: 'Will the full room saves fit?', choices: ['Fits', 'Too many'],
      inspect(value) {
        const saved = [];
        for (let step = 1; step <= 8; step += Number(value)) saved.push(step);
        const last = saved.at(-1);
        const replay = last === 8 ? 'Step 8 already has a save.'
          : 'To reach step 8, load step ' + last + ' and play forward using the action notes.';
        return { answer: saved.length <= 3 ? 'Fits' : 'Too many', saved,
          why: saved.length + ' full room saves. ' + replay };
      },
      draw(value, show) {
        const { saved } = this.inspect(value);
        const slotX = step => 48 + (step - 1) * 72;
        let strip = path('M48 98H552', 'none', '#788478');
        for (let step = 1; step <= 8; step++) {
          const x = slotX(step);
          if (saved.includes(step)) {
            strip += rect(x - 19, 75, 38, 46, '#267068') + rect(x - 11, 83, 22, 23, '#e8f0e4');
          } else {
            strip += '<circle cx="' + x + '" cy="98" r="6" fill="#576055"/>';
          }
          strip += label(x, 160, String(step));
        }
        const actions = [[2, 'Nudge'], [6, 'Catch']];
        for (const [after, action] of actions) {
          const x = slotX(after + 0.5);
          strip += path('M' + x + ' 85l10 13-10 13-10-13z', '#dcab5f') +
            path('M' + x + ' 112v60', 'none', '#91692e', 2) + label(x, 202, action, 'small');
        }
        if (show) {
          const x = slotX(saved.at(-1));
          strip += path('M' + (x - 14) + ' 51l14 15 14-15z', '#16574e');
        }
        const key = rect(42, 249, 22, 28, '#267068') + label(172, 272, 'Full room saves', 'small') +
          path('M322 251l10 12-10 12-10-12z', '#dcab5f') + label(428, 272, 'Action notes', 'small');
        const notes = actions.map(([after, action]) => action + ' between steps ' + after + ' and ' + (after + 1));
        const description = 'Full room saves at steps ' + saved.join(', ') + '. Action notes: ' + notes.join(', ') + '.' +
          (show ? ' The arrow marks step ' + saved.at(-1) + ', the last full room save.' : '');
        return [strip + key, show ? 'Arrow at the last save · step ' + saved.at(-1) : 'Steps 1–8', description];
      },
    },
    {
      slug: 'unrecorded-clock-trap', title: 'Saved Clock Answers',
      brief: 'A gate closes at nine. The game first asked the clock at eight. You replay the same moment at ten.',
      policy: 'Which clock answer should replay use?', settings: [choose('live', 'Clock on the wall'), choose('recorded', 'Saved clock answer')],
      question: 'What will the replay show?', choices: ['Open gate', 'Closed gate'],
      inspect(value) {
        const hour = value === 'live' ? 10 : clockTape[0];
        return { hour, answer: openAt(hour) ? 'Open gate' : 'Closed gate',
          why: 'The replay uses ' + hour + '. The gate closes at nine, so only the saved answer gives you the original open gate.' };
      },
      draw(value, show) {
        const state = this.inspect(value);
        return [clock(140, 117, 8, 'Recorded') + clock(446, 117, 10, 'Now') +
          (show ? gate(openAt(state.hour)) : label(300, 267, 'Gate closes at nine')),
        show ? state.answer + ' · replay read ' + state.hour : 'The saved run and the live clock'];
      },
    },
    {
      slug: 'reverse-watchpoint', title: 'Last-Change Watch',
      brief: 'The game saved the empty jug and saved it again after Pour. Choose where to stop the replay.',
      policy: 'Check after step', settings: edits.map(event => choose(String(event.step), event.step + ' · ' + event.name)),
      initial: '3', question: 'Which action last changed the water level?', choices: edits.map(event => event.name),
      inspect(value) {
        const stop = Number(value);
        // Restore the nearest save first. If its window has no change, try the earlier save.
        for (const start of [3, 1]) {
          if (start > stop) continue;
          const end = start === 1 ? Math.min(stop, 2) : stop;
          const last = edits.slice(start - 1, end).findLast(event => event.water !== undefined);
          if (last) return { step: last.step, answer: last.name,
            why: stop === 3 ? 'Nothing changed after the second save. Replaying from empty shows Pour cut 4 cups to 2.'
              : 'The replay started ' + (start === 1 ? 'with the empty jug' : 'just after Pour') + '. ' + last.name + ' brought the jug to ' + last.water + ' cups.' };
        }
        throw Error('This recording has no earlier water change.');
      },
      draw(value, show) {
        const latest = show ? this.inspect(value).step : -1;
        let cups = 0;
        const cells = edits.map((event, index) => {
          cups = event.water ?? cups;
          const x = 16 + (index % 2) * 288, y = 15 + Math.floor(index / 2) * 144;
          const level = (event.water === undefined ? 'still ' : 'now ') + cups + ' cups';
          return '<g' + (event.step > Number(value) ? ' opacity="0.72"' : '') + '>' +
            rect(x, y, 278, 128, event.step === latest ? '#c6dfd5' : '#faf8f4') +
            label(x + 139, y + 54, event.step + '. ' + event.name) + label(x + 139, y + 94, level) + '</g>';
        }).join('');
        return [cells, ''];
      },
    },
    {
      slug: 'timeline-diff', title: 'Split & Compare',
      brief: 'Make a copy just before the bump. Add padding to its table to catch a light bump. Give both tables the same shove.',
      policy: 'Shove both tables', settings: [choose('light', 'Light bump'), choose('hard', 'Hard bump')],
      question: 'Which vase breaks?', choices: ['Both break', 'Only the original'],
      inspect(value) {
        const original = { padded: false, broken: false };
        const fixed = { ...original, padded: true };
        for (const branch of [original, fixed]) branch.broken = !branch.padded || value === 'hard';
        return { original, fixed, answer: fixed.broken ? 'Both break' : 'Only the original',
          why: (fixed.broken ? 'A hard bump overcomes the padding.' : 'The padding catches the light bump.') + ' Both tables got the same shove.' };
      },
      draw(value, show) {
        const state = this.inspect(value);
        const pair = (x, branch, padded) => {
          const lost = show && branch.broken;
          const base = '<g transform="translate(' + x + ',39) scale(.46)">' + room(lost ? 3 : 0, padded) + '</g>';
          return base + label(x + 138, 232, padded ? 'Padded' : 'Original');
        };
        return [pair(9, state.original, false) + pair(315, state.fixed, true) + path('M300 49v180', 'none', '#bab4a8') +
          label(300, 276, show ? 'After the same shove' : 'Paused before the shove', 'small'), show ? state.answer : 'Same room before the shove'];
      },
    },
  ];

  // The drawings use only authored paths, labels, and validated numeric settings.
  function path(d, fill, stroke = '#343f39', width = 3) {
    return '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + width + '" stroke-linejoin="round"/>';
  }
  function rect(x, y, w, h, fill) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="' + fill + '" stroke="#576055" stroke-width="2"/>';
  }
  function label(x, y, value, size = '') {
    return '<text x="' + x + '" y="' + y + '" font-size="' + (size === 'small' ? 23 : 27) + '" fill="#2f3d35" text-anchor="middle">' + value + '</text>';
  }
  function room(state, pad = false) {
    const floor = path('M24 237H574', 'none', '#aca898', 2);
    const table = path('M55 121h256v14H55z M68 135h13v101H68z M281 135h13v101h-13z', '#b48b62');
    const padding = pad ? rect(184, 111, 125, 10, '#4d8777') : '';
    const pieces = path('M347 230l21-35 7 28-15 10z M381 231l8-24 20-9-2 23z M422 225l23-12-8 20z M462 234l9-10 11 7z', '#bc6845');
    const pose = ['translate(251 120)', 'translate(289 117) rotate(31)', 'translate(346 163) rotate(62)'][state];
    const vase = '<g transform="' + pose + '">' + path('M-16-93h32l-4 20c0 8 23 14 24 36S24-3 15 0h-30c-12-4-23-21-22-37S-15-64-12-72z', '#bb6746') +
      path('M-33-45q31 21 65-1M-35-35q37 19 70-2', 'none', '#f6d3a9', 4) + '</g>';
    return floor + table + padding + (state === 3 ? pieces : vase);
  }
  function rail(active) {
    const track = path('M88 260H505', 'none', '#8a8d80', 3);
    return track + crashStops.map((name, i) => {
      const x = 88 + i * 139;
      const mark = '<circle cx="' + x + '" cy="260" r="' + (i === active ? 10 : 7) +
        '" fill="' + (i === active ? '#9c492d' : '#faf8f4') + '" stroke="#586156" stroke-width="3"/>';
      return mark + label(x, 296, name);
    }).join('');
  }
  function clock(x, y, hour, caption) {
    const end = hour === 8 ? 'l-28 16' : 'l-28-16';
    return '<g transform="translate(' + x + ' ' + y + ')"><circle r="54" fill="#faf8f4" stroke="#56635a" stroke-width="3"/>' +
      path('M0-45v6M45 0h-6M0 45v-6M-45 0h6M0-34V0' + end, 'none', '#254c42', 5) + '</g>' + label(x, y + 96, caption + ' · ' + hour);
  }
  function gate(open) {
    return path(open ? 'M176 279v-43 M180 243l77-44 M419 279v-43' : 'M176 279v-43 M180 243h236 M419 279v-43', 'none', open ? '#246559' : '#a14e31', 8);
  }

  const el = id => document.getElementById(id);
  const entries = document.querySelectorAll('#rungs a');
  const prefix = 'ttd-studio-attempt-v1/';
  let rung, part;

  function history() {
    return Object.keys(localStorage).filter(key => key.startsWith(prefix))
      .map(key => JSON.parse(localStorage.getItem(key)))
      .sort((a, b) => a.at.localeCompare(b.at));
  }
  function listAttempts() {
    const list = el('attempt-list');
    list.replaceChildren();
    try {
      for (const record of history().filter(item => item.rung === rung.slug)) {
        const line = document.createElement('li');
        line.textContent = record.policy + ' · ' + record.prediction + ' → ' + record.answer;
        list.append(line);
      }
      if (!list.children.length) list.textContent = 'No attempts yet.';
    } catch { list.textContent = 'Saved attempts could not be read.'; }
  }
  function draw(show = false) {
    const [art, caption, description] = rung.draw(el('policy').value, show);
    el('picture').innerHTML = '<svg viewBox="0 0 600 305" role="img" focusable="false">' + art + '</svg>';
    const svg = el('picture').firstElementChild;
    svg.setAttribute('aria-label', description || Array.from(svg.querySelectorAll('text'), node => node.textContent).join(', '));
    el('caption').textContent = caption;
  }
  function resetPrediction() {
    el('question').textContent = typeof rung.question === 'function' ? rung.question(el('policy').value) : rung.question;
    for (const input of el('choices').querySelectorAll('input')) input.checked = false;
    el('feedback').textContent = '';
    el('reveal').disabled = true;
    draw();
  }
  function route() {
    const id = window.location.hash.slice(1);
    const next = rungs.findIndex(item => item.slug === id);
    part = next < 0 ? 0 : next;
    rung = rungs[part];
    entries.forEach((entry, i) => {
      if (i === part) entry.setAttribute('aria-current', 'step');
      else entry.removeAttribute('aria-current');
    });
    el('part').textContent = 'Part ' + (part + 1) + ' of 5';
    el('rung-title').textContent = rung.title;
    el('brief').textContent = rung.brief;
    el('policy-label').textContent = rung.policy;
    el('policy').replaceChildren(...rung.settings.map(option => new Option(option.label, option.value)));
    if (rung.initial) el('policy').value = rung.initial;
    el('choices').replaceChildren(...rung.choices.map(choice => {
      const label = document.createElement('label'), input = document.createElement('input');
      input.type = 'radio'; input.name = 'prediction'; input.value = choice;
      label.append(input, choice);
      return label;
    }));
    resetPrediction();
    listAttempts();
  }
  function submit(event) {
    event.preventDefault();
    const selected = el('choices').querySelector(':checked');
    if (!selected || el('reveal').disabled) return;
    const setting = el('policy');
    const result = rung.inspect(setting.value);
    const record = { version: 2, rung: rung.slug, question: el('question').textContent, policy: setting.selectedOptions[0].label,
      prediction: selected.value, answer: result.answer, explanation: result.why, at: new Date().toISOString(), assistance: 'unreported' };
    try {
      localStorage.setItem(prefix + record.at + '/' + Math.random().toString(36).slice(2), JSON.stringify(record));
    } catch {
      el('feedback').textContent = 'Your prediction could not be saved. Allow storage or export earlier attempts and free space, then retry.';
      return;
    }
    draw(true);
    const verdict = selected.value === result.answer ? 'Yes. ' : 'This run shows “' + result.answer + '”. ';
    el('feedback').textContent = verdict + result.why;
    el('reveal').disabled = true;
    listAttempts();
  }
  function exportAttempts() {
    try {
      const blob = new Blob([JSON.stringify(history(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = 'debugger-studio-attempts.json'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { el('feedback').textContent = 'The browser could not export saved attempts.'; }
  }
  el('policy').addEventListener('change', resetPrediction);
  el('choices').addEventListener('change', () => {
    el('feedback').textContent = '';
    el('reveal').disabled = false;
    draw();
  });
  el('prediction').addEventListener('submit', submit);
  el('export').addEventListener('click', exportAttempts);
  window.addEventListener('hashchange', route);
  route();
})();
