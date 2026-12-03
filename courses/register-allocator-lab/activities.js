// Each lesson describes the printed example as well as the browser activity.
// Index lessons from zero. render(host, index, context) only replaces host's children.
(function () {
  'use strict';

  const lessons = [
    {
      name: 'One harmless variable',
      shortName: 'One harmless variable',
      heading: 'One harmless variable',
      category: 'Prediction lab',
      intro:
        'Your loop reads a sample and writes a result on each lap. It has four fast places to hold numbers, called registers. You keep one extra number for debugging. Predict how many trips to memory the loop will make.',
      diagramTitle: 'Four places to keep a number',
      example: ['Before the edit', '4 registers', '1 read + 1 write each lap'],
      question: 'Keep the debug value. How much memory traffic do you expect?',
      choices: [
        { id: 'same', label: 'Same: 2 trips per lap' },
        { id: 'double', label: 'Twice: 4 trips per lap' },
        { id: 'triple', label: 'Three times: 6 trips per lap' },
      ],
      answer: 'triple',
      explanation:
        'At the two busy moments, five values need four registers. First mask spills to memory, then step does. Each spill costs a write to memory and a read back. That gives six trips per lap, up from two.',
      diagnose: {
        same: 'The extra number does no arithmetic. Keeping it available still takes a register.',
        double: 'One extra value can displace a different value at each busy point.',
      },
      rule: 'A write to save a value is a spill store. Reading it back is a spill load. Count both, each time the loop runs.',
      tryIt:
        'Switch the debug value off and on. Find the two values sent to memory, then match their stores and loads to the change in the counter.',
    },
    {
      name: 'Liveness analysis',
      shortName: 'Liveness',
      heading: 'Which values must survive?',
      category: 'Liveness analysis',
      intro:
        'A register can be reused once its number has had its last read. Trace one lap backwards to find what the next lap still needs. A value with a read ahead of it, before anyone replaces it, is live.',
      diagramTitle: 'Two values cross into the next lap',
      example: ['count = add count step', 'repeat this line or return count'],
      question: 'Which values must be available just before the addition?',
      choices: [
        { id: 'count', label: 'count only' },
        { id: 'both', label: 'count and step' },
        { id: 'step', label: 'step only' },
      ],
      answer: 'both',
      explanation:
        'The addition reads the old count and step before it writes the new count. Both inputs are live on entry. Another lap can read both again.',
      diagnose: {
        count:
          'Read the right side of the addition. The program needs step even though it never changes here.',
        step: 'The name count appears on both sides. The right side reads its old value.',
      },
      rule: 'USE holds the names a line reads. DEF holds the names it writes. LIVE_OUT joins (∪) the LIVE_IN sets of all possible next blocks. LIVE_IN adds USE to the names left in LIVE_OUT after removing DEF.',
      tryIt:
        'Follow the loop’s arrow back to its own start. Work backwards again when a set changes. Stop when a whole pass adds nothing. This stable answer is the fixed point.',
    },
    {
      name: 'The interference graph',
      shortName: 'Interference',
      heading: 'Who can share a register?',
      category: 'Interference graph',
      intro:
        'An addition reads two numbers, left and right. Both must survive until it starts. Its result, sum, needs a place after it finishes. Draw a line between names that must keep different values at the same time.',
      diagramTitle: 'Two inputs meet at one addition',
      example: ['sum = add left right', 'return sum'],
      question: 'Both inputs have their last read here. Which pair needs a line?',
      choices: [
        { id: 'inputs', label: 'left and right' },
        { id: 'leftsum', label: 'left and sum' },
        { id: 'rightsum', label: 'right and sum' },
      ],
      answer: 'inputs',
      explanation:
        'Left and right need different places just before the addition. Either input can give its place to sum after the read. The lines and names form the interference graph. Each line, or edge, forbids sharing.',
      diagnose: {
        leftsum: 'Left gives up its place once the addition reads it. Sum can take that register.',
        rightsum:
          'Right has its last read before sum needs storage. Follow the two inputs into the addition.',
      },
      rule: 'Add an edge for each pair of different values that must coexist. When a line writes a new value, check what else must survive the write.',
      tryIt:
        'Select left in the graph. Locate its neighbor, then find both names in the same row of the live-value table.',
    },
    {
      name: 'Simplify and select',
      shortName: 'Simplify and select',
      heading: 'Find a place on the way back',
      category: 'Optimistic coloring',
      intro:
        'Give each register a color. Joined dots need different colors. To solve a busy graph, take dots off one at a time and keep them on a stack. You will put the last dot back first.',
      diagramTitle: 'Six dots with four neighbors each',
      example: ['6 dots, 4 colors', 'each dot touches 4 other dots', 'mark a as a possible spill'],
      question: 'Every dot has four neighbors. If you take a off first, must it go to memory?',
      choices: [
        { id: 'always', label: 'Yes, four neighbors block it' },
        { id: 'maybe', label: 'Only if four colors block it' },
        { id: 'none', label: 'No, the first dot is always safe' },
      ],
      answer: 'maybe',
      explanation:
        'Two neighbors can use the same color if they do not touch. When a returns to this graph, its neighbors leave a color free. The first mark was only a possible spill. Zero values end in memory.',
      diagnose: {
        always:
          'Count the different colors a touches when it returns. Two neighbors can have one color.',
        none: 'The first dot can lose its place if all four colors surround it when it returns.',
      },
      rule: 'A dot’s degree counts its remaining neighbors. K is the register count. A dot with degree < K has fewer neighbors than colors, so one color must remain. Simplify takes these dots off and puts them on a stack. If none qualify, mark a possible spill and continue. Select puts dots back in reverse order. Trying a color even for a marked dot is the optimistic step in Chaitin–Briggs coloring.',
      tryIt:
        'Step through the stack. Find the first possible spill, then follow that same dot until it returns. Which of its neighbors share a color?',
    },
    {
      name: 'The price of a spill',
      shortName: 'Spill cost',
      heading: 'Count trips where they happen',
      category: 'Spill cost',
      intro:
        'A receipt must survive ten laps of a loop. It has four reads and writes in total, all outside the loop. A value named a has one write and one read inside each lap. Decide which one should give up its register.',
      diagramTitle: 'Two places to pay for a read',
      example: ['receipt     4 trips outside the loop', 'a           2 trips each lap', '10 laps'],
      question: 'With the same number of neighbors, which value is cheaper to spill?',
      choices: [
        { id: 'outer', label: 'receipt' },
        { id: 'inner', label: 'a' },
        { id: 'tie', label: 'They cost the same' },
      ],
      answer: 'outer',
      explanation:
        'Spilling receipt costs four trips. Spilling a costs 20. A line’s depth counts the loops around it. The weight here is 10 raised to that depth. A line at depth two represents 100 visits.',
      diagnose: {
        inner: 'Each lap needs one write and one read for a. Multiply both trips by ten laps.',
        tie: 'The two values have the same number of neighbors, but their reads run at different frequencies.',
      },
      rule: 'Add weighted reads and writes for each value. Divide by its remaining degree to estimate cost per conflict removed. A cheaper choice can keep a frequently used value in a register.',
      tryIt:
        'Change the loop depth. Compare the spill choice and its traffic with the unweighted choice. A depth is an estimate of visits, so real loop counts can change the decision.',
    },
    {
      name: 'Coalesce a copy',
      shortName: 'Coalescing',
      heading: 'Can one register do both jobs?',
      category: 'Register coalescing',
      intro:
        'A copy moves a number from one name to another. Give the two names one register and the copy can disappear. Call a neighbor crowded when it has at least four neighbors of its own (K = 4 registers). The Briggs check allows a join with fewer than four crowded neighbors.',
      diagramTitle: 'One copy, one proposed join',
      example: [
        'copy destination from source',
        '4 colors available',
        '4 merged neighbors each have at least 4 neighbors',
      ],
      question:
        'Joining seed and kept would give one dot four crowded neighbors. What should the Briggs check do?',
      choices: [
        { id: 'join', label: 'Join the names' },
        { id: 'wait', label: 'Keep the copy for now' },
        { id: 'spill', label: 'Spill the source now' },
      ],
      answer: 'wait',
      explanation:
        'The four crowded neighbors could take all four colors. Keeping the copy leaves two smaller choices. The Briggs check allows a join if fewer than K distinct neighbors of the merged dot have degree at least K.',
      diagnose: {
        join: 'Merging combines both sets of conflicts. Four crowded neighbors could block all four registers.',
        spill:
          'Failure of this check only rules out this guaranteed-safe join. The original names can still receive registers.',
      },
      rule: 'Coalescing gives copy partners one home. Never join partners that conflict. The George check lets one dot join another when each of its crowded neighbors already touches the other dot. Low-degree neighbors can still find room as the stack returns.',
      tryIt:
        'Compare guarded and forced joins. Count copies removed and memory trips separately. In the program, kept = mov seed copies seed into kept. Removing a copy can cost extra trips if the forced join causes a spill.',
    },
    {
      name: 'Linear scan or coloring?',
      shortName: 'Linear scan',
      heading: 'What does a faster pass miss?',
      category: 'Allocator comparison',
      intro:
        'The program reads tag, finishes using it, then writes a new tag much later. Four other values need registers in the gap. Compare two ways to decide whether tag blocks a register there.',
      diagramTitle: 'A gap inside one interval',
      example: ['read tag       use a, b, c, d       replace tag', 'tag is idle between its two values'],
      question: 'A scan keeps one interval from first use to last. Which method can see the gap?',
      choices: [
        { id: 'scan', label: 'Single-interval scan' },
        { id: 'color', label: 'Graph coloring' },
        { id: 'neither', label: 'Neither method' },
      ],
      answer: 'color',
      explanation:
        'Tag has had its last read before the four other values arrive. The graph gives it no edges to those values. This scan treats both values named tag as one interval from first appearance to last and evicts tag. The graph needs zero spill trips.',
      diagnose: {
        scan: 'This scan remembers two endpoints. Those endpoints hide the gap between them.',
        neither:
          'Inspect the live sets in the middle of the program. Tag is absent, so the graph can reuse its register.',
      },
      rule: 'Linear scan sorts intervals, frees those that already ended, and assigns a register at each start. With every register full, it evicts the interval that ends last. A just-in-time compiler (JIT) builds code as the program runs, so time spent allocating matters. Building and simplifying a graph adds work but can reduce the traffic of the resulting code.',
      tryIt:
        'Switch allocators on the same code. Compare the spilled names and load/store totals. These are counts of memory operations. Measuring compile speed would require timing the allocator.',
    },
    {
      name: 'Split the live range',
      shortName: 'Transfer exam',
      heading: 'Repair a loop you have not seen',
      category: 'Transfer exam',
      intro:
        'The mix loop needs registers for red, blue, green and amber. A ticket number must survive all ten laps for a later check. With ticket still in a register, amber spills to memory. Count the cost, then try a repair.',
      diagramTitle: 'A ticket must survive the work',
      example: [
        'before the loop     keep ticket',
        'mix × 10            use red, blue, green, amber',
        'after the loop      read ticket',
      ],
      question:
        'Amber must be saved once and read back once each lap. Over ten laps, how many trips does that add?',
      choices: [
        { id: 'two', label: '2 trips' },
        { id: 'ten', label: '10 trips' },
        { id: 'twenty', label: '20 trips' },
      ],
      answer: 'twenty',
      explanation:
        'Spilling a value read and written in the loop adds trips on each visit. The ticket has a different shape. Its first and last reads enclose many laps in which it does no work.',
      diagnose: {
        two: 'Two trips cover just one lap. Count all ten visits to the mix block.',
        ten: 'Ten counts only one direction. Each saved value also comes back from memory.',
      },
      rule: 'A live range lasts from a value’s definition through its last needed read on a path. Lesson 7’s interval spans its first and last position. Splitting makes smaller ranges. Save the value at one boundary and restore it at the other. Include both trips when comparing repairs.',
      tryIt:
        'Find the save before the loop and the reload after it. Verify that ticket survives the change and compare the full count, including those two boundary trips.',
    },
  ];

  const repairQuestion = 'Which change will keep the ticket and cost fewer than 20 trips?';
  const repairChoices = [
    { id: 'keep', label: 'Keep the same allocation' },
    { id: 'scan', label: 'Use a single-interval scan' },
    { id: 'split', label: 'Save ticket across mix' },
  ];

  // Grade the original exam trace with measured totals from the executed repair.
  function gradeExam({ prediction, repair, baseline, total } = {}) {
    const predictionCorrect = prediction === 'twenty';
    const repairCorrect = repair === 'split' && baseline === 20 && total === 2;
    return { predictionCorrect, repairCorrect, passed: predictionCorrect && repairCorrect };
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function note(host, heading, body, className = 'activity-feedback') {
    const box = el('div', className);
    box.append(el('strong', 'activity-feedback-title', heading), el('p', '', body));
    host.append(box);
  }

  function choiceForm(host, index, stage, prompt, choices, submitLabel, onSubmit, previous) {
    const form = el('form', 'activity-form');
    const set = el('fieldset', 'activity-fieldset');
    const legend = el('legend', 'activity-prompt', prompt);
    const options = el('div', 'activity-choices');
    const submit = el('button', 'activity-submit', submitLabel);
    submit.type = 'submit';
    set.append(legend);
    for (const choice of choices) {
      const label = el('label', 'activity-choice');
      const input = el('input');
      input.type = 'radio';
      input.name = 'choice';
      input.value = choice.id;
      input.id = 'answer-' + index + '-' + stage + '-' + choice.id;
      input.checked = previous === choice.id;
      input.required = true;
      label.append(input, el('span', '', choice.label));
      options.append(label);
    }
    set.append(options);
    form.append(set, submit);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const selected = new FormData(form).get('choice');
      if (choices.some((choice) => choice.id === selected)) onSubmit(selected);
    });
    host.append(form);
  }

  function latest(state, stage) {
    return (state.attempts || []).filter((attempt) => attempt.stage === stage).at(-1);
  }

  // Preserve the question, submitted choice, and evidence available at submission.
  function record(state, lessonIndex, stage, question, choice, label, correct, evidence) {
    const attempt = {
      lessonIndex,
      stage,
      question,
      choice,
      label,
      correct,
      time: new Date().toISOString(),
      evidence: { ...evidence },
      revised: Boolean(latest(state, stage)),
    };
    (state.attempts ||= []).push(attempt);
    return attempt;
  }

  function renderRepair(host, context, lesson, index) {
    const { state } = context;
    const repair = latest(state, 'repair');
    const panel = el('div', 'activity-repair');
    panel.append(el('p', 'activity-kicker', 'Test a repair'));
    const apply = (choice) => {
      let outcome;
      try {
        outcome = context.onRepair?.(choice);
        if (!Number.isFinite(outcome?.baseline) || !Number.isFinite(outcome?.total)) {
          throw Error('The trace did not return a pair of traffic counts.');
        }
      } catch (error) {
        note(panel, 'The repair could not run', error.message);
        return;
      }
      const prediction = latest(state, 'prediction');
      const grade = gradeExam({ prediction: prediction?.choice, repair: choice, ...outcome });
      state.examPassed = grade.passed;
      const label = repairChoices.find((item) => item.id === choice).label;
      const attempt = record(
        state,
        index,
        'repair',
        repairQuestion,
        choice,
        label,
        grade.repairCorrect,
        outcome,
      );
      render(host, index, context);
      context.onCommit?.({ ...attempt, passed: grade.passed });
      host.querySelector('.repair-result')?.focus({ preventScroll: true });
    };
    choiceForm(
      panel,
      index,
      'repair',
      repairQuestion,
      repairChoices,
      'Run this repair',
      apply,
      repair?.choice,
    );
    if (repair) {
      const { baseline, total } = repair.evidence;
      const box = el('div', 'activity-feedback repair-result');
      box.tabIndex = -1;
      const title = repair.correct
        ? 'The repair saves ' + (baseline - total) + ' trips.'
        : 'This run costs ' + total + ' trips.';
      let detail = 'The original loop costs ' + baseline + ' trips. ';
      if (repair.correct) {
        detail +=
          'One store before mix and one load after it pay for the ticket. All four colors now fit during the loop.';
      } else if (repair.choice === 'scan') {
        detail +=
          'The scan spills ticket for its whole range. The later verify loop reloads it on each of 100 visits. Find a way to keep those later reads in a register.';
      } else {
        detail +=
          'Amber still leaves its register on every lap. Find a value that mix can do without for all ten laps.';
      }
      box.append(el('strong', 'activity-feedback-title', title), el('p', '', detail));
      if (repair.correct) box.append(el('p', '', lesson.rule), el('p', '', lesson.tryIt));
      panel.append(box);
    }
    host.append(panel);
  }

  const ruleCases = {
    branch: {
      description:
        'The fork writes x, then takes one of two paths. The left path reads x and y. The right path reads z. Both y and z arrive from the caller.',
      program: 'fork [0] -> left, right\n  x = const\nleft [0] ->\n  use x y\nright [0] ->\n  return z',
      focus: 'fork',
    },
    loop: {
      description:
        'A fresh loop updates seed using pace. The exit returns receipt. Pace and receipt arrive from the caller. Follow the arrow back to mix until the sets stop changing.',
      program:
        'entry [0] -> mix\n  seed = input\nmix [1] -> mix, exit\n  seed = add seed pace\nexit [0] ->\n  return receipt',
      focus: 'mix',
    },
  };

  function sameNames(a, b) {
    return a.length === b.length && a.every((value, i) => value === b[i]);
  }

  // Apply the learner's two selected set operations until the loop closes.
  // Check against the allocator's ordinary liveness analysis on the same IR.
  function runRuleCheck(engine, caseName, join, carry) {
    if (!['all', 'common'].includes(join) || !['subtract', 'include'].includes(carry)) {
      throw Error('Choose an operation for each line.');
    }
    const specimen = ruleCases[caseName];
    if (!specimen) throw Error('Choose the branch or the loop check.');
    const model = engine.analyzeLiveness(engine.parseIR(specimen.program));
    const states = new Map(model.blocks.map((b) => [b.name, { input: [], output: [] }]));
    let changed;
    let passes = 0;
    do {
      changed = false;
      passes++;
      for (let i = model.blocks.length - 1; i >= 0; i--) {
        const block = model.blocks[i];
        const next = block.successors.map((name) => states.get(name).input);
        const everyName = Array.from(new Set(next.flat())).sort();
        const output =
          join === 'all' ? everyName : everyName.filter((n) => next.every((names) => names.includes(n)));
        const remaining =
          carry === 'subtract'
            ? output.filter((n) => !block.def.includes(n))
            : [...output, ...block.def];
        const input = Array.from(new Set([...block.use, ...remaining])).sort();
        const previous = states.get(block.name);
        if (!sameNames(previous.input, input) || !sameNames(previous.output, output)) changed = true;
        states.set(block.name, { input, output });
      }
    } while (changed);

    const focus = model.blocks.find((b) => b.name === specimen.focus);
    const ordered = [focus, ...model.blocks.filter((b) => b !== focus)];
    for (const block of ordered) {
      const computed = states.get(block.name);
      for (const [set, actual, expected] of [
        ['LIVE_OUT', computed.output, block.liveOut],
        ['LIVE_IN', computed.input, block.liveIn],
      ]) {
        if (!sameNames(actual, expected))
          return { ok: false, block: block.name, set, actual, expected, passes };
      }
    }
    return {
      ok: true,
      block: focus.name,
      set: 'LIVE_IN',
      actual: states.get(focus.name).input,
      expected: focus.liveIn,
      passes,
    };
  }

  function selectOperation(form, labelText, name, options, previous) {
    const label = el('label', 'rule-field');
    const select = el('select');
    select.name = name;
    select.required = true;
    select.append(new Option('Choose an operation', ''));
    for (const [value, text] of options) select.append(new Option(text, value));
    select.value = previous || '';
    label.append(el('span', '', labelText), select);
    form.append(label);
    return select;
  }

  function renderRuleBuilder(host, context) {
    const { state } = context;
    const previous = latest(state, 'rule');
    const details = el('details', 'rule-builder');
    details.open = Boolean(previous);
    details.append(el('summary', '', 'Build the backward pass'));
    const panel = el('div', 'rule-form');
    panel.append(
      el(
        'p',
        '',
        'Pick the two operations your pass will run on each block, a group of lines with the same ways out. Test it on a fork, then use it on a fresh loop.',
      ),
    );
    const form = el('form', 'rule-form');
    const join = selectOperation(
      form,
      'To build LIVE_OUT from the next blocks',
      'join',
      [
        ['all', 'Keep any name needed on a path'],
        ['common', 'Keep only names needed on every path'],
      ],
      previous?.evidence.join,
    );
    const carry = selectOperation(
      form,
      'For LIVE_IN, start with LIVE_OUT and',
      'carry',
      [
        ['include', 'Add DEF, then add USE'],
        ['subtract', 'Remove DEF, then add USE'],
      ],
      previous?.evidence.carry,
    );
    const run = el('button', 'small-button', 'Test on the fork');
    run.type = 'submit';
    form.append(run);
    const check = (caseName) => {
      const result = runRuleCheck(globalThis.AllocatorLab, caseName, join.value, carry.value);
      const evidence = { caseName, join: join.value, carry: carry.value, ...result };
      const attempt = record(
        state,
        1,
        'rule',
        'Build LIVE_OUT and LIVE_IN',
        join.value + '/' + carry.value,
        caseName,
        result.ok,
        evidence,
      );
      render(host, 1, context);
      context.onCommit?.(attempt);
      host.querySelector('.rule-result')?.focus({ preventScroll: true });
    };
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      check('branch');
    });
    const example = el('details', 'rule-example');
    example.append(
      el('summary', '', 'Read the fork'),
      el('p', '', ruleCases.branch.description),
      el('pre', 'rule-code', ruleCases.branch.program),
    );
    panel.append(example, form);
    if (previous) {
      const result = previous.evidence;
      const display = (names) => '{' + names.join(', ') + '}';
      const box = el('div', 'rule-result');
      box.tabIndex = -1;
      const summary = result.ok
        ? 'Your sets match on every block.'
        : 'The sets disagree at ' + result.block + '.';
      box.append(
        el('strong', '', summary),
        el(
          'p',
          '',
          result.block +
            ' ' +
            result.set +
            ' · calculated ' +
            display(result.actual) +
            ' · expected ' +
            display(result.expected),
        ),
      );
      if (!result.ok) {
        const clues = {
          branch: {
            LIVE_OUT:
              'A name read on either path must survive the fork. Compare y on the left with z on the right.',
            LIVE_IN:
              'A write replaces the old value. Check whether x needs to arrive at the fork before it writes x.',
          },
          loop: {
            LIVE_OUT:
              'Mix can repeat or exit. Keep what each path needs, including the receipt read at the exit.',
            LIVE_IN:
              'Entry writes seed from scratch, so no older seed needs to arrive. Pace and receipt come from the caller and must arrive.',
          },
        };
        box.append(el('p', '', clues[result.caseName][result.set]));
      }
      if ((result.ok && result.caseName === 'branch') || (!result.ok && result.caseName === 'loop')) {
        box.append(
          el('p', '', ruleCases.loop.description),
          el('pre', 'rule-code', ruleCases.loop.program),
        );
        const fresh = el('button', 'small-button', 'Test this rule on the loop');
        fresh.type = 'button';
        fresh.addEventListener('click', () => {
          if (form.reportValidity()) check('loop');
        });
        box.append(fresh);
      }
      if (result.ok && result.caseName === 'loop') {
        box.append(
          el(
            'p',
            '',
            'Mix needs seed, pace and receipt on entry. Receipt survives every lap because a later path reads it. Your sets settled in ' +
              result.passes +
              ' passes.',
          ),
        );
      }
      panel.append(box);
    }
    details.append(panel);
    host.append(details);
  }

  const graphExercise =
    'entry [0] ->\n  price = input\n  rate = input\n  fee = mul price rate\n  due = add fee price\n  return due';
  const graphPairs = ['price/rate', 'fee/price', 'due/price', 'fee/rate', 'due/rate', 'due/fee'];
  const graphPrompt = 'Which pairs of values need separate registers?';
  const pairLabel = (pair) => pair.split('/').join(' and ');

  function testGraphEdges(engine, selected) {
    const { rows } = engine.analyzeLiveness(engine.parseIR(graphExercise));
    const expected = engine.buildGraph(rows).edges.map((names) => names.join('/'));
    const missing = expected.find((pair) => !selected.includes(pair));
    const extra = selected.find((pair) => !expected.includes(pair));
    if (!missing && !extra) return { ok: true, expected, selected: [...selected] };

    // Every interference in this straight-line example has a simultaneous live witness.
    const pair = extra || missing;
    const [first, second] = pair.split('/');
    const boundary = rows.flatMap((row) => [
      { line: row.line, text: row.text, set: 'LIVE_IN', names: row.liveIn },
      { line: row.line, text: row.text, set: 'LIVE_OUT', names: row.liveOut },
    ]);
    if (!extra) {
      const witness = boundary.find(
        (b) => b.set === 'LIVE_IN' && b.names.includes(first) && b.names.includes(second),
      );
      return { ok: false, kind: 'missing', pair, witness: [witness], expected, selected: [...selected] };
    }

    // On a spurious edge, show both sides of the nearest boundary with disjoint lifetimes.
    const firstUses = boundary.filter((b) => b.names.includes(first));
    const secondUses = boundary.filter((b) => b.names.includes(second));
    const firstEndsEarlier = boundary.indexOf(firstUses.at(-1)) < boundary.indexOf(secondUses[0]);
    const witness = firstEndsEarlier
      ? [firstUses.at(-1), secondUses[0]]
      : [secondUses.at(-1), firstUses[0]];
    return { ok: false, kind: 'extra', pair, witness, expected, selected: [...selected] };
  }

  function renderGraphBuilder(host, context) {
    const { state } = context;
    const previous = latest(state, 'edges');
    const details = el('details', 'rule-builder');
    details.open = Boolean(previous);
    details.append(el('summary', '', 'Build the interference graph'));
    const panel = el('div', 'rule-form');
    panel.append(
      el(
        'p',
        '',
        'A till multiplies price by rate to get a fee. It adds the fee to the price to find the amount due. Draw an edge wherever two values need their own registers at the same time.',
      ),
      el('pre', 'rule-code', graphExercise),
    );
    const form = el('form', 'rule-form');
    const group = el('fieldset', 'activity-fieldset');
    group.append(el('legend', 'activity-prompt', graphPrompt));
    const options = el('div', 'activity-choices');
    for (const pair of graphPairs) {
      const label = el('label', 'activity-choice');
      const checkbox = el('input');
      checkbox.type = 'checkbox';
      checkbox.name = 'edge';
      checkbox.value = pair;
      checkbox.checked = previous?.evidence.selected.includes(pair) || false;
      label.append(checkbox, el('span', '', pairLabel(pair)));
      options.append(label);
    }
    group.append(options);
    const submit = el('button', 'small-button', 'Test my edges');
    submit.type = 'submit';
    form.append(group, submit);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const selected = new FormData(form).getAll('edge');
      const result = testGraphEdges(globalThis.AllocatorLab, selected);
      const attempt = record(
        state,
        2,
        'edges',
        graphPrompt,
        selected.join(','),
        selected.map(pairLabel).join(' / ') || 'No edges',
        result.ok,
        result,
      );
      render(host, 2, context);
      context.onCommit?.(attempt);
      host.querySelector('.graph-check-result')?.focus({ preventScroll: true });
    });
    panel.append(form);
    if (previous) {
      const result = previous.evidence;
      const feedback = el('div', 'rule-result graph-check-result');
      feedback.tabIndex = -1;
      if (result.ok) {
        feedback.append(
          el('strong', '', 'Both edges match the program.'),
          el(
            'p',
            '',
            'Price must survive the multiplication. It needs its own register beside rate before the line and beside fee after it. Due can take a register once the addition has read both inputs.',
          ),
        );
      } else {
        const instruction =
          result.kind === 'extra' ? 'Remove the edge between ' : 'Add an edge between ';
        feedback.append(
          el('strong', '', instruction + pairLabel(result.pair) + '.'),
          el(
            'p',
            '',
            result.kind === 'extra'
              ? 'Their live sets never overlap. Follow the last boundary for one name and the first for the other.'
              : 'Both values are waiting to be read here. They need separate registers.',
          ),
        );
        for (const b of result.witness) {
          feedback.append(
            el(
              'p',
              'rule-code',
              'Line ' + b.line + ' · ' + b.text + ' · ' + b.set + ' = {' + b.names.join(', ') + '}',
            ),
          );
        }
      }
      panel.append(feedback);
    }
    details.append(panel);
    host.append(details);
  }

  // context.state is owned by the shell. onCommit receives each new submission.
  // onRepair(choice) must execute the original exam case and return {baseline,total}.
  function render(host, index, context) {
    const lesson = lessons[index];
    if (!lesson) throw new RangeError('Choose a lesson from 0 through 7.');
    const { state, evidence = {} } = context;
    if (index === 0 && evidence.debug && state.committed) state.seenDebug = true;
    const previous = latest(state, 'prediction');
    host.replaceChildren();
    host.append(el('p', 'activity-kicker', index === 7 ? 'Transfer check' : 'Your prediction'));
    const predict = (choice) => {
      const answer = lesson.choices.find((item) => item.id === choice);
      state.committed = true;
      const attempt = record(
        state,
        index,
        'prediction',
        lesson.question,
        choice,
        answer.label,
        choice === lesson.answer,
        { version: 1, sawFeedback: Boolean(previous && (index !== 0 || state.seenDebug)) },
      );
      if (index === 7) {
        const repair = latest(state, 'repair');
        state.examPassed = gradeExam({
          prediction: choice,
          repair: repair?.choice,
          ...repair?.evidence,
        }).passed;
      }
      render(host, index, context);
      context.onCommit?.({ ...attempt, passed: state.examPassed });
      host.querySelector('.prediction-result')?.focus({ preventScroll: true });
    };
    choiceForm(
      host,
      index,
      'prediction',
      lesson.question,
      lesson.choices,
      previous ? 'Update prediction' : 'Check prediction',
      predict,
      previous?.choice,
    );
    if (!previous) return;
    const result = el('div', 'prediction-result');
    result.tabIndex = -1;
    if (index === 0 && !state.seenDebug) {
      note(
        result,
        'Prediction recorded',
        'You chose “' +
          previous.label +
          '”. Turn on the debug value in the workbench, then check which names moved to memory.',
      );
      host.append(result);
      return;
    }
    const title = previous.correct ? 'Your prediction matches the trace.' : 'Follow the trace again.';
    const cause = previous.correct ? '' : (lesson.diagnose[previous.choice] || '') + ' ';
    note(result, title, cause + lesson.explanation);
    host.append(result);
    if (index === 7) {
      renderRepair(host, context, lesson, index);
      return;
    }
    note(host, 'Trace it yourself', lesson.rule + ' ' + lesson.tryIt, 'activity-note');
    if (index === 1) renderRuleBuilder(host, context);
    if (index === 2) renderGraphBuilder(host, context);
  }

  globalThis.Activities = Object.freeze({ lessons, render, gradeExam, runRuleCheck, testGraphEdges });
})();
