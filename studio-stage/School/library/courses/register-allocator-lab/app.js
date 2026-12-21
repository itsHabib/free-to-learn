// The offline bundle exposes the same pure functions imported by the Node tests.
(() => {
  'use strict';
  const { analyze, fixtureForLesson, examSplitPlan } = window.AllocatorLab;
  const { startHere, lessons } = window.Activities;
  const $ = (id) => document.getElementById(id);
  const escape = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const tag = (name, attrs, text) => '<' + name + ' ' + attrs + '>' + escape(text) + '</' + name + '>';
  const pad = (n) => String(n).padStart(2, '0');
  const key = 'ftl-register-allocator/v1';
  let store = {},
    storageError = '',
    lesson = 1,
    result,
    step,
    selected,
    error = '';
  try {
    store = JSON.parse(localStorage.getItem(key) || '{}') || {};
  } catch {
    storageError = 'Browser storage is unavailable. Download a lab record before closing.';
  }
  const viewNames = {
    graph: 'Graph',
    live: 'Live values',
    source: 'Program',
    traffic: 'Memory traffic',
  };
  const defaultViews = ['traffic', 'live', 'graph', 'graph', 'traffic', 'graph', 'graph', 'source'];
  const shortTitles = [
    'One harmless variable',
    'Liveness analysis',
    'Interference graph',
    'Simplify & select',
    'Spill cost',
    'Coalescing',
    'Linear scan',
    'Split & repair',
  ];
  const kinds = [
    'Prediction lab',
    'Trace a loop',
    'Draw a conflict',
    'Assign registers',
    'Price a spill',
    'Remove a copy',
    'Compare methods',
    'Transfer exam',
  ];
  const state = () => (store[lesson] ||= {});
  const variant = () => (lesson === 1 && state().debug ? 'debug' : 'base');
  const baseSource = () => fixtureForLesson(lesson, { debug: variant() === 'debug' });
  const source = () => state().sources?.[variant()] ?? baseSource();
  const activity = () => (state().activity ||= {});
  const currentView = () => state().tab || defaultViews[lesson - 1];
  const proofOpen = () => true;
  const freeEdit = () =>
    lesson === 1 ? activity().seenDebug : lesson === 8 ? activity().examPassed : activity().committed;
  const write = () => {
    try {
      localStorage.setItem(key, JSON.stringify(store));
    } catch {
      storageError = 'This browser could not save the lab record. Download it before closing.';
    }
    $('save-status').textContent = storageError;
    if (storageError) $('storage-warning').textContent = storageError;
  };
  function options() {
    const o = state().settings || {};
    return { ...o, split: o.split ? examSplitPlan : false };
  }
  function run() {
    result = analyze(source(), options());
    step = lesson === 4 ? 0 : result.trace.length;
    selected = null;
    error = '';
  }
  function lessonFromHash() {
    const match = /^#lesson-([1-8])$/.exec(location.hash);
    return match ? Number(match[1]) : 0;
  }
  function renderNav() {
    $('side-count').textContent = pad(lesson) + ' / 08';
    const startNav =
      '<a href="#start-here" ' +
      (lesson === 0 ? 'aria-current="step"' : '') +
      '><span class="nav-num">00</span>Start Here: What &amp; Why</a>';
    $('nav').innerHTML =
      startNav +
      shortTitles
        .map(
          (s, i) =>
            '<a href="#lesson-' +
            (i + 1) +
            '" ' +
            (i + 1 === lesson ? 'aria-current="step"' : '') +
            ' class="' +
            (store[i + 1]?.done ? 'completed' : '') +
            '"><span class="nav-num">' +
            pad(i + 1) +
            '</span>' +
            s +
            '</a>',
        )
        .join('');
    const startOpt = tag(
      'option',
      'value="0" ' + (lesson === 0 ? 'selected' : ''),
      '00 · Start Here: What & Why',
    );
    $('jump').innerHTML =
      startOpt +
      shortTitles
        .map((s, i) =>
          tag(
            'option',
            'value="' + (i + 1) + '" ' + (lesson === i + 1 ? 'selected' : ''),
            pad(i + 1) + ' · ' + s,
          ),
        )
        .join('');
    const count = shortTitles.filter((_, i) => store[i + 1]?.done).length;
    $('progress-label').textContent = count + ' of 8';
    $('progress-track').setAttribute('aria-label', count + ' of 8 completed');
    $('progress-track').innerHTML = shortTitles
      .map((_, i) => '<i class="' + (store[i + 1]?.done ? 'done' : '') + '"></i>')
      .join('');
  }
  function renderVisual() {
    if (lesson === 1)
      $('lesson-title').textContent = activity().seenDebug
        ? 'One harmless variable, 3× the traffic'
        : lessons[0].heading;
    const l = lessons[lesson - 1];
    let illustration,
      note = '';
    if (lesson === 1) {
      const snapshots = result.rows.filter((r) => ['use head mask', 'use tail step'].includes(r.text));
      if (!snapshots.length)
        snapshots.push(result.rows.reduce((a, b) => (a.liveIn.length >= b.liveIn.length ? a : b)));
      const destination = (row, i) => {
        const names = row.liveIn.filter((n) => result.colors[n] === i);
        return names.length ? names.join(' / ') : '—';
      };
      illustration =
        '<div class="snapshot-grid"><span></span>' +
        Array.from({ length: 4 }, (_, i) => '<small>R' + (i + 1) + '</small>').join('') +
        snapshots
          .map(
            (r, j) =>
              '<b class="moment">' +
              (snapshots.length > 1 ? (j === 0 ? 'Read head + mask' : 'Read tail + step') : 'At read') +
              '</b>' +
              Array.from(
                { length: 4 },
                (_, i) =>
                  '<div class="slot r' +
                  i +
                  '"><strong>' +
                  escape(destination(r, i)) +
                  '</strong></div>',
              ).join(''),
          )
          .join('') +
        '</div>';
      const b = result.traffic.byBlock[snapshots[0].block];
      const debts = snapshots
        .map((r) => r.liveIn.filter((n) => result.spills.includes(result.alias[n])).join(', '))
        .filter(Boolean);
      note =
        (debts.length ? 'In memory at these reads: ' + debts.join(' → ') + '. ' : '') +
        (source() === baseSource() ? 'Memory per lap · ' : 'Memory per block visit · ') +
        b.loads / b.visits +
        ' read' +
        (b.loads / b.visits === 1 ? '' : 's') +
        ' + ' +
        b.stores / b.visits +
        ' write' +
        (b.stores / b.visits === 1 ? '' : 's') +
        '.';
      if (!state().debug && source() === baseSource())
        note +=
          ' Each row reads its pair together, then discards it. Adding debug keeps three registers busy with sample, total and debug through both rows. Each spilled value costs one write and one read back.';
    } else {
      illustration =
        '<img class="lesson-illustration" src="lessons/figures/' +
        pad(lesson) +
        '.svg" alt="' +
        escape(l.example.join('. ')) +
        '">';
    }
    $('visual').innerHTML =
      '<figure class="figure-box"><div class="diagram-head"><h3>' +
      escape(l.diagramTitle) +
      '</h3><small>' +
      (lesson === 1 ? (state().debug ? 'DEBUG ON' : 'BASELINE') : 'WORKED TRACE') +
      '</small></div>' +
      illustration +
      (note ? tag('figcaption', 'class="fig-note"', note) : '') +
      '</figure>';
    syncLessonStage();
  }
  function renderActivity() {
    Activities.render($('activity'), lesson - 1, {
      state: activity(),
      evidence: { debug: state().debug === true },
      onCommit(attempt) {
        if (lesson === 8) state().done = Boolean(activity().examPassed);
        else if (lesson === 1) state().done = Boolean(activity().seenDebug && activity().committed);
        else if (attempt.correct) state().done = true;
        renderControls();
        renderWorkbench();
        renderNav();
        write();
      },
      onRepair(repair) {
        // The exam always grades its original case, independently of sandbox edits.
        const base = fixtureForLesson(8),
          baseline = analyze(base).traffic.total;
        const opts = { method: repair === 'scan' ? 'scan' : 'color', split: repair === 'split' };
        const actual = analyze(base, { ...opts, split: opts.split ? examSplitPlan : false });
        state().settings = opts;
        if (state().sources?.base) {
          (state().drafts ||= {}).base ??= state().sources.base;
          delete state().sources.base;
        }
        state().tab = 'traffic';
        result = actual;
        step = result.trace.length;
        selected = null;
        error = '';
        return { total: result.traffic.total, baseline };
      },
    });
  }
  function dropdown(id, label, items, value) {
    return (
      '<label>' +
      label +
      ' <select id="' +
      id +
      '">' +
      items
        .map(([v, t]) => tag('option', 'value="' + v + '" ' + (v === value ? 'selected' : ''), t))
        .join('') +
      '</select></label>'
    );
  }
  function toggle(id, label, checked, disabled = false) {
    return (
      '<label class="toggle"><input type="checkbox" id="' +
      id +
      '" ' +
      (checked ? 'checked ' : '') +
      (disabled ? 'disabled' : '') +
      '>' +
      label +
      '</label>'
    );
  }
  function renderControls() {
    const s = state(),
      o = s.settings || {},
      controls = [];
    if (lesson === 1) controls.push(toggle('debug', 'Debug variable', s.debug, false));
    if (lesson === 5) controls.push(toggle('weighted', 'Weight by loop depth', o.weighted !== false));
    if (lesson === 6)
      controls.push(
        dropdown(
          'coalesce',
          'Coalesce copies',
          [
            ['off', 'Off'],
            ['safe', 'Guarded'],
            ['force', 'Force join'],
          ],
          o.coalesce || 'off',
        ),
      );
    if (lesson === 7)
      controls.push(
        dropdown(
          'method',
          'Allocator',
          [
            ['color', 'Graph coloring'],
            ['scan', 'Linear scan'],
          ],
          o.method || 'color',
        ),
      );
    if (freeEdit()) {
      if ([1, 2, 5, 8].includes(lesson))
        controls.push(
          dropdown(
            'depth',
            'Loop depth',
            [
              ['', 'As written'],
              ['0', '0 · 1 visit'],
              ['1', '1 · 10 visits'],
              ['2', '2 · 100 visits'],
              ['3', '3 · 1,000 visits'],
            ],
            o.depth === undefined ? '' : String(o.depth),
          ),
        );
      if (lesson === 8)
        controls.push(
          dropdown(
            'method',
            'Allocator',
            [
              ['color', 'Graph coloring'],
              ['scan', 'Linear scan'],
            ],
            o.method || 'color',
          ),
          toggle('split', 'Split ticket around mix', o.split),
        );
    }
    if (lesson === 1 && activity().seenDebug) {
      const base = analyze(fixtureForLesson(1), options()).traffic.total;
      controls.push(
        tag(
          'span',
          'class="run-compare" aria-live="polite"',
          'Original ' +
            base +
            ' → now ' +
            result.traffic.total +
            ' memory trip' +
            (result.traffic.total === 1 ? '' : 's'),
        ),
      );
    }
    if (!activity().committed)
      controls.push('<span class="gate-note">Make your prediction below to unlock full program editing.</span>');
    if (lesson === 8 && activity().committed && !activity().examPassed) {
      const tried = activity().attempts?.some((a) => a.stage === 'repair');
      controls.push(
        tag(
          'span',
          'class="gate-note"',
          tried
            ? 'The original cost was 20 trips. The table shows your latest repair. Revise your prediction or try another repair above.'
            : 'Run a repair above to compare it with the original case.',
        ),
      );
    }
    $('controls').innerHTML = '<div class="controls">' + controls.join('') + '</div>';
    if ($('debug'))
      $('debug').addEventListener('change', () => {
        s.debug = $('debug').checked;
        if (s.debug) {
          activity().seenDebug = true;
          if (activity().committed) s.done = true;
        }
        run();
        renderVisual();
        renderActivity();
        renderControls();
        renderWorkbench();
        renderNav();
        write();
        $('debug')?.focus({ preventScroll: true });
      });
    for (const id of ['depth', 'weighted', 'coalesce', 'method', 'split']) {
      const field = $(id);
      if (!field) continue;
      field.addEventListener('change', () => {
        const before = { ...s.settings };
        const val = field.type === 'checkbox' ? field.checked : field.value;
        s.settings = { ...before, [id]: id === 'depth' ? (val === '' ? undefined : Number(val)) : val };
        try {
          run();
        } catch (e) {
          s.settings = before;
          error = e.message;
        }
        renderControls();
        renderVisual();
        renderWorkbench();
        write();
        $(id)?.focus({ preventScroll: true });
      });
    }
  }
  function table(headers, rows, caption) {
    return (
      '<div class="table-scroll"><table>' +
      tag('caption', '', caption) +
      '<thead><tr>' +
      headers.map((h) => tag('th', 'scope="col"', h)).join('') +
      '</tr></thead><tbody>' +
      rows.map((row) => '<tr>' + row.map((cell) => tag('td', '', cell)).join('') + '</tr>').join('') +
      '</tbody></table></div>'
    );
  }
  const ink = ['#dce9d6', '#f5e1bd', '#dfe9ed', '#ebe1ec'];
  function frameState() {
    const stack = new Set(),
      colors = new Map(),
      spills = new Set();
    for (const e of result.trace.slice(0, step)) {
      if (e.kind === 'potential' || e.kind === 'simplify') stack.add(e.node);
      else if (e.kind === 'spill' || e.kind === 'evict') {
        stack.delete(e.node);
        colors.delete(e.node);
        spills.add(e.node);
      } else {
        stack.delete(e.node);
        colors.set(e.node, e.color);
      }
    }
    return { stack, colors, spills };
  }
  function graphMarkup() {
    const { stack, colors, spills } = frameState(),
      nodes = result.nodes;
    // A ring keeps labels separate in a compact, deterministic arrangement.
    const wide = 420,
      h = Math.max(190, Math.ceil(nodes.length / 12) * 170);
    const coords = nodes.map((_, i) => {
      const phase = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
      return [
        wide / 2 + Math.cos(phase) * (nodes.length === 1 ? 0 : 145),
        h / 2 + Math.sin(phase) * (nodes.length === 1 ? 0 : h / 2 - 26),
      ];
    });
    const positions = new Map(nodes.map((n, i) => [n, coords[i]]));
    const lines = result.edges
      .map(([a, b]) => {
        const [x1, y1] = positions.get(a),
          [x2, y2] = positions.get(b);
        const hot = selected === a || selected === b;
        return (
          '<line x1="' +
          x1 +
          '" y1="' +
          y1 +
          '" x2="' +
          x2 +
          '" y2="' +
          y2 +
          '" stroke="' +
          (hot ? '#995737' : '#9ca594') +
          '" stroke-width="' +
          (hot ? 2.8 : 1.5) +
          '" opacity="' +
          (stack.has(a) || stack.has(b) ? 0.23 : 1) +
          '"/>'
        );
      })
      .join('');
    const dots = nodes
      .map((n, i) => {
        const [x, y] = coords[i],
          color = colors.get(n),
          spilled = spills.has(n);
        const label = n.length > 12 ? n.slice(0, 10) + '…' : n;
        const w = Math.min(110, Math.max(43, label.length * 7 + 18));
        const status = stack.has(n)
          ? 'stack'
          : spilled
            ? 'MEM'
            : color !== undefined
              ? 'R' + (color + 1)
              : '·';
        return (
          '<g role="button" tabindex="0" aria-pressed="' +
          (selected === n) +
          '" aria-label="' +
          escape(n + ' · ' + status) +
          '" data-node="' +
          escape(n) +
          '" transform="translate(' +
          x +
          ' ' +
          y +
          ')"><title>' +
          escape(n + ' · ' + status) +
          '</title><rect x="' +
          -w / 2 +
          '" y="-19" width="' +
          w +
          '" height="38" rx="9" fill="' +
          (spilled ? '#f4d7ca' : ink[color] || '#f5f4e9') +
          '" stroke="' +
          (selected === n ? '#1C1917' : spilled ? '#9a4829' : '#7c8975') +
          '" stroke-width="' +
          (selected === n ? 2.7 : 1.3) +
          '" ' +
          (stack.has(n) ? 'stroke-dasharray="3 3"' : '') +
          '/><text text-anchor="middle" y="-1" font-family="monospace" font-size="12" fill="#243024">' +
          escape(label) +
          '</text><text text-anchor="middle" y="12" font-family="monospace" font-size="9" fill="#4a5346">' +
          status +
          '</text></g>'
        );
      })
      .join('');
    return (
      '<div class="graph-grid"><svg class="graph-svg" viewBox="0 0 ' +
      wide +
      ' ' +
      h +
      '" aria-label="Interference graph, ' +
      nodes.length +
      ' names and ' +
      result.edges.length +
      ' conflicts"><desc>Choose a dot to read its neighbors. A line means two values need separate registers.</desc>' +
      lines +
      dots +
      '</svg><div class="key"><b class="eyebrow">Key</b>' +
      ink.map((_, i) => '<div><i class="swatch r' + i + '"></i>R' + (i + 1) + '</div>').join('') +
      '<div><i class="swatch mem"></i>Memory</div></div></div>'
    );
  }
  function graphInfo() {
    if (!selected) return 'Choose a dot to see which other names need a different register.';
    const neighbors = result.edges
      .filter((e) => e.includes(selected))
      .map((e) => e.find((n) => n !== selected));
    return (
      selected +
      ' · ' +
      neighbors.length +
      (neighbors.length === 1 ? ' neighbor' : ' neighbors') +
      (neighbors.length ? ' · ' + neighbors.join(', ') : '')
    );
  }
  function showGraph() {
    const e = result.trace[step - 1];
    const stage = {
      potential: 'Possible spill',
      simplify: 'Simplify',
      select: 'Select',
      spill: 'Spill',
      scan: 'Scan',
      evict: 'Evict to memory',
    };
    const moveLines = result.moves.decisions.map((m) => [
      m.source + ' → ' + m.dest,
      m.accepted ? 'Joined' : 'Separate',
      m.reason,
    ]);
    let add = '';
    if (lesson === 6)
      add = table(
        ['Copy', 'Names', 'Decision'],
        moveLines,
        'Copy instructions left: ' + result.moves.remaining + ' · removed: ' + result.moves.eliminated,
      );
    if (lesson === 7)
      add =
        tag(
          'p',
          'class="mode-help compare-work"',
          'On this program, coloring removes ' +
            result.nodes.length +
            ' names and restores them against ' +
            result.edges.length +
            ' conflict lines. The scan visits ' +
            result.intervals.length +
            ' sorted interval starts and tracks the registers still busy. Compare the memory trips when you switch methods.',
        ) +
        table(
          ['Name', 'First position', 'Last position'],
          result.intervals.map((i) => [i.node, i.start, i.end]),
          'Scan intervals · even positions read inputs, odd positions write results.',
        );
    const traceStepper =
      lesson === 3
        ? ''
        : '<div class="trace-control"><b>Allocation steps</b><div class="trace-buttons"><button class="small-button" id="restart">Start</button><button class="small-button" id="back" aria-label="Previous allocation step" ' +
          (!step ? 'disabled' : '') +
          '>←</button><span>' +
          step +
          ' / ' +
          result.trace.length +
          '</span><button class="small-button" id="forward" aria-label="Next allocation step" ' +
          (step === result.trace.length ? 'disabled' : '') +
          '>→</button></div></div>' +
          tag(
            'p',
            'class="trace-detail" aria-live="polite"',
            e
              ? stage[e.kind] + ' · ' + e.node + ' · ' + e.detail
              : 'Start with all names present. Step forward to watch the allocator work.',
          ) +
          ((state().settings?.method || 'color') === 'color'
            ? tag('div', 'class="stack"', 'Stack (last on the right) · ' + (e?.stack.join(' → ') || 'empty'))
            : '');
    return (
      '<p class="mode-help">Each dot is a value. A line means its two ends need different registers.</p>' +
      graphMarkup() +
      tag('p', 'class="graph-detail" id="graph-detail" aria-live="polite"', graphInfo()) +
      traceStepper +
      add
    );
  }
  function showLive() {
    const joined = (xs) => xs.join(', ') || '∅';
    return (
      '<p class="mode-help">USE lists reads. DEF lists writes. LIVE_IN names the values still needed before a line runs, and LIVE_OUT the values needed after it. ∅ means empty.</p>' +
      table(
        ['Block / instruction', 'USE', 'DEF', 'LIVE_IN', 'LIVE_OUT'],
        result.rows.map((r) => [
          r.block + ' · ' + r.text,
          ...[r.use, r.def, r.liveIn, r.liveOut].map(joined),
        ]),
        'Liveness table · ' +
          result.iterations +
          ' whole-program passes, including the final unchanged pass.',
      ) +
      '<details><summary>Block boundaries and possible next blocks</summary>' +
      table(
        ['Block', 'Next', 'USE', 'DEF', 'LIVE_IN', 'LIVE_OUT'],
        result.blocks.map((b) => [
          b.name,
          ...[b.successors, b.use, b.def, b.liveIn, b.liveOut].map(joined),
        ]),
        'Block USE includes reads before the first local definition.',
      ) +
      '</details>'
    );
  }
  function showTraffic() {
    const t = result.traffic;
    let compare = '';
    if (lesson === 1 && activity().seenDebug) {
      const base = analyze(fixtureForLesson(1), options()).traffic.total;
      compare = tag(
        'p',
        'class="status-note"',
        'Original loop: ' +
          base +
          ' trips. Current program: ' +
          t.total +
          ' trips (' +
          (base ? (t.total / base).toFixed(2) : '0') +
          '×).',
      );
    }
    return (
      compare +
      table(
        ['Block', 'Visits', 'Reads', 'Writes', 'Total'],
        Object.entries(t.byBlock).map(([n, v]) => [n, v.visits, v.loads, v.stores, v.total]),
        'Memory trips by block. Visits are modeled as 10 raised to the loop depth.',
      ) +
      (lesson === 5
        ? table(
            ['Name', 'Spill cost'],
            Object.entries(result.costs),
            'Costs used when choosing a spill candidate. The allocator divides each cost by the current neighbor count.',
          )
        : '') +
      (t.events.length
        ? table(
            ['Instruction', 'Spilled reads', 'Spilled writes', 'Reads', 'Writes'],
            t.events.map((e) => [
              e.block + ' · ' + e.text,
              e.reads.join(', ') || '—',
              e.writes.join(', ') || '—',
              e.loads,
              e.stores,
            ]),
            'Every charged operation. Explicit slot reads and writes count even when no value spills.',
          )
        : '<p class="status-note">This run needs no memory reads or writes.</p>')
    );
  }
  function showSource() {
    const writable = freeEdit(),
      draft = state().drafts?.[variant()] ?? source();
    const translated = state().settings?.split
      ? '<details open><summary>Program after the split</summary>' +
        tag(
          'pre',
          '',
          result.blocks
            .map(
              (b) =>
                b.name +
                ' [' +
                b.depth +
                '] -> ' +
                b.successors.join(', ') +
                '\n' +
                b.instructions.map((i) => '  ' + i.text).join('\n'),
            )
            .join('\n'),
        ) +
        '</details>'
      : '';
    return (
      '<label for="editor" class="mode-help">Instructions the compiler uses internally (IR). ' +
      (writable
        ? 'Edit the program and run it to update all four views.'
        : 'The starter program stays fixed for this prediction.') +
      '</label>' +
      '<textarea id="editor" spellcheck="false" autocomplete="off" class="editor" ' +
      (writable ? '' : 'readonly') +
      '>' +
      escape(draft) +
      '</textarea>' +
      (writable
        ? '<div class="editor-actions"><button class="primary" id="compile">Run program →</button><button class="secondary" id="restore">Restore example</button><span role="status" id="edit-state">' +
          (draft !== source() ? 'Draft differs from the running program. Run to apply it.' : '') +
          '</span></div>'
        : '') +
      translated +
      '<details><summary>Instruction guide</summary><p>A heading names a block, its loop depth in brackets, then possible next blocks after the arrow. The first block is the entry. A block can point back to itself.</p><pre>entry [0] -> loop\n  a = input\nloop [1] -> loop, exit\n  a = add a 1\nexit [0] ->\n  return a</pre><p>Use input or const for a new number. add, sub, mul and xor take two inputs. mov copies one value. use reads the listed names. loadslot reads a named memory slot and storeslot writes it. A name read at entry can be a program input.</p></details>'
    );
  }
  function renderWorkbench() {
    const v = currentView(),
      open = proofOpen(),
      show = v === 'source' || open;
    $('tabs').innerHTML = Object.entries(viewNames)
      .map(([id, t]) =>
        tag(
          'button',
          'role="tab" id="tab-' +
            id +
            '" aria-controls="lab-panel" aria-selected="' +
            (v === id) +
            '" tabindex="' +
            (v === id ? '0' : '-1') +
            '" data-view="' +
            id +
            '"',
          t,
        ),
      )
      .join('');
    $('lab-panel').setAttribute('aria-labelledby', 'tab-' + v);
    $('lab-panel').innerHTML =
      (error ? tag('p', 'class="error" role="alert"', error) : '') +
      (show
        ? { graph: showGraph, live: showLive, source: showSource, traffic: showTraffic }[v]()
        : '<p class="status-note">' +
          (lesson === 8
            ? 'The measured results open after you run a repair. You can inspect the original program now.'
            : 'Record a prediction above to inspect the measured result. The program is available now.') +
          '</p>') +
      (open
        ? '<div class="metrics" aria-label="Live memory-traffic counter">' +
          [
            [result.traffic.loads, 'Loads (reads)'],
            [result.traffic.stores, 'Stores (writes)'],
            [result.traffic.total, 'Memory trips'],
          ]
            .map(
              ([n, k]) => '<div class="metric"><strong>' + n + '</strong><span>' + k + '</span></div>',
            )
            .join('') +
          '</div>' +
          tag('p', 'class="spill-list"', 'Spilled values · ' + (result.spills.join(', ') || 'none'))
        : '');
    for (const b of $('tabs').children) {
      b.addEventListener('click', () => {
        state().tab = b.dataset.view;
        renderWorkbench();
        $('tab-' + state().tab).focus({ preventScroll: true });
        write();
      });
      b.addEventListener('keydown', (e) => {
        const ids = Object.keys(viewNames);
        if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) {
          e.preventDefault();
          const pos = ids.indexOf(b.dataset.view);
          const next =
            e.key === 'Home' ? 0 : e.key === 'End' ? 3 : (pos + (e.key === 'ArrowRight' ? 1 : 3)) % 4;
          $('tab-' + ids[next]).click();
        }
      });
    }
    if ($('editor'))
      $('editor').addEventListener('input', () => {
        (state().drafts ||= {})[variant()] = $('editor').value;
        if ($('edit-state')) $('edit-state').textContent = 'Edits waiting to run';
        write();
      });
    if ($('compile'))
      $('compile').addEventListener('click', () => {
        const text = $('editor').value;
        try {
          const output = analyze(text, options());
          const previous = source();
          const history = (state().programRuns ||= []);
          if (text !== previous)
            history.push({
              time: new Date().toISOString(),
              variant: variant(),
              previous,
              source: text,
              settings: { ...state().settings },
              traffic: output.traffic.total,
            });
          (state().sources ||= {})[variant()] = text;
          result = output;
          step = result.trace.length;
          error = '';
          selected = null;
          renderVisual();
          renderControls();
          renderWorkbench();
          $('edit-state').textContent = 'Program ran. All views updated.';
          write();
          $('compile').focus({ preventScroll: true });
        } catch (e) {
          error = e.message + ' The counter still shows the last successful run.';
          renderWorkbench();
          $('editor').focus({ preventScroll: true });
        }
      });
    if ($('restore'))
      $('restore').addEventListener('click', () => {
        if (state().sources) delete state().sources[variant()];
        if (state().drafts) delete state().drafts[variant()];
        run();
        renderVisual();
        renderControls();
        renderWorkbench();
        write();
        $('restore').focus({ preventScroll: true });
      });
    for (const [id, delta] of [
      ['restart', 0],
      ['back', -1],
      ['forward', 1],
    ])
      if ($(id))
        $(id).addEventListener('click', () => {
          step = delta ? Math.max(0, Math.min(step + delta, result.trace.length)) : 0;
          renderWorkbench();
          ($(id).disabled ? $(id === 'forward' ? 'back' : 'forward') : $(id)).focus({
            preventScroll: true,
          });
        });
    document.querySelectorAll('[data-node]').forEach((dot) => {
      const choose = () => {
        selected = selected === dot.dataset.node ? null : dot.dataset.node;
        renderWorkbench();
        [...document.querySelectorAll('[data-node]')]
          .find((n) => n.dataset.node === dot.dataset.node)
          ?.focus({ preventScroll: true });
      };
      dot.addEventListener('click', choose);
      dot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          choose();
        }
      });
    });
  }
  const svgNS = 'http://www.w3.org/2000/svg';
  const svgEl = (kind, attrs = {}, text) => {
    const n = document.createElementNS(svgNS, kind);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text !== undefined) n.textContent = text;
    return n;
  };
  function workedDiagram(num) {
    const pic = svgEl('svg', {
      viewBox: '0 0 640 150',
      role: 'img',
      'aria-label': 'Worked example diagram for lesson ' + num,
    });
    if (num === 1) {
      pic.append(
        svgEl('text', { x: 18, y: 24, class: 'lbl' }, '4 Registers on Chip vs. 5 Live Variables in a 10-Lap Loop'),
        svgEl('rect', { x: 18, y: 38, width: 292, height: 64, rx: 5, fill: '#e9eee4', stroke: '#284f3b' }),
        svgEl('text', { x: 30, y: 62, class: 'lbl ok' }, '4 vars -> R1..R4 (0 spills)'),
        svgEl('text', { x: 30, y: 86, class: 'lbl mono' }, '2 explicit trips/lap x 10 = 20 trips'),
        svgEl('rect', { x: 330, y: 38, width: 292, height: 64, rx: 5, fill: '#fdf2f0', stroke: '#9a4829' }),
        svgEl('text', { x: 342, y: 62, class: 'lbl bad' }, '5 vars (+debug) -> 2 spills/lap'),
        svgEl('text', { x: 342, y: 86, class: 'lbl mono' }, '6 trips/lap x 10 = 60 trips (3x!)'),
        svgEl('text', { x: 18, y: 132, class: 'lbl muted' }, 'Each spilled value pays 1 store (write) + 1 load (read) on every loop visit.'),
      );
    } else if (num === 2) {
      pic.append(
        svgEl('text', { x: 18, y: 24, class: 'lbl' }, 'Backward Liveness: LIVE_IN = USE U (LIVE_OUT - DEF)'),
        svgEl('rect', { x: 18, y: 40, width: 184, height: 58, rx: 5, fill: '#fffdfa', stroke: '#284f3b' }),
        svgEl('text', { x: 110, y: 64, 'text-anchor': 'middle', class: 'lbl mono' }, 'count = add count step'),
        svgEl('text', { x: 110, y: 84, 'text-anchor': 'middle', class: 'lbl ok' }, 'USE={count,step} DEF={count}'),
        svgEl('line', { x1: 202, y1: 69, x2: 246, y2: 69, stroke: '#1c1917', 'stroke-width': 2 }),
        svgEl('rect', { x: 248, y: 40, width: 174, height: 58, rx: 5, fill: '#e9eee4', stroke: '#284f3b' }),
        svgEl('text', { x: 335, y: 64, 'text-anchor': 'middle', class: 'lbl ok' }, 'LIVE_OUT = {count,step}'),
        svgEl('text', { x: 335, y: 84, 'text-anchor': 'middle', class: 'lbl muted' }, 'union of next blocks'),
        svgEl('rect', { x: 440, y: 40, width: 182, height: 58, rx: 5, fill: '#eef4ff', stroke: '#2b4c7e' }),
        svgEl('text', { x: 531, y: 64, 'text-anchor': 'middle', class: 'lbl cobalt' }, 'LIVE_IN = {count,step}'),
        svgEl('text', { x: 531, y: 84, 'text-anchor': 'middle', class: 'lbl muted' }, 'fixed point reached'),
        svgEl('text', { x: 18, y: 130, class: 'lbl muted' }, 'Repeat backward passes until a full sweep adds zero new names.'),
      );
    } else if (num === 3) {
      pic.append(
        svgEl('text', { x: 18, y: 24, class: 'lbl' }, 'sum = add left right; return sum  (Who overlaps?)'),
        svgEl('circle', { cx: 110, cy: 76, r: 22, fill: '#dce9d6', stroke: '#284f3b', 'stroke-width': 2 }),
        svgEl('text', { x: 110, y: 81, 'text-anchor': 'middle', class: 'lbl mono' }, 'left'),
        svgEl('line', { x1: 132, y1: 76, x2: 268, y2: 76, stroke: '#9a4829', 'stroke-width': 3 }),
        svgEl('circle', { cx: 290, cy: 76, r: 22, fill: '#f5e1bd', stroke: '#284f3b', 'stroke-width': 2 }),
        svgEl('text', { x: 290, y: 81, 'text-anchor': 'middle', class: 'lbl mono' }, 'right'),
        svgEl('circle', { cx: 470, cy: 76, r: 22, fill: '#dce9d6', stroke: '#284f3b', 'stroke-width': 2 }),
        svgEl('text', { x: 470, y: 81, 'text-anchor': 'middle', class: 'lbl mono' }, 'sum'),
        svgEl('text', { x: 200, y: 64, 'text-anchor': 'middle', class: 'lbl bad' }, 'conflict!'),
        svgEl('text', { x: 470, y: 120, 'text-anchor': 'middle', class: 'lbl ok' }, 'no edges: reuses R1'),
      );
    } else if (num === 4) {
      pic.append(
        svgEl('text', { x: 18, y: 24, class: 'lbl' }, 'Chaitin Optimistic Coloring: Possible Spill -> Stack -> Reuse Color'),
        svgEl('rect', { x: 18, y: 40, width: 190, height: 64, rx: 5, fill: '#fdf2f0', stroke: '#9a4829' }),
        svgEl('text', { x: 113, y: 64, 'text-anchor': 'middle', class: 'lbl bad' }, '1. Simplify'),
        svgEl('text', { x: 113, y: 86, 'text-anchor': 'middle', class: 'lbl mono' }, 'Mark a (deg 4) -> stack'),
        svgEl('rect', { x: 224, y: 40, width: 192, height: 64, rx: 5, fill: '#eef4ff', stroke: '#2b4c7e' }),
        svgEl('text', { x: 320, y: 64, 'text-anchor': 'middle', class: 'lbl cobalt' }, '2. Unwind'),
        svgEl('text', { x: 320, y: 86, 'text-anchor': 'middle', class: 'lbl mono' }, '2 neighbors share R1'),
        svgEl('rect', { x: 432, y: 40, width: 190, height: 64, rx: 5, fill: '#e9eee4', stroke: '#284f3b' }),
        svgEl('text', { x: 527, y: 64, 'text-anchor': 'middle', class: 'lbl ok' }, '3. Select a'),
        svgEl('text', { x: 527, y: 86, 'text-anchor': 'middle', class: 'lbl mono' }, 'Gets free R4 (0 spills!)'),
        svgEl('text', { x: 18, y: 134, class: 'lbl muted' }, 'Only 3 distinct colors touch a on return, leaving the 4th register free.'),
      );
    } else if (num === 5) {
      pic.append(
        svgEl('text', { x: 18, y: 24, class: 'lbl' }, 'Spill Cost Weighting = Accesses x 10^(Loop Depth)'),
        svgEl('rect', { x: 18, y: 42, width: 288, height: 56, rx: 5, fill: '#e9eee4', stroke: '#284f3b' }),
        svgEl('text', { x: 32, y: 66, class: 'lbl ok' }, 'receipt (depth 0): 4 x 1 = 4 trips'),
        svgEl('text', { x: 32, y: 86, class: 'lbl muted' }, 'Cheap to spill outside loop'),
        svgEl('rect', { x: 334, y: 42, width: 288, height: 56, rx: 5, fill: '#fdf2f0', stroke: '#9a4829' }),
        svgEl('text', { x: 348, y: 66, class: 'lbl bad' }, 'a (depth 1): 2 x 10 = 20 trips'),
        svgEl('text', { x: 348, y: 86, class: 'lbl muted' }, 'Keep inside R1..R4!'),
        svgEl('text', { x: 18, y: 130, class: 'lbl muted' }, 'Weighted score picks receipt -> saves 16 memory trips.'),
      );
    } else if (num === 6) {
      pic.append(
        svgEl('text', { x: 18, y: 24, class: 'lbl' }, 'Briggs Coalesce Guard (K = 4): Count Crowded Neighbors (deg >= 4)'),
        svgEl('rect', { x: 18, y: 42, width: 290, height: 60, rx: 5, fill: '#fdf2f0', stroke: '#9a4829' }),
        svgEl('text', { x: 30, y: 66, class: 'lbl bad' }, 'kept = mov seed (4 crowded)'),
        svgEl('text', { x: 30, y: 88, class: 'lbl mono' }, '4 >= K -> Decline join (safe)'),
        svgEl('rect', { x: 332, y: 42, width: 290, height: 60, rx: 5, fill: '#e9eee4', stroke: '#284f3b' }),
        svgEl('text', { x: 344, y: 66, class: 'lbl ok' }, 'final = mov kept (< 4 crowded)'),
        svgEl('text', { x: 344, y: 88, class: 'lbl mono' }, 'Pass -> Erase mov, 0 spills'),
        svgEl('text', { x: 18, y: 134, class: 'lbl muted' }, 'Forcing the unsafe join turns a 4-color graph into a spill on a.'),
      );
    } else if (num === 7) {
      pic.append(
        svgEl('text', { x: 18, y: 24, class: 'lbl' }, 'Single Span [first..last] vs. Graph Coloring & SSA Names'),
        svgEl('rect', { x: 18, y: 44, width: 590, height: 24, rx: 4, fill: '#fdf2f0', stroke: '#9a4829' }),
        svgEl('text', { x: 313, y: 61, 'text-anchor': 'middle', class: 'lbl bad' }, 'Linear scan: one span for tag covers the idle gap -> evicts tag!'),
        svgEl('rect', { x: 18, y: 80, width: 120, height: 24, rx: 4, fill: '#e9eee4', stroke: '#284f3b' }),
        svgEl('text', { x: 78, y: 97, 'text-anchor': 'middle', class: 'lbl ok' }, 'tag1'),
        svgEl('rect', { x: 158, y: 80, width: 310, height: 24, rx: 4, fill: '#eef4ff', stroke: '#2b4c7e' }),
        svgEl('text', { x: 313, y: 97, 'text-anchor': 'middle', class: 'lbl cobalt' }, 'a, b, c, d use all 4 registers (0 spills!)'),
        svgEl('rect', { x: 488, y: 80, width: 120, height: 24, rx: 4, fill: '#e9eee4', stroke: '#284f3b' }),
        svgEl('text', { x: 548, y: 97, 'text-anchor': 'middle', class: 'lbl ok' }, 'tag2'),
        svgEl('text', { x: 18, y: 134, class: 'lbl muted' }, 'Graph coloring (or SSA tag1/tag2) sees the gap and keeps all 0 spills.'),
      );
    } else {
      pic.append(
        svgEl('text', { x: 18, y: 24, class: 'lbl' }, 'Live-Range Splitting: Trade 2 Outer Boundary Trips for 0 Loop Spills'),
        svgEl('rect', { x: 18, y: 42, width: 135, height: 56, rx: 5, fill: '#e9eee4', stroke: '#284f3b' }),
        svgEl('text', { x: 85, y: 66, 'text-anchor': 'middle', class: 'lbl ok' }, 'Before mix'),
        svgEl('text', { x: 85, y: 86, 'text-anchor': 'middle', class: 'lbl mono' }, '1 store ticket'),
        svgEl('rect', { x: 175, y: 42, width: 290, height: 56, rx: 5, fill: '#eef4ff', stroke: '#2b4c7e' }),
        svgEl('text', { x: 320, y: 66, 'text-anchor': 'middle', class: 'lbl cobalt' }, 'mix x 10 (R1..R4 free!)'),
        svgEl('text', { x: 320, y: 86, 'text-anchor': 'middle', class: 'lbl ok' }, 'red, blue, green, amber = 0 spills'),
        svgEl('rect', { x: 487, y: 42, width: 135, height: 56, rx: 5, fill: '#e9eee4', stroke: '#284f3b' }),
        svgEl('text', { x: 554, y: 66, 'text-anchor': 'middle', class: 'lbl ok' }, 'After mix'),
        svgEl('text', { x: 554, y: 86, 'text-anchor': 'middle', class: 'lbl mono' }, '1 load ticket'),
        svgEl('text', { x: 18, y: 130, class: 'lbl ok' }, '20 inner-loop trips drop to just 2 boundary trips (90% reduction).'),
      );
    }
    return pic;
  }

  let startVars = 4,
    startLaps = 10;
  function drawStartPrimer() {
    const names = ['sample', 'total', 'head', 'mask', 'debug', 'bonus'].slice(0, startVars);
    const inReg = names.slice(0, 4);
    const spilled = names.slice(4);
    const tripsPerLap = spilled.length * 2;
    const totalTrips = tripsPerLap * startLaps;
    $('var-count-btns').innerHTML = [3, 4, 5, 6]
      .map(
        (k) =>
          '<button type="button" class="primer-btn" data-vars="' +
          k +
          '" aria-pressed="' +
          (k === startVars) +
          '">' +
          k +
          ' active variables</button>',
      )
      .join('');
    $('lap-count-btns').innerHTML = [1, 10, 100]
      .map(
        (l) =>
          '<button type="button" class="primer-btn" data-laps="' +
          l +
          '" aria-pressed="' +
          (l === startLaps) +
          '">' +
          (l === 1 ? '1 run (outside loop)' : l + '-lap loop') +
          '</button>',
      )
      .join('');
    $('desk-slots').innerHTML = [0, 1, 2, 3]
      .map(
        (i) =>
          '<div class="desk-slot"><small>Register R' +
          (i + 1) +
          ' (1 cycle)</small><strong>' +
          (inReg[i] || '— free —') +
          '</strong></div>',
      )
      .join('');
    const wh = $('warehouse-readout');
    wh.className = 'warehouse-box ' + (spilled.length ? '' : 'clean');
    wh.innerHTML = spilled.length
      ? '<strong>Warehouse (RAM) Spill:</strong> <code>' +
        spilled.join(', ') +
        '</code> cannot fit on the 4-slot desk! Each spilled variable costs 1 store + 1 load per lap = <b>' +
        tripsPerLap +
        ' trips/lap × ' +
        startLaps +
        ' = ' +
        totalTrips +
        ' slow RAM trips</b>.'
      : '<strong>Zero Spills:</strong> All ' +
        startVars +
        ' active variables fit inside <code>R1–R4</code>! <b>0 slow RAM trips</b> across ' +
        startLaps +
        (startLaps === 1 ? ' run.' : ' loop laps.');
    const pic = svgEl('svg', {
      viewBox: '0 0 640 120',
      role: 'img',
      'aria-label': 'CPU register capacity vs spilled RAM trips',
    });
    const maxTrips = 400;
    const barW = Math.min(240, Math.round((totalTrips / maxTrips) * 240));
    pic.append(
      svgEl('text', { x: 16, y: 26, class: 'lbl' }, 'CPU Desk Speed (4 slots @ 1 cycle) vs. Extra RAM Spill Trips'),
      svgEl('rect', { x: 16, y: 42, width: 120, height: 22, rx: 4, fill: '#284f3b' }),
      svgEl('text', { x: 146, y: 58, class: 'lbl ok' }, 'Register ops: 1 cycle each'),
      svgEl('rect', { x: 16, y: 76, width: Math.max(8, barW), height: 22, rx: 4, fill: spilled.length ? '#9a4829' : '#d6d5cb' }),
      svgEl('text', { x: 24 + Math.max(8, barW), y: 92, class: spilled.length ? 'lbl bad' : 'lbl muted' }, totalTrips + ' slow RAM trips (~100x slower each)'),
    );
    $('primer-svg-host').replaceChildren(pic);
  }

  function renderStartHere(scroll = false) {
    renderNav();
    $('start-here-view').hidden = false;
    $('lesson-view').hidden = true;
    const host = $('start-here-view');
    host.innerHTML =
      '<div class="lesson-meta"><span class="eyebrow">00 · Start Here</span><span aria-hidden="true" class="tiny-line"></span><span class="lesson-kind">3-Minute Visual Primer</span></div>' +
      '<h2>' +
      escape(startHere.title) +
      '</h2>' +
      '<p class="lesson-intro">' +
      escape(startHere.subtitle) +
      '</p>' +
      '<section class="primer-section">' +
      '<span class="primer-kicker">Part 1 · CPU Desk vs. Warehouse (RAM)</span>' +
      '<h3>Why Can’t Your CPU Just Do Math Directly in RAM?</h3>' +
      '<p>Inside every C, Rust, Go, and JavaScript JIT program, your code creates dozens of local variables. Yet the processor can only perform math on values sitting right on the chip inside a tiny handful of ultra-fast 1-cycle slots called <strong>registers</strong> (think of a 4-slot workbench desk: <code>R1</code>, <code>R2</code>, <code>R3</code>, <code>R4</code>).</p>' +
      '<p>Main memory (<strong>RAM</strong>) is like a giant warehouse across town—100× slower to reach. Whenever more than 4 variables are needed at the same moment, the compiler’s <strong>register allocator</strong> must <strong>spill</strong> an extra variable out to RAM (one slow write) and haul it back later (one slow read).</p>' +
      '<div class="primer-grid">' +
      '<div class="primer-card safe"><strong>Fits in R1–R4 (0 Spills)</strong>All variables stay on the 1-cycle CPU desk. Even inside a tight 10-lap or 1,000-lap loop, arithmetic flies at full hardware speed.</div>' +
      '<div class="primer-card danger"><strong>5+ Live Variables (Spilling)</strong>Every extra variable that cannot fit triggers slow warehouse trips. One spilled variable inside a hot loop multiplies into dozens or thousands of wasted RAM trips.</div>' +
      '</div></section>' +
      '<section class="primer-section">' +
      '<span class="primer-kicker">Part 2 · Interactive 4-Register CPU Desk Visualizer</span>' +
      '<h3>Click to Add Active Variables &amp; Watch Warehouse Spills Appear</h3>' +
      '<div class="primer-controls" id="var-count-btns"></div>' +
      '<div class="primer-controls" id="lap-count-btns"></div>' +
      '<div class="desk-grid" id="desk-slots"></div>' +
      '<div id="warehouse-readout" class="warehouse-box"></div>' +
      '<div id="primer-svg-host"></div>' +
      '</section>' +
      '<section class="primer-section">' +
      '<span class="primer-kicker">Part 3 · Plain-English Glossary &amp; Roadmap</span>' +
      '<h3>Six Concepts You Will Master</h3>' +
      '<div class="primer-grid three">' +
      startHere.glossary
        .map(
          (g) =>
            '<div class="primer-card ' +
            g.kind +
            '"><strong>' +
            escape(g.term) +
            '</strong>' +
            escape(g.desc) +
            '</div>',
        )
        .join('') +
      '</div>' +
      '<h3 class="compare-work">Your 8-Lesson Path</h3>' +
      '<div class="primer-grid three">' +
      startHere.acts
        .map(
          (a) =>
            '<div class="primer-card info"><strong>' +
            escape(a.kicker) +
            '</strong><p><b>' +
            escape(a.title) +
            '</b></p><p>' +
            escape(a.desc) +
            '</p></div>',
        )
        .join('') +
      '</div>' +
      '<div class="cta-row"><a class="cta-btn" href="#lesson-1">Start Lesson 1: Watch One Extra Variable Triple Memory Trips →</a></div>' +
      '</section>';

    if (!host.dataset.wired) {
      host.dataset.wired = '1';
      host.addEventListener('click', (e) => {
        const vb = e.target.closest('[data-vars]');
        if (vb) {
          startVars = Number(vb.dataset.vars);
          drawStartPrimer();
        }
        const lb = e.target.closest('[data-laps]');
        if (lb) {
          startLaps = Number(lb.dataset.laps);
          drawStartPrimer();
        }
      });
    }
    drawStartPrimer();
    if (scroll) {
      $('lesson').focus({ preventScroll: true });
      $('lesson').scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }

  let lessonStage = null,
    primerStage = null;
  function syncLessonStage() {
    const box = $('stage3d');
    const show = lesson === 1 && typeof globalThis.mountRegisterAllocator3dStage === 'function';
    box.hidden = !show;
    if (!show) {
      lessonStage?.destroy();
      lessonStage = null;
      return;
    }
    if (!lessonStage) lessonStage = globalThis.mountRegisterAllocator3dStage($('stage3d-host'), { debug: Boolean(state().debug) });
    else lessonStage.update({ debug: Boolean(state().debug) });
  }
  function mountPrimerStage() {
    primerStage?.destroy();
    primerStage = null;
    if (typeof globalThis.mountRegisterAllocator3dStage !== 'function') return;
    const box = document.createElement('section');
    box.className = 'primer-section stage-3d-block';
    const lead = document.createElement('p');
    lead.textContent =
      'Try it in 3D: four registers hold the loop values. Switch on one extra debug value and watch a value get pushed out to memory.';
    const host = document.createElement('div');
    box.append(lead, host);
    $('start-here-view').append(box);
    primerStage = globalThis.mountRegisterAllocator3dStage(host, {});
  }

  function enter(scroll = false) {
    lesson = lessonFromHash();
    if (lesson === 0) {
      renderStartHere(scroll);
      syncLessonStage();
      mountPrimerStage();
      return;
    }
    primerStage?.destroy();
    primerStage = null;
    $('start-here-view').hidden = true;
    $('lesson-view').hidden = false;
    const l = lessons[lesson - 1];
    run();
    renderNav();
    $('lesson-num').textContent = 'Lesson ' + pad(lesson) + ' / 08';
    $('lesson-kind').textContent = kinds[lesson - 1];
    $('lesson-title').textContent = l.heading;
    $('lesson-intro').textContent = l.intro;
    $('teach-area').innerHTML = l.teach || '';
    $('worked-area').innerHTML =
      '<div class="worked-card"><div id="worked-svg-host"></div><div class="worked-title">' +
      escape(l.worked?.title || l.diagramTitle) +
      '</div><ol class="worked-steps">' +
      (l.worked?.steps || []).map((s) => '<li>' + s + '</li>').join('') +
      '</ol><div class="worked-result"><strong>Result:</strong> ' +
      escape(l.worked?.result || l.explanation) +
      '</div></div>';
    $('worked-svg-host').replaceChildren(workedDiagram(lesson));
    $('takeaway-area').innerHTML =
      '<div class="takeaway-box"><h3>Key Takeaway &amp; Next Up</h3><p>' +
      escape(l.takeaway?.summary || l.explanation) +
      '</p><p><strong>Next:</strong> ' +
      escape(l.takeaway?.next || '') +
      '</p></div>';
    renderVisual();
    renderActivity();
    renderControls();
    renderWorkbench();
    $('prev').hidden = false;
    $('prev').textContent = lesson === 1 ? '← Back to Start Here' : '← Previous lesson';
    $('next').textContent = lesson === 8 ? 'Course guide ↗' : 'Next lesson →';
    $('sheet').href = 'lesson-notes.html#lesson-' + lesson;
    if (scroll) {
      $('lesson').focus({ preventScroll: true });
      $('lesson').scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }
  $('open-guide').addEventListener('click', () => $('guide').showModal());
  $('close-guide').addEventListener('click', () => $('guide').close());
  $('guide').addEventListener('click', (e) => {
    if (
      e.target === $('guide') &&
      (e.offsetX < 0 ||
        e.offsetX > $('guide').clientWidth ||
        e.offsetY < 0 ||
        e.offsetY > $('guide').clientHeight)
    )
      $('guide').close();
  });
  $('export').addEventListener('click', () => {
    const link = document.createElement('a'),
      url = URL.createObjectURL(
        new Blob([JSON.stringify({ version: 1, course: document.title, lessons: store }, null, 2)], {
          type: 'application/json',
        }),
      );
    link.href = url;
    link.download = 'register-allocator-lab-record.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $('jump').addEventListener('change', () => {
    location.hash = $('jump').value === '0' ? 'start-here' : 'lesson-' + $('jump').value;
  });
  $('prev').addEventListener('click', () => {
    if (lesson === 1) location.hash = 'start-here';
    else if (lesson > 1) location.hash = 'lesson-' + (lesson - 1);
  });
  $('next').addEventListener('click', () => {
    if (lesson === 8) $('guide').showModal();
    else location.hash = 'lesson-' + (lesson + 1);
  });
  window.addEventListener('hashchange', () => enter(true));
  $('save-status').textContent = storageError;
  $('storage-warning').textContent = storageError;
  enter();
})();
