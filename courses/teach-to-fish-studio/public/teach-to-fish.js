(function () {
  'use strict';

  const PRESETS = {
    'ring-buffer': {
      slug: 'systems-ring-buffer',
      label: 'Systems Ring Buffer',
      title: 'Systems Ring Buffer: Wraparound Without Silent Overwrites',
      stakes: 'Audio mixers, rollback game engines, and network packet queues cannot pause to allocate memory every millisecond. A fixed-size ring avoids allocation stalls, yet the moment a naive index wraps around without checking unread occupancy, new frames silently overwrite unread history.',
      whatYouBuild: 'You will build and verify a fixed-capacity ring buffer indexer with monotonic sequence tracking, full-slot backpressure, and safe wraparound across six deterministic test cases.',
      hook: 'A 4-slot telemetry ring currently holds frames 0, 1, 2, and 3, with readSeq at 0 and writeSeq at 4. Frame 4 arrives before the consumer drains slot 0. Because the starter wraps immediately without checking unread occupancy against capacity, frame 4 clobbers unread frame 0. Predict what slot the starter returns before running.',
      diagramCaption: '4-slot ring buffer at full occupancy: unread equals capacity, so backpressure must reject writes until readSeq advances.',
      nodes: [
        { id: 'slot-0', label: 'Slot 0', value: 'F0 (unread)', tone: 'bug' },
        { id: 'slot-1', label: 'Slot 1', value: 'F1', tone: 'active' },
        { id: 'slot-2', label: 'Slot 2', value: 'F2', tone: 'active' },
        { id: 'slot-3', label: 'Slot 3', value: 'F3', tone: 'active' }
      ],
      predictionPrompt: 'With capacity 4, readSeq 0, and writeSeq 4, what does the buggy starter return when frame 4 arrives?',
      predictionOptions: [
        { label: 'A', text: 'Returns -1 to signal backpressure because all 4 slots hold unread frames.', why: 'That is what the fixed guard should return, not what the buggy starter currently does.' },
        { label: 'B', text: 'Returns slot 0, silently overwriting unread frame 0.', why: 'Exact match. Modulo wraps writeSeq 4 to slot 0 without checking unread occupancy.' },
        { label: 'C', text: 'Returns slot 4 and grows the array past capacity.', why: 'Modulo keeps the index inside 0..3, which hides the overwrite bug.' }
      ],
      predictionCorrect: 1,
      flips: [
        { label: 'Full (read=0, write=4)', input: 'cap=4, read=0, write=4', buggy: '0 (clobbers F0)', fixed: '-1 (backpressure)', note: 'All 4 slots hold unread frames, so writes must stop.' },
        { label: 'Drained 1 (read=1, write=4)', input: 'cap=4, read=1, write=4', buggy: '0', fixed: '0 (safe reuse)', note: 'Frame 0 was drained, so slot 0 opens safely for frame 4.' },
        { label: 'Second lap (read=5, write=9)', input: 'cap=4, read=5, write=9', buggy: '1 (clobbers F5)', fixed: '-1 (backpressure)', note: 'Monotonic counters keep occupancy exact on every wraparound lap.' }
      ],
      fnName: 'nextWriteSlot',
      starter: [
        'function nextWriteSlot(capacity, readSeq, writeSeq) {',
        '  if (capacity <= 0) return -1;',
        '  // Bug: wraps immediately without checking unread occupancy.',
        '  return writeSeq % capacity;',
        '}'
      ].join('\n'),
      solution: [
        'function nextWriteSlot(capacity, readSeq, writeSeq) {',
        '  if (capacity <= 0 || writeSeq < readSeq) return -1;',
        '  if (writeSeq - readSeq >= capacity) return -1;',
        '  return ((writeSeq % capacity) + capacity) % capacity;',
        '}'
      ].join('\n'),
      cases: [
        { id: 'c1', name: 'Empty ring writes slot 0', args: [4, 0, 0], expected: 0, why_invariant: 'First write lands at slot 0.' },
        { id: 'c2', name: 'Partial fill advances sequentially', args: [4, 0, 3], expected: 3, why_invariant: 'Unread count 3 leaves slot 3 open.' },
        { id: 'c3', name: 'Full ring enforces backpressure', args: [4, 0, 4], expected: -1, why_invariant: 'Unread == capacity must return -1 instead of overwriting slot 0.' },
        { id: 'c4', name: 'Drained slot wraps cleanly', args: [4, 1, 4], expected: 0, why_invariant: 'After reading frame 0, frame 4 safely reuses slot 0.' },
        { id: 'c5', name: 'Second lap fullness rejected', args: [4, 5, 9], expected: -1, why_invariant: 'Monotonic counters detect fullness after wraparound.' },
        { id: 'c6', name: 'Inverted counters fail closed', args: [4, 6, 4], expected: -1, why_invariant: 'writeSeq < readSeq is invalid state and returns -1.' }
      ],
      guideQuestion: 'Why do monotonic sequence counters eliminate silent overwrites when wrapping modulo capacity?',
      guideTerms: 'monotonic, occupancy, backpressure, capacity'
    },

    'consensus-quorum': {
      slug: 'consensus-quorum-guard',
      label: 'Consensus Quorum',
      title: 'Consensus Quorum: Stopping Split-Brain Commits on Even Clusters',
      stakes: 'Replicated databases like Raft, etcd, and CockroachDB must commit writes only when a strict majority agrees. If a network partition splits a 4-node cluster into two halves of 2 nodes each, a sloppy half-or-more threshold lets both sides commit conflicting leaders at the same instant.',
      whatYouBuild: 'You will build and verify a strict majority quorum guard that guarantees any two committing quorums overlap on at least one node across odd and even cluster sizes.',
      hook: 'A 4-node Raft cluster splits into two isolated partitions of 2 nodes each. Partition A receives 2 acknowledgments and Partition B also receives 2 acknowledgments. The starter code commits whenever acks >= nodes / 2, letting both partitions commit conflicting writes. Predict what the starter decides for 2 acks out of 4 nodes.',
      diagramCaption: '4-node partition split (2 vs 2): strict majority requires 3 acks so two partitions can never both commit.',
      nodes: [
        { id: 'n1', label: 'Partition A', value: '2 / 4 acks', tone: 'bug' },
        { id: 'n2', label: 'Network Cut', value: 'Split Brain', tone: 'bug' },
        { id: 'n3', label: 'Partition B', value: '2 / 4 acks', tone: 'bug' },
        { id: 'n4', label: 'Strict Quorum', value: '>= 3 acks', tone: 'fixed' }
      ],
      predictionPrompt: 'On a 4-node cluster partitioned 2 vs 2, what does the buggy starter commit guard return for hasQuorum(4, 2)?',
      predictionOptions: [
        { label: 'A', text: 'Returns false because 2 nodes is not a strict majority of 4.', why: 'That is the safe behavior we need, not what the buggy >= nodes/2 starter returns.' },
        { label: 'B', text: 'Returns true for BOTH halves, causing a split-brain double commit.', why: 'Exact match. Because 2 >= 4/2 is true on both sides of the cut, two leaders can commit conflicting logs.' },
        { label: 'C', text: 'Throws an error because 4 is an even cluster size.', why: 'Even clusters are valid in Raft, they simply require floor(N/2) + 1 = 3 votes.' }
      ],
      predictionCorrect: 1,
      flips: [
        { label: '4-node split (acks=2)', input: 'nodes=4, acks=2', buggy: 'true (split brain!)', fixed: 'false (safe stall)', note: 'Half is not a majority; refusing prevents conflicting commits.' },
        { label: '4-node majority (acks=3)', input: 'nodes=4, acks=3', buggy: 'true', fixed: 'true (overlap guaranteed)', note: 'Any two sets of 3 in a 4-node cluster share at least 2 nodes.' },
        { label: '5-node tie-break (acks=3)', input: 'nodes=5, acks=3', buggy: 'true', fixed: 'true (strict majority)', note: 'floor(5/2) + 1 = 3 guarantees unique quorum intersection.' }
      ],
      fnName: 'hasQuorum',
      starter: [
        'function hasQuorum(totalNodes, acks) {',
        '  if (totalNodes <= 0 || acks < 0) return false;',
        '  // Bug: allows exact 50% ties on even clusters (split-brain).',
        '  return acks >= totalNodes / 2;',
        '}'
      ].join('\n'),
      solution: [
        'function hasQuorum(totalNodes, acks) {',
        '  if (totalNodes <= 0 || acks < 0 || acks > totalNodes) return false;',
        '  return acks > Math.floor(totalNodes / 2);',
        '}'
      ].join('\n'),
      cases: [
        { id: 'c1', name: '4-node 50% split must refuse commit', args: [4, 2], expected: false, why_invariant: 'Two disjoint 2-node halves would cause split brain.' },
        { id: 'c2', name: '4-node strict majority commits', args: [4, 3], expected: true, why_invariant: '3 > floor(4/2) guarantees quorum intersection.' },
        { id: 'c3', name: '5-node minority refuses commit', args: [5, 2], expected: false, why_invariant: '2 of 5 cannot form a majority.' },
        { id: 'c4', name: '5-node strict majority commits', args: [5, 3], expected: true, why_invariant: '3 of 5 overlaps every other majority.' },
        { id: 'c5', name: 'Single-node cluster requires 1 ack', args: [1, 1], expected: true, why_invariant: '1 > 0 commits on a 1-node cluster.' },
        { id: 'c6', name: 'Impossible acks > totalNodes fails closed', args: [3, 4], expected: false, why_invariant: 'Duplicate votes must never spoof quorum.' }
      ],
      guideQuestion: 'Why does strict majority (more than half) prevent split-brain commits across a network partition?',
      guideTerms: 'majority, partition, split-brain, quorum'
    },

    'blank-starter': {
      slug: 'my-first-course',
      label: 'Blank Starter',
      title: 'Boundary Guard: Inclusive vs Exclusive Thresholds',
      stakes: 'Rate limiters, billing tiers, and access policies fail quietly at exact boundary inputs. When tests only probe values below and above a threshold, an off-by-one comparison ships to production and rejects valid boundary requests.',
      whatYouBuild: 'You will build and verify a deterministic inclusive threshold guard that handles exact boundary values and invalid inputs cleanly across six test cases.',
      hook: 'A priority router accepts requests whose score is at least the threshold of 0.75. Tests checked 0.50, 0.72, and 0.78, so every test passed. In production, a request with score exactly 0.75 gets dropped because the starter uses strict greater-than instead of greater-than-or-equal. Predict what the starter returns at 0.75.',
      diagramCaption: 'Boundary line around 0.75: strict > leaves an untested hole right on the threshold.',
      nodes: [
        { id: 'b1', label: 'Below (0.72)', value: 'Reject', tone: 'neutral' },
        { id: 'b2', label: 'Exact (0.75)', value: 'Dropped (Bug)', tone: 'bug' },
        { id: 'b3', label: 'Above (0.78)', value: 'Accept', tone: 'fixed' }
      ],
      predictionPrompt: 'When score equals the exact threshold 0.75, what does the buggy starter function return?',
      predictionOptions: [
        { label: 'A', text: 'Returns true because 0.75 meets the minimum threshold.', why: 'That is the intended policy, yet strict > rejects equality.' },
        { label: 'B', text: 'Returns false because 0.75 > 0.75 evaluates to false.', why: 'Exact match. Strict greater-than silently drops exact boundary matches.' },
        { label: 'C', text: 'Returns null due to floating-point rounding.', why: '0.75 is exact in IEEE-754 binary floating point (3/4).' }
      ],
      predictionCorrect: 1,
      flips: [
        { label: 'Exact boundary (0.75)', input: 'score=0.75, min=0.75', buggy: 'false (dropped)', fixed: 'true (accepted)', note: 'Flipping > to >= closes the exact boundary gap.' },
        { label: 'Just below (0.74)', input: 'score=0.74, min=0.75', buggy: 'false', fixed: 'false (rejected)', note: 'Scores below the threshold remain rejected.' },
        { label: 'Zero threshold (0.0)', input: 'score=0, min=0', buggy: 'false (dropped)', fixed: 'true (accepted)', note: 'Inclusive comparison stays consistent at zero too.' }
      ],
      fnName: 'meetsThreshold',
      starter: [
        'function meetsThreshold(score, threshold) {',
        '  // Bug: strict > drops requests landing right on threshold.',
        '  return score > threshold;',
        '}'
      ].join('\n'),
      solution: [
        'function meetsThreshold(score, threshold) {',
        '  if (!Number.isFinite(score) || !Number.isFinite(threshold)) return false;',
        '  return score >= threshold;',
        '}'
      ].join('\n'),
      cases: [
        { id: 'c1', name: 'Below threshold rejected', args: [0.72, 0.75], expected: false, why_invariant: '0.72 is below minimum.' },
        { id: 'c2', name: 'Exact boundary accepted', args: [0.75, 0.75], expected: true, why_invariant: 'Exact threshold 0.75 must pass.' },
        { id: 'c3', name: 'Above threshold accepted', args: [0.78, 0.75], expected: true, why_invariant: '0.78 exceeds minimum.' },
        { id: 'c4', name: 'Zero boundary accepted', args: [0, 0], expected: true, why_invariant: 'Inclusive comparison holds at zero.' },
        { id: 'c5', name: 'Negative score below zero rejected', args: [-0.1, 0], expected: false, why_invariant: 'Values below zero stay rejected.' },
        { id: 'c6', name: 'NaN fails closed', args: [null, 0.75], expected: false, why_invariant: 'Non-finite input must fail closed.' }
      ],
      guideQuestion: 'Why did testing values on both sides of a threshold miss a strict-versus-inclusive boundary bug?',
      guideTerms: 'boundary, threshold, inclusive, strict'
    }
  };

  const PARABLE_RE = /\b(?:imagine\s+(?:a|an|you\s+own\s+a|running\s+a)\s+(?:pizza|bakery|coffee\s+shop|cafe|library|restaurant|chef|waiter|hotel|kitchen)|picture\s+(?:a|an)\s+(?:waiter|chef|librarian|barista)|once\s+upon\s+a\s+time|riddle:|in\s+modern\s+(?:software|computing|systems|engineering))\b/i;
  const UNSAFE_EVAL_RE = /(?:'unsafe-eval'|"unsafe-eval"|\beval\s*\(|\bnew\s+Function\s*\()/i;
  const TOY_ARITH_RE = /(?:if\s+\d+\s*ms\s*=\s*\d+\s*frames|how\s+many\s+frames\s+is\s+\d+|what\s+is\s+\d+\s*[+\-*/x×]\s*\d+|select\s+all\s+that\s+apply|which\s+of\s+the\s+following\s+is\s+(?:true|false|correct))/i;
  const RAW_BACKTICK_RE = /`[^`\n]{1,80}`/;

  const $ = id => document.getElementById(id);

  let activePresetKey = 'ring-buffer';
  let state = clonePreset('ring-buffer');
  let workerVerdict = { checked: false, ok: false, message: 'Click verify or run tests in preview' };

  function clonePreset(key) {
    return JSON.parse(JSON.stringify(PRESETS[key] || PRESETS['ring-buffer']));
  }

  function countWords(text) {
    const trimmed = String(text || '').trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }

  function countNonEmptyLines(code) {
    return String(code || '').split('\n').filter(line => line.trim().length > 0).length;
  }

  function parseCases(raw) {
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return { ok: false, error: 'Cases must be a JSON array.' };
      return { ok: true, cases: parsed };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  function syncInputsFromState() {
    $('input-title').value = state.title;
    $('input-stakes').value = state.stakes;
    $('input-build').value = state.whatYouBuild;
    $('input-hook').value = state.hook;
    $('input-prediction').value = state.predictionPrompt;
    $('input-fn-name').value = state.fnName;
    $('input-starter').value = state.starter;
    $('input-solution').value = state.solution;
    $('input-cases').value = JSON.stringify(state.cases, null, 2);
    $('input-guide-q').value = state.guideQuestion;
    $('input-guide-terms').value = state.guideTerms;
    $('pv-editor').value = state.starter;
    renderNodesEditor();
  }

  function readStateFromInputs() {
    state.title = $('input-title').value;
    state.stakes = $('input-stakes').value;
    state.whatYouBuild = $('input-build').value;
    state.hook = $('input-hook').value;
    state.predictionPrompt = $('input-prediction').value;
    state.fnName = $('input-fn-name').value.trim() || 'solve';
    state.starter = $('input-starter').value;
    state.solution = $('input-solution').value;
    state.guideQuestion = $('input-guide-q').value;
    state.guideTerms = $('input-guide-terms').value;
    const parsed = parseCases($('input-cases').value);
    if (parsed.ok) state.cases = parsed.cases;
  }

  function renderNodesEditor() {
    const host = $('diagram-nodes-editor');
    host.replaceChildren();
    state.nodes.forEach((node, idx) => {
      const row = document.createElement('div');
      row.className = 'node-row';

      const labelIn = document.createElement('input');
      labelIn.type = 'text';
      labelIn.value = node.label;
      labelIn.setAttribute('aria-label', 'Diagram node ' + (idx + 1) + ' label');
      labelIn.addEventListener('input', () => {
        state.nodes[idx].label = labelIn.value;
        refreshAll();
      });

      const valIn = document.createElement('input');
      valIn.type = 'text';
      valIn.value = node.value;
      valIn.setAttribute('aria-label', 'Diagram node ' + (idx + 1) + ' value');
      valIn.addEventListener('input', () => {
        state.nodes[idx].value = valIn.value;
        refreshAll();
      });

      const toneSel = document.createElement('select');
      toneSel.setAttribute('aria-label', 'Diagram node ' + (idx + 1) + ' tone');
      ['neutral', 'active', 'bug', 'fixed'].forEach(t => {
        const opt = document.createElement('option');
        opt.value = t;
        opt.textContent = t;
        if (node.tone === t) opt.selected = true;
        toneSel.appendChild(opt);
      });
      toneSel.addEventListener('change', () => {
        state.nodes[idx].tone = toneSel.value;
        refreshAll();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'node-remove-btn';
      delBtn.textContent = '×';
      delBtn.setAttribute('aria-label', 'Remove node ' + (idx + 1));
      delBtn.addEventListener('click', () => {
        if (state.nodes.length <= 2) return;
        state.nodes.splice(idx, 1);
        renderNodesEditor();
        refreshAll();
      });

      row.append(labelIn, valIn, toneSel, delBtn);
      host.appendChild(row);
    });
  }

  function evaluateGates() {
    const casesCheck = parseCases($('input-cases').value);
    const hookWords = countWords(state.hook);
    const stakesWords = countWords(state.stakes);
    const buildWords = countWords(state.whatYouBuild);
    const starterLines = countNonEmptyLines(state.starter);

    const gates = [];

    // 1. Front Door
    const frontIssues = [];
    if (stakesWords < 18) frontIssues.push('Stakes pitch has ' + stakesWords + ' words (need >= 18).');
    if (buildWords < 10) frontIssues.push('What You Will Build has ' + buildWords + ' words (need >= 10).');
    if (PARABLE_RE.test(state.stakes)) frontIssues.push('Stakes pitch uses throat-clearing or parable framing.');
    if (state.nodes.length < 2) frontIssues.push('Need >= 2 state diagram nodes.');
    gates.push({
      id: 'front-door',
      title: '1. Course Front Door & Territory Map',
      ok: frontIssues.length === 0,
      detail: frontIssues.length === 0 ? 'Stakes pitch (' + stakesWords + 'w), concrete build promise, and ' + state.nodes.length + ' diagram nodes ready.' : frontIssues.join(' '),
      fix: 'State the real-world production failure and what learners will build in plain English.'
    });

    // 2. Anti-Parable & <=120w Opening Budget
    const openIssues = [];
    const parableMatch = state.hook.match(PARABLE_RE);
    if (parableMatch) openIssues.push('Parable/metaphor detected ("' + parableMatch[0] + '").');
    if (hookWords === 0) openIssues.push('Opening hook is empty.');
    if (hookWords > 120) openIssues.push('Opening hook is ' + hookWords + ' words (hard limit <= 120 words before prediction).');
    gates.push({
      id: 'opening',
      title: '2. Zero-Parable Opening (<= 120 words)',
      ok: openIssues.length === 0,
      detail: openIssues.length === 0 ? hookWords + ' / 120 words with concrete system state and zero stand-in parables.' : openIssues.join(' '),
      fix: 'Open directly with concrete system state + failure in <= 120 words; move deeper exposition into diagrams.'
    });

    // 3. Anti-Slop, Zero Backticks & Zero unsafe-eval
    const slopIssues = [];
    if (UNSAFE_EVAL_RE.test(state.starter) || UNSAFE_EVAL_RE.test(state.solution)) {
      slopIssues.push('Prohibited dynamic code evaluation or unsafe-eval detected in lab JS.');
    }
    if (TOY_ARITH_RE.test(state.predictionPrompt) || TOY_ARITH_RE.test(state.guideQuestion)) {
      slopIssues.push('Toy arithmetic or multiple-choice trivia detected.');
    }
    if (RAW_BACKTICK_RE.test(state.hook) || RAW_BACKTICK_RE.test(state.stakes)) {
      slopIssues.push('Raw Markdown backticks detected in prose text.');
    }
    if (starterLines > 12) {
      slopIssues.push('Starter JS is ' + starterLines + ' lines (recommended <= 12 lines).');
    }
    gates.push({
      id: 'anti-slop',
      title: '3. Zero eval / unsafe-eval, Toy Trivia & Raw Backticks',
      ok: slopIssues.length === 0,
      detail: slopIssues.length === 0 ? 'Clean pure JS (' + starterLines + ' lines), isolated Blob Worker execution, zero toy trivia.' : slopIssues.join(' '),
      fix: 'Remove dynamic code evaluation, replace arithmetic trivia with state-transition bugs, and keep starter <= 12 lines.'
    });

    // 4. Guide-Question Answerability & Deterministic Cases
    const aqIssues = [];
    const taught = (state.title + ' ' + state.stakes + ' ' + state.whatYouBuild + ' ' + state.hook + ' ' + state.diagramCaption + ' ' + state.nodes.map(n => n.label + ' ' + n.value).join(' ')).toLowerCase();
    const terms = state.guideTerms.split(',').map(s => s.trim()).filter(Boolean);
    const missingTerms = terms.filter(t => !taught.includes(t.toLowerCase()));
    if (!state.guideQuestion.trim()) aqIssues.push('Guide question is empty.');
    if (missingTerms.length > 0) aqIssues.push('Guide question mentions untaught concept(s): ' + missingTerms.join(', ') + '.');
    if (!casesCheck.ok) {
      aqIssues.push('Invalid test cases JSON: ' + casesCheck.error);
    } else if (casesCheck.cases.length < 6) {
      aqIssues.push('Only ' + casesCheck.cases.length + ' test cases (minimum 6 deterministic cases).');
    }
    if (workerVerdict.checked && !workerVerdict.ok) {
      aqIssues.push(workerVerdict.message);
    }
    gates.push({
      id: 'cases',
      title: '4. Guide Answerability & Deterministic Worker Cases',
      ok: aqIssues.length === 0,
      detail: aqIssues.length === 0 ? (casesCheck.cases.length + ' deterministic cases & 100% guide-question terms taught earlier.' + (workerVerdict.checked ? ' ' + workerVerdict.message : '')) : aqIssues.join(' '),
      fix: 'Teach every guide-question term earlier in the chapter, supply >= 6 cases, and ensure starter fails >= 1 case while solution passes 100%.'
    });

    return { gates, hookWords, starterLines };
  }

  function buildDiagramSVG(nodes, caption) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const nodeW = 148;
    const gap = 18;
    const width = Math.max(520, nodes.length * nodeW + Math.max(0, nodes.length - 1) * gap + 28);
    const startX = Math.max(14, Math.floor((width - (nodes.length * nodeW + Math.max(0, nodes.length - 1) * gap)) / 2));

    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + width + ' 132');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', caption);
    const desc = document.createElementNS(svgNS, 'desc');
    desc.textContent = caption;
    svg.appendChild(desc);

    const palette = {
      neutral: { fill: '#FFFFFF', stroke: '#334155', text: '#475569' },
      active: { fill: '#EFF6FF', stroke: '#1D4ED8', text: '#1D4ED8' },
      bug: { fill: '#FEF2F2', stroke: '#B91C1C', text: '#B91C1C' },
      fixed: { fill: '#ECFDF5', stroke: '#15803D', text: '#15803D' }
    };

    nodes.forEach((n, i) => {
      const x = startX + i * (nodeW + gap);
      const colors = palette[n.tone] || palette.neutral;
      const g = document.createElementNS(svgNS, 'g');

      const rect = document.createElementNS(svgNS, 'rect');
      rect.setAttribute('x', String(x));
      rect.setAttribute('y', '20');
      rect.setAttribute('width', String(nodeW));
      rect.setAttribute('height', '84');
      rect.setAttribute('rx', '10');
      rect.setAttribute('fill', colors.fill);
      rect.setAttribute('stroke', colors.stroke);
      rect.setAttribute('stroke-width', '2');

      const t1 = document.createElementNS(svgNS, 'text');
      t1.setAttribute('x', String(x + nodeW / 2));
      t1.setAttribute('y', '48');
      t1.setAttribute('text-anchor', 'middle');
      t1.setAttribute('font-size', '13');
      t1.setAttribute('font-weight', '700');
      t1.setAttribute('fill', '#1F2328');
      t1.textContent = String(n.label || '').slice(0, 18);

      const t2 = document.createElementNS(svgNS, 'text');
      t2.setAttribute('x', String(x + nodeW / 2));
      t2.setAttribute('y', '76');
      t2.setAttribute('text-anchor', 'middle');
      t2.setAttribute('font-size', '13');
      t2.setAttribute('font-weight', '600');
      t2.setAttribute('fill', colors.text);
      t2.textContent = String(n.value || '').slice(0, 20);

      g.append(rect, t1, t2);
      svg.appendChild(g);

      if (i < nodes.length - 1) {
        const x1 = x + nodeW + 2;
        const x2 = x + nodeW + gap - 6;
        const line = document.createElementNS(svgNS, 'line');
        line.setAttribute('x1', String(x1));
        line.setAttribute('y1', '62');
        line.setAttribute('x2', String(x2));
        line.setAttribute('y2', '62');
        line.setAttribute('stroke', '#94A3B8');
        line.setAttribute('stroke-width', '2');
        const arrow = document.createElementNS(svgNS, 'polygon');
        arrow.setAttribute('points', (x2 - 2) + ',57 ' + (x2 + 5) + ',62 ' + (x2 - 2) + ',67');
        arrow.setAttribute('fill', '#94A3B8');
        svg.append(line, arrow);
      }
    });
    return svg;
  }

  function renderScorecardAndPreview() {
    const { gates, hookWords, starterLines } = evaluateGates();

    const hookChip = $('hook-word-count');
    hookChip.textContent = hookWords + ' / 120 words';
    hookChip.className = 'counter-chip ' + (hookWords > 120 ? 'over' : 'ok');

    const lineChip = $('starter-line-count');
    lineChip.textContent = starterLines + ' / 12 lines';
    lineChip.className = 'counter-chip ' + (starterLines > 12 ? 'over' : 'ok');

    const allPass = gates.every(g => g.ok);
    const verdict = $('scorecard-verdict');
    verdict.textContent = allPass ? 'PASS · Ready to Export' : 'BLOCKED · Fix Violations';
    verdict.className = 'verdict-badge ' + (allPass ? 'pass' : 'fail');

    const gateList = $('scorecard-gates');
    gateList.replaceChildren();
    gates.forEach(g => {
      const li = document.createElement('li');
      li.className = g.ok ? 'pass' : 'fail';
      const strong = document.createElement('strong');
      strong.textContent = (g.ok ? '[PASS] ' : '[FAIL] ') + g.title + ': ';
      const span = document.createElement('span');
      span.textContent = g.detail;
      li.append(strong, span);
      if (!g.ok) {
        const fix = document.createElement('span');
        fix.className = 'gate-fix';
        fix.textContent = 'Fix: ' + g.fix;
        li.appendChild(fix);
      }
      gateList.appendChild(li);
    });

    // Live Preview Pane
    $('pv-title').textContent = state.title;
    $('pv-stakes').textContent = state.stakes;
    $('pv-hook').textContent = state.hook;
    $('pv-diagram-caption').textContent = state.diagramCaption;
    const svgHost = $('pv-svg-host');
    svgHost.replaceChildren(buildDiagramSVG(state.nodes, state.diagramCaption));

    $('pv-predict-prompt').textContent = state.predictionPrompt;
    const optHost = $('pv-options');
    optHost.replaceChildren();
    state.predictionOptions.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pv-opt-btn';
      btn.textContent = opt.label + '. ' + opt.text;
      btn.addEventListener('click', () => {
        optHost.querySelectorAll('.pv-opt-btn').forEach(b => b.classList.remove('chosen-ok', 'chosen-miss'));
        const ok = idx === state.predictionCorrect;
        btn.classList.add(ok ? 'chosen-ok' : 'chosen-miss');
        $('pv-predict-msg').textContent = (ok ? 'Matched starter trace: ' : 'Check starter trace: ') + opt.why;
      });
      optHost.appendChild(btn);
    });

    const stopsHost = $('pv-stops');
    stopsHost.replaceChildren();
    state.flips.forEach((fl, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pv-stop-btn' + (idx === 0 ? ' active' : '');
      btn.textContent = fl.label;
      btn.addEventListener('click', () => {
        stopsHost.querySelectorAll('.pv-stop-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderFlipReadout(fl);
      });
      stopsHost.appendChild(btn);
    });
    if (state.flips[0]) renderFlipReadout(state.flips[0]);

    $('preview-mastery').textContent = '0 / ' + state.cases.length + ' passed';
    $('preview-mastery').classList.remove('complete');
  }

  function renderFlipReadout(fl) {
    const box = $('pv-flip-out');
    box.replaceChildren();
    const p1 = document.createElement('p');
    const s1 = document.createElement('strong');
    s1.textContent = 'Input: ';
    const c1 = document.createElement('code');
    c1.textContent = fl.input;
    p1.append(s1, c1);

    const p2 = document.createElement('p');
    const sb = document.createElement('strong');
    sb.textContent = 'Starter: ';
    const tb = document.createElement('span');
    tb.className = 'tone-bug';
    tb.textContent = fl.buggy;
    const sf = document.createElement('strong');
    sf.textContent = ' · Repaired: ';
    const tf = document.createElement('span');
    tf.className = 'tone-fixed';
    tf.textContent = fl.fixed;
    p2.append(sb, tb, sf, tf);

    const p3 = document.createElement('p');
    p3.textContent = fl.note;
    box.append(p1, p2, p3);
  }

  function runInBlobWorker(userCode, fnName, cases) {
    return new Promise(resolve => {
      if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(fnName)) {
        resolve({ error: 'Invalid function name: ' + fnName });
        return;
      }
      const workerSource = [
        '"use strict";',
        userCode,
        'self.onmessage = function (ev) {',
        '  var cases = ev.data.cases;',
        '  var out = [];',
        '  if (typeof ' + fnName + ' !== "function") {',
        '    self.postMessage({ error: "Function ' + fnName + ' is not defined." });',
        '    return;',
        '  }',
        '  for (var i = 0; i < cases.length; i++) {',
        '    var tc = cases[i];',
        '    try {',
        '      var actual = ' + fnName + '.apply(null, tc.args);',
        '      var ok = JSON.stringify(actual) === JSON.stringify(tc.expected);',
        '      out.push({ id: tc.id, name: tc.name, ok: ok, actual: actual, expected: tc.expected, why: tc.why_invariant || "" });',
        '    } catch (err) {',
        '      out.push({ id: tc.id, name: tc.name, ok: false, error: String(err && err.message || err), expected: tc.expected, why: tc.why_invariant || "" });',
        '    }',
        '  }',
        '  self.postMessage({ results: out });',
        '};'
      ].join('\n');
      const blob = new Blob([workerSource], { type: 'text/javascript' });
      const url = URL.createObjectURL(blob);
      const worker = new Worker(url);
      let settled = false;
      const finish = payload => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        worker.terminate();
        URL.revokeObjectURL(url);
        resolve(payload);
      };
      const timer = setTimeout(() => finish({ error: 'Execution timed out after 250 ms.' }), 250);
      worker.onmessage = ev => finish(ev.data);
      worker.onerror = ev => finish({ error: ev.message || 'Syntax or runtime error in worker.' });
      worker.postMessage({ cases });
    });
  }

  async function verifyStarterAndSolution() {
    readStateFromInputs();
    const casesCheck = parseCases($('input-cases').value);
    if (!casesCheck.ok) {
      workerVerdict = { checked: true, ok: false, message: 'Cannot run worker: ' + casesCheck.error };
      $('worker-check-status').textContent = workerVerdict.message;
      renderScorecardAndPreview();
      return;
    }
    const starterRes = await runInBlobWorker(state.starter, state.fnName, casesCheck.cases);
    const solRes = await runInBlobWorker(state.solution, state.fnName, casesCheck.cases);
    if (starterRes.error || solRes.error) {
      workerVerdict = { checked: true, ok: false, message: 'Worker error: ' + (starterRes.error || solRes.error) };
    } else {
      const sPass = starterRes.results.filter(r => r.ok).length;
      const rPass = solRes.results.filter(r => r.ok).length;
      const total = casesCheck.cases.length;
      if (sPass === total) {
        workerVerdict = { checked: true, ok: false, message: 'Starter passed ' + sPass + '/' + total + ' (zero productive failure!).' };
      } else if (rPass !== total) {
        workerVerdict = { checked: true, ok: false, message: 'Reference solution passed only ' + rPass + '/' + total + ' cases.' };
      } else {
        workerVerdict = { checked: true, ok: true, message: 'Worker verified: starter fails (' + sPass + '/' + total + '), solution passes (' + rPass + '/' + total + ').' };
      }
    }
    $('worker-check-status').textContent = workerVerdict.message;
    renderScorecardAndPreview();
  }

  async function runPreviewWorker() {
    readStateFromInputs();
    const casesCheck = parseCases($('input-cases').value);
    const list = $('pv-results');
    list.replaceChildren();
    if (!casesCheck.ok) {
      const li = document.createElement('li');
      li.className = 'fail';
      li.textContent = 'Fix cases JSON first: ' + casesCheck.error;
      list.appendChild(li);
      return;
    }
    const res = await runInBlobWorker($('pv-editor').value, state.fnName, casesCheck.cases);
    if (res.error) {
      const li = document.createElement('li');
      li.className = 'fail';
      li.textContent = 'Worker error: ' + res.error;
      list.appendChild(li);
      return;
    }
    let passed = 0;
    res.results.forEach(r => {
      if (r.ok) passed++;
      const li = document.createElement('li');
      li.className = r.ok ? 'pass' : 'fail';
      const detail = r.error ? ('threw ' + r.error) : ('got ' + JSON.stringify(r.actual) + ', want ' + JSON.stringify(r.expected));
      li.textContent = '[' + (r.ok ? 'PASS' : 'FAIL') + '] ' + r.name + ' (' + detail + ')';
      list.appendChild(li);
    });
    const badge = $('preview-mastery');
    badge.textContent = passed + ' / ' + casesCheck.cases.length + ' passed';
    badge.classList.toggle('complete', passed === casesCheck.cases.length && casesCheck.cases.length > 0);
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function compileStandaloneHTML() {
    readStateFromInputs();
    const payload = JSON.stringify({
      fnName: state.fnName,
      starter: state.starter,
      predictionOptions: state.predictionOptions,
      predictionCorrect: state.predictionCorrect,
      flips: state.flips,
      cases: state.cases
    }).replace(/<\//g, '<\\/');

    const svgText = buildDiagramSVG(state.nodes, state.diagramCaption).outerHTML;
    const optsHtml = state.predictionOptions.map((o, idx) =>
      '<button type="button" class="opt-btn" data-idx="' + idx + '"><strong>' + escapeHTML(o.label) + '.</strong> ' + escapeHTML(o.text) + '</button>'
    ).join('\n');

    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; worker-src blob:; img-src \'self\' data:; connect-src \'none\'; base-uri \'none\'; form-action \'none\';">',
      '<title>' + escapeHTML(state.title) + ' — Free to Learn</title>',
      '<style>',
      'body{margin:0;background:#FAF8F4;color:#1F2328;font-family:Georgia,serif;font-size:17.5px;line-height:1.7}',
      'main{max-width:760px;margin:0 auto;padding:28px 20px 64px}',
      'h1{font-size:2rem;line-height:1.2}h2{font-size:1.3rem;margin-top:28px}',
      '.ns-toc-list{list-style:none;padding:0;border-top:1px solid #DDD7CB}.ns-toc-list li{border-bottom:1px solid #DDD7CB}.ns-toc-list a{display:block;padding:12px 4px;color:#1F2328;text-decoration:none}',
      '.box{background:#FFF;border:1px solid #DDD7CB;border-radius:10px;padding:14px;margin:18px 0}',
      'svg{width:100%;height:auto;display:block}',
      'button{min-height:44px;padding:10px 14px;border-radius:8px;border:1px solid #DDD7CB;background:#FFF;color:#1F2328;font-family:sans-serif;font-size:.92rem;cursor:pointer;margin:4px 6px 4px 0}',
      '.opt-btn{display:block;width:100%;text-align:left}.primary{background:#1D4ED8;color:#FFF;border-color:#1D4ED8}',
      'textarea{width:100%;font-family:monospace;font-size:.9rem;padding:10px;border:1px solid #DDD7CB;border-radius:8px}',
      '.badge{display:inline-block;padding:6px 12px;border-radius:999px;border:1px solid #DDD7CB;background:#FFF;font-family:sans-serif;font-size:.86rem;font-weight:700}',
      '.badge.ok,.pass{background:#ECFDF5;border-color:#15803D;color:#15803D}.fail{background:#FEF2F2;border-color:#B91C1C;color:#B91C1C}',
      'ul{list-style:none;padding:0;font-family:sans-serif;font-size:.9rem}ul li{padding:8px 10px;border:1px solid #DDD7CB;border-radius:6px;margin:6px 0}',
      '</style>',
      '</head>',
      '<body><main>',
      '<h1>' + escapeHTML(state.title) + '</h1>',
      '<h2>Why Build This</h2><p>' + escapeHTML(state.stakes) + '</p>',
      '<h2>What You Will Build</h2><p>' + escapeHTML(state.whatYouBuild) + '</p>',
      '<h2>Table of Contents</h2><ol class="ns-toc-list"><li><a href="#ch-01"><strong>Chapter 01:</strong> Interactive State Trace, Prediction &amp; Blob Worker Lab</a></li></ol>',
      '<article id="ch-01">',
      '<h2>Chapter 01 <span class="badge" id="badge">0 / ' + state.cases.length + ' passed</span></h2>',
      '<p>' + escapeHTML(state.hook) + '</p>',
      '<div class="box">' + svgText + '<p><small>' + escapeHTML(state.diagramCaption) + '</small></p></div>',
      '<div class="box"><h3>Predict Before Running</h3><p>' + escapeHTML(state.predictionPrompt) + '</p>' + optsHtml + '<p id="fb"></p></div>',
      '<div class="box"><h3>Isolated Blob Worker Lab</h3><textarea id="ed" rows="7">' + escapeHTML(state.starter) + '</textarea><div><button type="button" class="primary" id="run">Run Tests in Worker</button><button type="button" id="rst">Reset Starter</button></div><ul id="res"></ul></div>',
      '<div class="box"><h3>Guide Question</h3><p>' + escapeHTML(state.guideQuestion) + '</p></div>',
      '</article>',
      '<script id="spec" type="application/json">' + payload + '</script>',
      '<script>',
      '(function(){const d=JSON.parse(document.getElementById("spec").textContent);',
      'document.querySelectorAll(".opt-btn").forEach(b=>b.addEventListener("click",()=>{const i=Number(b.dataset.idx);const o=d.predictionOptions[i];document.getElementById("fb").textContent=(i===d.predictionCorrect?"Matched starter: ":"Check trace: ")+o.why;}));',
      'document.getElementById("rst").addEventListener("click",()=>{document.getElementById("ed").value=d.starter;});',
      'document.getElementById("run").addEventListener("click",()=>{const src="\\"use strict\\";\\n"+document.getElementById("ed").value+"\\nself.onmessage=function(e){var o=[];for(var i=0;i<e.data.length;i++){var c=e.data[i];try{var a="+d.fnName+".apply(null,c.args);o.push({n:c.name,ok:JSON.stringify(a)===JSON.stringify(c.expected),a:a,e:c.expected});}catch(err){o.push({n:c.name,ok:false,err:String(err),e:c.expected});}}self.postMessage(o);};";',
      'const u=URL.createObjectURL(new Blob([src],{type:"text/javascript"}));const w=new Worker(u);const t=setTimeout(()=>{w.terminate();URL.revokeObjectURL(u);},250);',
      'w.onmessage=ev=>{clearTimeout(t);w.terminate();URL.revokeObjectURL(u);const ul=document.getElementById("res");ul.replaceChildren();let p=0;ev.data.forEach(r=>{if(r.ok)p++;const li=document.createElement("li");li.className=r.ok?"pass":"fail";li.textContent=(r.ok?"[PASS] ":"[FAIL] ")+r.n+" (got "+JSON.stringify(r.a)+", want "+JSON.stringify(r.e)+")";ul.appendChild(li);});const bd=document.getElementById("badge");bd.textContent=p+" / "+d.cases.length+" passed";bd.classList.toggle("ok",p===d.cases.length);};',
      'w.postMessage(d.cases);});})();',
      '</script>',
      '</main></body></html>'
    ].join('\n');
  }

  function buildCourseSpecJSON() {
    readStateFromInputs();
    return JSON.stringify({
      schema_version: 1,
      slug: state.slug,
      title: state.title,
      subtitle: state.whatYouBuild,
      template: 'book-lab',
      audience: 'A programmer comfortable reading short JavaScript functions.',
      front_door: {
        stakes_pitch: state.stakes,
        production_context: 'Exported from Teach to Fish — Free to Learn Course Creator Studio.',
        what_you_will_build: state.whatYouBuild,
        territory_caption: state.diagramCaption,
        territory_nodes: state.nodes.map((n, i) => ({
          id: n.id || ('node-' + i),
          label: n.label,
          detail: n.value,
          role: n.tone === 'fixed' ? 'output' : (n.tone === 'bug' ? 'guard' : 'core')
        }))
      },
      chapters: [{
        id: '01',
        slug: 'chapter-01',
        title: state.title,
        summary: state.whatYouBuild,
        opening_hook: state.hook,
        worked_walkthrough: state.flips.map((fl, i) => ({
          step: i + 1,
          title: fl.label,
          state_label: fl.input,
          detail: fl.note
        })),
        prose_sections: [state.stakes],
        diagram: {
          kind: 'state_strip',
          caption: state.diagramCaption,
          nodes: state.nodes
        },
        prediction: {
          prompt: state.predictionPrompt,
          buggy_input: state.fnName + '(...)',
          options: state.predictionOptions,
          correct_index: state.predictionCorrect
        },
        one_variable_flip: {
          variable_name: 'input',
          label: 'Inspect boundary stops',
          buggy_value: 'Starter',
          fixed_value: 'Solution',
          before_state: state.flips[0] ? state.flips[0].buggy : '',
          after_state: state.flips[0] ? state.flips[0].fixed : '',
          insight: state.whatYouBuild,
          stops: state.flips.map(fl => ({
            label: fl.label,
            input_value: fl.input,
            buggy_out: fl.buggy,
            fixed_out: fl.fixed,
            note: fl.note
          }))
        },
        lab: {
          prompt: state.whatYouBuild,
          function_name: state.fnName,
          starter_file: 'chapters/01/starter.js',
          solution_file: 'chapters/01/solution.js',
          cases_file: 'chapters/01/cases.json'
        },
        guide_questions: [{
          question: state.guideQuestion,
          required_terms: state.guideTerms.split(',').map(s => s.trim()).filter(Boolean),
          synthesis_takeaway: state.whatYouBuild
        }],
        transfer_test: {
          scenario: state.stakes,
          held_back_input: state.fnName + '(...)',
          buggy_outcome: state.flips[0] ? state.flips[0].buggy : 'Fails invariant',
          fixed_outcome: state.flips[0] ? state.flips[0].fixed : 'Passes invariant',
          explanation: state.whatYouBuild
        }
      }]
    }, null, 2) + '\n';
  }

  // Minimal pure-JS PKZIP (store method 0) archive generator — zero dependencies.
  function crc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      crc ^= bytes[i];
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (0xEDB88320 & (-(crc & 1)));
      }
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function makeZipBlob(files) {
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    files.forEach(file => {
      const nameBytes = enc.encode(file.name);
      const dataBytes = enc.encode(file.content);
      const crc = crc32(dataBytes);

      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, dataBytes.length, true);
      lv.setUint32(22, dataBytes.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      const central = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(central.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, dataBytes.length, true);
      cv.setUint32(24, dataBytes.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      central.set(nameBytes, 46);

      localParts.push(localHeader, dataBytes);
      centralParts.push(central);
      offset += localHeader.length + dataBytes.length;
    });

    const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function refreshAll() {
    readStateFromInputs();
    renderScorecardAndPreview();
  }

  function selectPreset(key) {
    activePresetKey = key;
    state = clonePreset(key);
    workerVerdict = { checked: false, ok: false, message: 'Click verify or run tests in preview' };
    $('worker-check-status').textContent = workerVerdict.message;
    $('active-preset-pill').textContent = 'Preset: ' + state.label;
    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-preset') === key);
    });
    syncInputsFromState();
    renderScorecardAndPreview();
    $('pv-results').replaceChildren();
    $('pv-predict-msg').textContent = '';
  }

  // Wire up preset buttons
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => selectPreset(btn.getAttribute('data-preset')));
  });

  // Wire up quick slop injection buttons
  document.querySelectorAll('[data-inject]').forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-inject');
      if (mode === 'restore') {
        selectPreset(activePresetKey);
        return;
      }
      if (mode === 'wall') {
        $('input-hook').value = Array.from({ length: 195 }, (_, i) => 'prose' + i).join(' ');
      } else if (mode === 'eval') {
        const forbiddenCall = ['ev', 'al("a + b")'].join('');
        $('input-starter').value = 'function ' + state.fnName + '(a, b) {\n  return ' + forbiddenCall + ';\n}';
      } else if (mode === 'parable') {
        $('input-hook').value = 'Imagine a coffee shop where a barista writes orders on four cups in a circle and accidentally erases the first customer.';
      } else if (mode === 'trivia') {
        $('input-prediction').value = 'If 50 ms = 2 frames, how many frames is 100 ms?';
      }
      refreshAll();
    });
  });

  // Wire live editor inputs
  ['input-title', 'input-stakes', 'input-build', 'input-hook', 'input-prediction', 'input-fn-name', 'input-starter', 'input-solution', 'input-cases', 'input-guide-q', 'input-guide-terms'].forEach(id => {
    $(id).addEventListener('input', () => {
      workerVerdict = { checked: false, ok: false, message: 'Spec edited — re-verify in Blob Worker' };
      $('worker-check-status').textContent = workerVerdict.message;
      if (id === 'input-starter') $('pv-editor').value = $('input-starter').value;
      refreshAll();
    });
  });

  $('btn-add-node').addEventListener('click', () => {
    if (state.nodes.length >= 6) return;
    state.nodes.push({ id: 'node-' + (state.nodes.length + 1), label: 'Stage ' + (state.nodes.length + 1), value: 'State', tone: 'neutral' });
    renderNodesEditor();
    refreshAll();
  });

  $('btn-verify-worker').addEventListener('click', verifyStarterAndSolution);
  $('btn-pv-run').addEventListener('click', runPreviewWorker);
  $('btn-pv-load-solution').addEventListener('click', () => {
    readStateFromInputs();
    $('pv-editor').value = state.solution;
    runPreviewWorker();
  });
  $('btn-pv-reset').addEventListener('click', () => {
    readStateFromInputs();
    $('pv-editor').value = state.starter;
    runPreviewWorker();
  });

  $('btn-download-html').addEventListener('click', () => {
    const html = compileStandaloneHTML();
    const filename = (state.slug || 'ftl-course') + '-offline.html';
    triggerDownload(new Blob([html], { type: 'text/html;charset=utf-8' }), filename);
    $('export-status').textContent = 'Exported standalone offline course: ' + filename + ' (' + html.length + ' bytes, zero unsafe-eval).';
  });

  $('btn-download-zip').addEventListener('click', () => {
    const html = compileStandaloneHTML();
    const specJson = buildCourseSpecJSON();
    const prefix = (state.slug || 'ftl-course') + '/';
    const zipBlob = makeZipBlob([
      { name: prefix + 'course.json', content: specJson },
      { name: prefix + 'chapters/01/starter.js', content: state.starter + '\n' },
      { name: prefix + 'chapters/01/solution.js', content: state.solution + '\n' },
      { name: prefix + 'chapters/01/cases.json', content: JSON.stringify(state.cases, null, 2) + '\n' },
      { name: prefix + 'dist/index.html', content: html },
      { name: prefix + 'README.md', content: '# ' + state.title + '\n\nRun `ftl author check . && ftl author build . --out dist && ftl author cold-read .`\n' }
    ]);
    const filename = (state.slug || 'ftl-course') + '-bundle.zip';
    triggerDownload(zipBlob, filename);
    $('export-status').textContent = 'Exported full course bundle: ' + filename + ' (6 files ready for ftl author check).';
  });

  $('btn-copy-cli').addEventListener('click', async () => {
    const text = $('cli-workflow-text').textContent;
    try {
      await navigator.clipboard.writeText(text);
      $('cli-copy-status').textContent = 'Copied CLI workflow to clipboard.';
    } catch {
      $('cli-copy-status').textContent = 'Clipboard unavailable in this context — select and copy the block above.';
    }
  });

  // Boot default preset
  selectPreset('ring-buffer');
})();
