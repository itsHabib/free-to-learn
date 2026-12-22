const LESSONS = [
  { id: '1', file: '../lessons/01.md', title: 'The Unmasked Specialist Trap' },
  { id: '2', file: '../lessons/02.md', title: 'Breaking the 14/24 Retry Stall' },
  { id: '3', file: '../lessons/03.md', title: 'The Self-Shrinking Three-Tier Cascade' },
  { id: '4', file: '../lessons/04.md', title: 'Spatial Patches and Walk-Forward Splits' },
  { id: '5', file: '../lessons/05.md', title: 'Compiling a Zero-Dependency Edge Cascade' },
  { id: '6', file: '../lessons/06.md', title: 'Committee Disagreement Gates' },
  { id: '7', file: '../lessons/07.md', title: 'Nearest-Twin Memory and Failure-Twin Guards' },
  { id: '8', file: '../lessons/08.md', title: 'Multi-Scale Pyramid Patches' },
  { id: '9', file: '../lessons/09.md', title: 'Budgeted Simulator Lookahead' },
  { id: '10', file: '../lessons/10.md', title: 'Speculative Draft and Parallel Verify' },
  { id: '11', file: '../lessons/11.md', title: 'Selecting and Composing Cascade Architectures' },
  { id: '12', file: '../lessons/12.md', title: 'When a Better Router Loses the Rollout' },
  { id: '13', file: '../lessons/13.md', title: 'Which Queue Owns the Failure?' },
  { id: '14', file: '../lessons/14.md', title: 'Can These Metrics Even Separate a Flash Crowd from a Cron Spike?',
    section: 'preflight', modules: ['preflight.py', 'filter_bounds.py'] },
  { id: '15', file: '../lessons/15.md', title: 'Why Greedy Specialists Deadlock a Multi-Service Rollout',
    section: 'dag', modules: ['claim_fallback_dag.py', 'rule_interaction_matrix.py', 'clean_draft_quarantine.py'] },
  { id: '16', file: '../lessons/16.md', title: 'Minute-Zero Blindness and Freezing an On-Call Human Override',
    section: 'reconcile', modules: ['plan_time_dropout.py', 'declarative_reconciler.py'] },
  { id: '17', file: '../lessons/17.md', title: 'Testing Every Cloud SKU in Ten Load Runs Without Wearing Out the Outage Benchmark',
    section: 'dominance', modules: ['dominance_quotient.py', 'holdout_wear_budget.py'] },
  { id: '18', file: '../lessons/18.md', title: 'Why Two Hundred Random Tests Missed a Priority Cliff',
    benchFile: 'm18.html', section: 'xray', modules: ['ast_xray.py', 'cegis_repair.py'] },
  { id: '19', file: '../lessons/19.md', title: 'Did the Router Drop the Signal Before Any Model Ran?',
    benchFile: 'm18.html', section: 'ceiling', modules: ['pipeline_ceiling.py', 'handoff_contracts.py'] },
  { id: '20', file: '../lessons/20.md', title: 'Sealing the Checker and Compiling Four Proof-Carrying Targets',
    benchFile: 'm18.html', section: 'bundle', modules: ['contract_lock.py', 'proof_carrying_edge.py'] },
  { id: '21', file: '../lessons/21.md', title: 'Evaporating the Slow Solver Without Missing a Live Drift Spike',
    benchFile: 'm18.html', section: 'evaporate', modules: ['evaporate.py'] },
];

const tabs = [...document.querySelectorAll('.lesson-tab')];
const lessonBody = document.getElementById('lesson-body');
const prevBtn = document.getElementById('prev-lesson');
const nextBtn = document.getElementById('next-lesson');
const progressLabel = document.getElementById('lesson-progress');
const benchFrame = document.getElementById('bench-frame');

const cache = new Map();
let activeId = '1';

function escHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInline(text) {
  const tokens = [];
  const withCode = text.replace(/`([^`\n]+)`/g, (_, code) => {
    const idx = tokens.length;
    tokens.push(`<code>${escHtml(code)}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });

  let html = escHtml(withCode);
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const safeHref = /^(https?:|\/|\.\.?\/|#)/i.test(href.trim()) ? href.trim() : '#';
    return `<a href="${escHtml(safeHref)}">${label}</a>`;
  });
  html = html.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/(^|\W)\*([^*\n]+)\*(?=\W|$)/g, '$1<em>$2</em>');
  return html.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => tokens[Number(idx)]);
}

function isTableRow(line) {
  return /^\|.+\|\s*$/.test(line.trim());
}

function isTableSep(line) {
  return /^\|(?:\s*:?-{3,}:?\s*\|)+\s*$/.test(line.trim());
}

function splitRow(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
}

function renderMarkdown(md) {
  const lines = md.replace(/\r/g, '').split('\n');
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    const fence = trimmed.match(/^```(\w*)\s*$/);
    if (fence) {
      const lang = fence[1] || 'text';
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      const codeText = codeLines.join('\n');
      const blockId = `code-${out.length}`;
      out.push(
        `<div class="code-block">`
        + `<div class="code-bar"><span class="code-lang">${escHtml(lang)}</span>`
        + `<button type="button" class="copy-code-btn" data-copy="${blockId}">Copy</button></div>`
        + `<pre id="${blockId}"><code>${escHtml(codeText)}</code></pre>`
        + `</div>`,
      );
      continue;
    }

    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      const alt = imgMatch[1];
      const rawSrc = imgMatch[2].trim();
      const resolved = rawSrc.startsWith('figures/') ? `../lessons/${rawSrc}` : rawSrc;
      out.push(
        `<figure class="lesson-figure">`
        + `<img src="${escHtml(resolved)}" alt="${escHtml(alt)}">`
        + `<figcaption>${escHtml(alt)}</figcaption>`
        + `</figure>`,
      );
      i++;
      continue;
    }

    const heading = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      out.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
      i++;
      continue;
    }

    if (isTableRow(trimmed) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const headers = splitRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && isTableRow(lines[i])) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      const headHtml = headers.map(h => `<th>${renderInline(h)}</th>`).join('');
      const bodyHtml = rows
        .map(r => `<tr>${r.map(c => `<td>${renderInline(c)}</td>`).join('')}</tr>`)
        .join('');
      out.push(`<div class="table-wrap"><table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`);
      continue;
    }

    if (/^[-*+]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      const ordered = /^\d+\.\s+/.test(trimmed);
      const tag = ordered ? 'ol' : 'ul';
      const items = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        const m = ordered ? cur.match(/^\d+\.\s+(.*)$/) : cur.match(/^[-*+]\s+(.*)$/);
        if (!m) break;
        items.push(`<li>${renderInline(m[1])}</li>`);
        i++;
      }
      out.push(`<${tag}>${items.join('')}</${tag}>`);
      continue;
    }

    const paraLines = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (!cur || cur.startsWith('```') || /^(#{1,3})\s+/.test(cur) || /^!\[[^\]]*\]\([^)]+\)$/.test(cur) || isTableRow(cur) || /^[-*+]\s+/.test(cur) || /^\d+\.\s+/.test(cur)) {
        break;
      }
      paraLines.push(cur);
      i++;
    }
    out.push(`<p>${renderInline(paraLines.join(' '))}</p>`);
  }

  return out.join('\n');
}

function wireCopyButtons() {
  for (const btn of lessonBody.querySelectorAll('.copy-code-btn')) {
    btn.addEventListener('click', async () => {
      const target = document.getElementById(btn.dataset.copy);
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent);
        btn.textContent = 'Copied';
        setTimeout(() => { btn.textContent = 'Copy'; }, 1400);
      } catch {
        btn.textContent = 'Select to copy';
      }
    });
  }
}

async function selectLesson(id, { updateHash = true, jump = false } = {}) {
  const meta = LESSONS.find(l => l.id === id) ?? LESSONS[0];
  activeId = meta.id;
  const cloudReplay = activeId === '13';
  const benchFile = meta.benchFile ?? 'm14.html';
  const benchPath = meta.section ? `../bench/${benchFile}#${meta.section}`
    : cloudReplay ? '../bench/m13.html' : '../bench/index.html';
  if (benchFrame.getAttribute('src') !== benchPath) benchFrame.src = benchPath;
  const source = document.getElementById('workshop-modules');
  source.hidden = !meta.modules;
  source.textContent = meta.modules ? 'Specialist Workshop modules · ' + meta.modules.join(', ') : '';
  const benchTitle = meta.benchFile === 'm18.html' ? 'Policy X-Ray & evaporation lab · M' + activeId
    : meta.section ? 'Cloud auto-scaling lab · M' + activeId
      : cloudReplay ? 'Cloud rollout simulator' : 'Cascade workbench';
  benchFrame.title = benchTitle;
  document.getElementById('wb-title').textContent = benchTitle;
  for (const link of document.querySelectorAll('[data-workbench-link]')) link.href = benchPath;

  for (const tab of tabs) {
    const selected = tab.dataset.id === activeId;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }
  document.getElementById('lesson-article').setAttribute('aria-labelledby', `lesson-tab-${activeId}`);

  const idx = LESSONS.findIndex(l => l.id === activeId);
  prevBtn.disabled = idx === 0;
  nextBtn.disabled = idx === LESSONS.length - 1;
  progressLabel.textContent = `Lesson ${idx + 1} of ${LESSONS.length}`;

  if (updateHash) {
    history.replaceState(null, '', `#lesson-${activeId}`);
  }

  try {
    let md = cache.get(meta.id);
    if (!md) {
      const resp = await fetch(meta.file);
      if (!resp.ok) throw new Error(`HTTP ${resp.status} loading ${meta.file}`);
      md = await resp.text();
      cache.set(meta.id, md);
    }
    if (activeId !== meta.id) return;
    lessonBody.innerHTML = renderMarkdown(md);
    wireCopyButtons();
    if (jump) {
      const article = document.getElementById('lesson-article');
      article.focus({ preventScroll: true });
      article.scrollIntoView();
    }
  } catch (err) {
    if (activeId !== meta.id) return;
    lessonBody.innerHTML = `<p>Could not load <code>${escHtml(meta.file)}</code> (${escHtml(err.message)}). Serve <code>courses/specialist-cascade-lab/</code> over HTTP or open <a href="../bench/index.html">the workbench</a> directly.</p>`;
  }
}

for (const tab of tabs) {
  tab.addEventListener('click', () => {
    selectLesson(tab.dataset.id);
  });
  tab.addEventListener('keydown', event => {
    const index = tabs.indexOf(tab);
    const nextIndex = event.key === 'ArrowRight' ? (index + 1) % tabs.length
      : event.key === 'ArrowLeft' ? (index - 1 + tabs.length) % tabs.length
        : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : null;
    if (nextIndex === null) return;
    event.preventDefault();
    tabs[nextIndex].focus();
    selectLesson(tabs[nextIndex].dataset.id);
  });
}

prevBtn.addEventListener('click', () => {
  const idx = LESSONS.findIndex(l => l.id === activeId);
  if (idx > 0) {
    selectLesson(LESSONS[idx - 1].id, { jump: true });
  }
});

nextBtn.addEventListener('click', () => {
  const idx = LESSONS.findIndex(l => l.id === activeId);
  if (idx < LESSONS.length - 1) {
    selectLesson(LESSONS[idx + 1].id, { jump: true });
  }
});

function syncBenchHeight() {
  try {
    const doc = benchFrame.contentDocument;
    if (!doc) return;
    const main = doc.querySelector('main');
    if (!main) return;
    const h = Math.ceil(main.getBoundingClientRect().bottom + 28);
    benchFrame.height = String(Math.max(400, h));
  } catch {
    // Ignore cross-origin frame access if opened via file://.
  }
}

benchFrame.addEventListener('load', () => {
  syncBenchHeight();
  try {
    const doc = benchFrame.contentDocument;
    if (doc && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncBenchHeight);
      ro.observe(doc.querySelector('main') ?? doc.body);
    }
  } catch {
    // Ignore if unavailable.
  }
});

function followLessonLink() {
  const id = location.hash.match(/^#lesson-([1-9]\d*)$/)?.[1];
  if (!LESSONS.some(lesson => lesson.id === id)) return;
  selectLesson(id, { updateHash: false, jump: true });
}

window.addEventListener('hashchange', followLessonLink);
if (LESSONS.some(lesson => location.hash === '#lesson-' + lesson.id)) followLessonLink();
else selectLesson('1', { updateHash: false });
