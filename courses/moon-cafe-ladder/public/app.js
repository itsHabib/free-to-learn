(() => {
  'use strict';
  const {el, icon, button, toy} = Ladder;
  const {nodes, tracks} = Curriculum;
  const bar = document.getElementById('bar'), world = document.getElementById('world');
  const drawer = document.getElementById('kitchen'), notice = document.getElementById('notice');
  const byId = id => nodes.find(n => n.id === id);
  const family = key => tracks.find(t => t.id === key);
  const now = () => Date.now();
  const tag = (name, ...children) => el('span', name, ...children);
  const assign = (node, id) => { node.id = id; return node; };
  let progress, run = null, lastVoice, holding, storageOK = true;
  let drawerNode, lastRoute;

  function report(text) {
    notice.textContent = text;
    notice.hidden = false;
  }
  try {
    progress = Mastery.readProgress(localStorage.getItem(Mastery.STORAGE_KEY), nodes);
  } catch (error) {
    progress = Mastery.createProgress();
    storageOK = false;
    report('Playing without saving. The browser’s previous copy is untouched.');
  }
  function save() {
    if (!storageOK) return;
    try {
      localStorage.setItem(Mastery.STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      storageOK = false;
      report('This browser could not save. You can keep playing on this page.');
    }
  }
  Sound.setEnabled(progress.sound);
  function skill(node) { return Mastery.skill(progress, node.id); }
  function suggested(track = '') { return Mastery.recommend(progress, nodes, now(), track); }

  function navigate(hash) {
    if (location.hash !== '#' + hash) history.pushState(null, '', '#' + hash);
    route();
  }

  // A hold requires continuous contact or a continuously held keyboard key.
  function endHold() {
    if (!holding) return;
    Sound.cancel(holding.timer);
    holding.target.classList.remove('holding');
    holding = null;
  }
  function holdButton() {
    const label = 'Grown-ups · Hold for 2 seconds';
    const target = assign(button(label, () => {}, 'hold',
      icon('adult', 24), tag('hold-label', 'Grown-ups', el('small', '', 'Hold 2s'))), 'parent');
    target.setAttribute('aria-haspopup', 'dialog');
    function start(source) {
      if (holding || drawer.open || document.hidden) return;
      target.classList.add('holding');
      const timer = Sound.later(2000, () => {
        if (!holding || !target.isConnected) return;
        endHold();
        showDrawer();
      });
      holding = {target, source, timer};
    }
    target.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !e.isPrimary) return;
      target.setPointerCapture(e.pointerId);
      start(e.pointerId);
    });
    target.addEventListener('pointermove', e => {
      if (holding?.source !== e.pointerId) return;
      const r = target.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) endHold();
    });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) target.addEventListener(name, endHold);
    target.addEventListener('contextmenu', e => e.preventDefault());
    target.addEventListener('keydown', e => {
      if (![' ', 'Enter'].includes(e.key)) return;
      e.preventDefault();
      if (!e.repeat) start(e.key);
    });
    target.addEventListener('keyup', endHold);
    return target;
  }
  window.addEventListener('blur', endHold);
  window.addEventListener('pagehide', endHold);
  document.addEventListener('visibilitychange', endHold);

  function header(onHome) {
    const brand = button('Moon Café home', () => navigate('home'), 'brand',
      onHome ? el('img') : icon('back', 21), tag('', 'Moon Café'));
    if (onHome) {
      brand.firstChild.src = 'mark.svg';
      brand.firstChild.alt = '';
    }
    const sound = assign(button('Voice and toy sounds', () => {
      progress.sound = !progress.sound;
      Sound.setEnabled(progress.sound);
      save();
      showSound();
      if (run) renderTurn(false);
      if (progress.sound) Sound.foley(3, 'marimba');
    }, 'sound'), 'sound');
    function showSound() {
      sound.replaceChildren(icon(progress.sound ? 'sound' : 'mute', 24));
      sound.setAttribute('aria-pressed', String(progress.sound));
      sound.title = progress.sound ? 'Mute sound' : 'Turn sound on';
    }
    showSound();
    bar.replaceChildren(brand, el('div', 'bar-actions', sound, holdButton()));
  }

  const intros = {
    M: ['Supper for Kit', 'Help Kit order enough soup. Pick the ticket with one dot for each bowl.'],
    R: ['A sound for Dot', 'Dot sorts words by ear. Listen for a hum or a hiss.'],
    P: ['Keep the soup dry', 'Rain is coming. Help Kit load the van and keep the soup dry.'],
    C: ['Cocoa for everyone', 'More guests are coming. Keep the cocoa tasting just the same.'],
  };
  const roomNames = {M:'Count & share', R:'Listen & read', P:'Plan & test', C:'Measure & move'};
  const roomDetails = {M:'Bowls to equal groups', R:'First sounds to orders', P:'Soup runs to new rules', C:'Cocoa to a Moon landing'};
  function home() {
    const next = suggested(), id = next.id, resumed = progress.drafts[id];
    const first = !resumed && id.endsWith('1') && !skill(next).turns;
    const [title, intro] = first ? intros[id[0]] : [next.title, next.rounds.find(r =>
      r.id === (resumed?.round ?? Mastery.nextRound(skill(next), next, now(), progress.mode).id)).prompt];
    const prompt = button((resumed ? 'Continue ' : 'Play ') + next.title,
      () => navigate(id), 'primary start', icon('play', 21), resumed ? 'Continue' : 'Play');
    const illustration = el('div', 'shop');
    if (first && id === 'M1') {
      const art = el('img', 'shop-scene');
      art.alt = 'Three bowls of soup and a blank order ticket at Moon Café.';
      art.src = 'counter.svg';
      illustration.append(art);
    } else {
      illustration.classList.add('shop-preview');
      illustration.append(toy('moon', 88), toy(next.toy, 185));
    }
    const copy = el('div', 'hero-copy', el('p', 'eyebrow', resumed ? 'Where we left off' : 'At the café'),
      el('h1', '', title), el('p', 'lead', intro), prompt);
    const rooms = tracks.map(t => button(roomNames[t.id], () => navigate(t.id),
      'room room-' + t.id, tag('shelf', toy(t.toy, 100)),
      tag('room-copy', el('strong', '', roomNames[t.id]), el('small', '', roomDetails[t.id])), icon('next', 21)));
    world.replaceChildren(el('section', 'hero', copy, illustration),
      el('section', 'pantry', el('h2', '', 'Choose a game'), el('nav', 'rooms', rooms)),
      el('p', 'read-together', icon('book', 20), 'Read together. Recorded prompts have a', icon('sound', 19), 'button.'),
      el('nav', 'row',
        Object.assign(el('a', 'lab-link', '← Course Overview'), { href: '/moon-cafe-ladder.html' }),
        Object.assign(el('a', 'lab-link', 'Visual Physics-Calculus →'), { href: '/courses/visual-physics-calculus/' })));
  }

  function trackView(track) {
    const games = nodes.filter(node => node.id[0] === track.id);
    const list = el('div', 'game-list');
    for (const n of games) {
      const saved = progress.drafts[n.id];
      list.append(button(n.title, () => navigate(n.id), 'game-entry',
        tag('entry-figure', toy(n.toy, 69)), tag('room-copy',
          el('small', '', saved ? 'Continue' : 'Game ' + n.id[1]), el('strong', '', n.title)), icon('play', 20)));
    }
    world.replaceChildren(el('section', 'track-view', el('p', 'eyebrow', roomDetails[track.id]),
      el('h1', '', roomNames[track.id]), list));
  }

  // Route #M1 uses the scheduler. A named case, e.g. #M1/bowl-3, is a rehearsal with no saved evidence.
  function route() {
    if (drawer.open) drawer.close();
    endHold();
    Sound.clear();
    Sound.stopVoice();
    lastVoice = null;
    lastRoute = location.href;
    run = null;
    const [id, which] = location.hash.slice(1).split('/');
    const track = family(id), node = byId(id);
    header(!track && !node);
    if (track) trackView(track);
    else if (node) {
      const rehearsal = which && node.rounds.find(r => r.id === which);
      const book = rehearsal ? Mastery.createProgress() : progress;
      const draft = Mastery.begin(book, node, now());
      if (rehearsal) { draft.round = rehearsal.id; draft.assisted = true; }
      const round = node.rounds.find(r => r.id === draft.round);
      run = {node, round, draft, book, done: false, rehearsal: Boolean(rehearsal)};
      renderTurn(true);
    } else home();
    world.focus({preventScroll: true});
    window.scrollTo(0, 0);
  }

  function shuffled(list, key) {
    const copy = Array.from(list);
    let seed = 73;
    for (const ch of key) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619) >>> 0;
    for (let i = copy.length - 1; i > 0; i--) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const j = Math.floor(seed / 4294967296 * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function contrast(ctx) {
    const {node, stage} = ctx, {draft, book} = run;
    const code = draft.contrast, example = node.errors[code];
    ctx.instruct(example.hint, example.voice);
    const pair = el('div', 'pair');
    for (const key of ctx.shuffle(['a', 'b'])) {
      const caption = key === 'a' ? example.left : example.right;
      const pieces = [example[key]].flat();
      const visual = tag('compare-art', pieces.map(item =>
        (node.id[0] !== 'R' || node.id === 'R1') && Ladder.hasToy(item) ? toy(item, pieces.length <= 2 ? 64 : 40) : tag('compare-word', item.text ?? item)));
      const option = button(caption, () => {
        if (key === 'a') {
          Mastery.mistake(book, node, code, now());
          draft.feedback = 'Look at the other side.';
          Sound.foley(1);
        } else {
          Mastery.repair(book, node);
          draft.feedback = 'Back to your turn.';
          Sound.foley(3, 'marimba');
        }
        draft.feedbackVoice = '';
        renderTurn(true);
      }, 'compare-piece', visual, tag('', caption));
      pair.append(option);
    }
    stage.append(pair);
  }

  function renderTurn(speak) {
    const active = run;
    const {node, round, draft, book, done, rehearsal} = active;
    const track = family(node.id[0]);
    const focus = document.activeElement, oldStage = document.getElementById('stage');
    const selector = 'button, input, a';
    const focusIndex = oldStage ? Array.from(oldStage.querySelectorAll(selector)).indexOf(focus) : -1;
    const focusLabel = focus.getAttribute('aria-label');
    let prompt = round.prompt, voiceId = round.voice;
    const stage = assign(el('div', 'stage'), 'stage');
    const canAct = () => run === active && !active.done && stage.isConnected;
    Sound.clear();
    const ctx = {
      node, round, stage, done, state: draft.state, hinted: draft.hinted,
      index: node.rounds.indexOf(round), persist: save,
      instruct(text, cue) { prompt = text; voiceId = cue; },
      play: Sound.play, available: Sound.available, foley: Sound.foley,
      after(ms, callback) { Sound.later(ms, () => { if (canAct()) callback(); }); },
      shuffle: list => shuffled(list, [node.id, round.id, draft.seed, draft.contrast].join('-')),
      help() { draft.assisted = true; draft.hinted = true; save(); },
      update() {
        if (!canAct()) return;
        draft.feedback = draft.feedbackVoice = '';
        renderTurn(true);
      },
      win(text, cue) {
        if (!canAct()) return;
        active.done = true;
        draft.feedback = text;
        draft.feedbackVoice = cue || '';
        Mastery.complete(book, node, now());
        save();
        Sound.stopVoice();
        Sound.foley(4, 'marimba');
        renderTurn(true);
      },
      fail(text, cue, code) {
        if (!canAct()) return;
        Mastery.mistake(book, node, code, now());
        draft.feedback = text;
        draft.feedbackVoice = cue || '';
        save();
        Sound.stopVoice();
        renderTurn(true);
      }
    };

    if (draft.contrast) contrast(ctx);
    else Ladder.render(ctx);
    if (done) {
      stage.querySelectorAll('button,input:not(.c-fold)').forEach(b => { b.disabled = true; });
      prompt = draft.feedback;
      voiceId = draft.feedbackVoice;
    }
    const label = button(roomNames[track.id], () => navigate(track.id),
      'crumb', icon('map', 20), roomNames[track.id]);
    const heading = el('div', 'turn-head', label, tag('turn-name', node.title));
    const question = assign(el('h1', 'question', prompt), 'prompt');
    question.setAttribute('aria-live', 'polite');
    const ask = el('div', 'ask', question);
    if (Sound.available(voiceId) && !stage.querySelector('button.r-ear')) {
      ask.append(button('Listen to the prompt', () => Sound.play(voiceId), 'listen', icon('sound')));
    }
    const container = el('section', 'turn' + (done ? ' done' : ''), heading, ask, stage);
    if (rehearsal) container.classList.add('rehearsal');
    if (done) {
      const nextNode = Mastery.ready(skill(node)) && !rehearsal ? suggested() : node;
      const next = assign(button('Next game', () => navigate(nextNode.id),
        'primary', 'Next', icon('next', 20)), 'next');
      container.append(el('div', 'turn-foot',
        button('Finish for now', () => navigate('home'), 'plain', icon('home', 21), 'All done'), next));
    } else {
      const note = assign(el('p', 'response', draft.feedback), 'feedback');
      note.setAttribute('role', 'status');
      container.append(note);
      if (draft.contrast) {
        container.append(el('div', 'turn-foot', button('Go back to games', () => navigate(track.id),
          'plain', icon('back', 20), 'Games')));
      } else {
        const hint = button('Show a hint', () => {
          ctx.help();
          draft.feedback = node.hint;
          draft.feedbackVoice = round.hintVoice || node.hintVoice;
          renderTurn(false);
          Sound.play(draft.feedbackVoice);
        }, 'plain', icon('help', 21), 'Hint');
        const restart = button('Start this turn again', () => {
          draft.state = {};
          draft.assisted = true;
          draft.feedback = draft.feedbackVoice = '';
          lastVoice = null;
          renderTurn(true);
        }, 'plain', icon('reset', 21), 'Again');
        container.append(el('div', 'turn-foot', restart, hint));
      }
    }
    world.replaceChildren(container);
    if (focusIndex >= 0) {
      const all = [...stage.querySelectorAll(selector)];
      const replacement = all.find(b => focus.dataset.focus && b.dataset.focus === focus.dataset.focus)
        || all.find(b => focusLabel && b.getAttribute('aria-label') === focusLabel) || all[focusIndex];
      const go = done ? document.getElementById('next') : replacement;
      if (go && !go.disabled) go.focus({preventScroll:true});
    }
    const cue = draft.contrast && draft.feedbackVoice && Sound.available(draft.feedbackVoice)
      ? draft.feedbackVoice : voiceId;
    if (speak && cue && cue !== lastVoice) Sound.play(cue);
    lastVoice = cue;
    save();
  }

  // This is a family view of observations, never a diagnosis or a lock on a game.
  const phaseNames = {new:'Not tried', practice:'Practising', repair:'Try a contrast', transfer:'New settings',
    waiting:'Come back later', revisit:'Ready to revisit', mastered:'Mastered'};
  function showDrawer() {
    Sound.clear();
    Sound.silence();
    drawerNode = run?.node || suggested();
    fillDrawer();
    drawer.showModal();
    drawer.scrollTop = 0;
  }
  function modeButtons() {
    const group = el('div', 'modes');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Who is deciding?');
    for (const [id, text] of [['solo', 'Child Solo'], ['adult', 'With Adult']]) {
      const b = button(text, () => {
        Mastery.setMode(progress, id);
        save();
        fillDrawer();
        drawer.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
      }, '', text);
      b.setAttribute('aria-pressed', String(id === progress.mode));
      group.append(b);
    }
    return group;
  }
  function map() {
    const graph = el('div', 'skill-map');
    for (const track of tracks) {
      const column = el('div', 'chain', el('strong', '', track.title));
      const games = nodes.filter(n => n.id[0] === track.id);
      for (const n of games) {
        const phase = Mastery.phase(skill(n), now());
        const b = button(n.id + ' · ' + n.title + ' · ' + phaseNames[phase], () => {
          drawerNode = n;
          fillDrawer();
          const focus = drawer.querySelector('.ob-head button');
          focus.focus({preventScroll:true});
          drawer.scrollTop = 0;
        }, 'map-stop ' + phase, n.id,
        phase === 'mastered' ? icon('check', 15) : phase === 'repair' ? icon('help', 15) : null);
        b.title = n.title;
        if (n === drawerNode) b.setAttribute('aria-current', 'step');
        column.append(b);
      }
      graph.append(column);
    }
    const links = nodes.flatMap(n => n.requires.filter(k => k[0] !== n.id[0] || Number(k[1]) + 1 !== Number(n.id[1])).map(k => tag('', k + ' → ' + n.id)));
    return el('section', 'graph', el('h3', '', 'How the skills connect'),
      el('p', '', 'Choose a step to see what it builds on. The landing uses the ramp again.'), graph,
      el('p', 'crossings', 'Paths meet at ', links));
  }

  function fillDrawer() {
    const n = drawerNode, s = skill(n);
    const which = Mastery.phase(s, now());
    const nextTime = which === 'waiting' ? ' · ' + new Date(s.revisitAt).toLocaleString(undefined,
      {weekday:'short', hour:'numeric', minute:'2-digit'}) : '';
    const title = assign(el('h2', '', 'At the kitchen table'), 'drawer-title');
    const close = button('Close grown-up drawer', () => drawer.close(), 'plain close', icon('close', 21));
    const action = button('Play ' + n.id, () => { drawer.close(); navigate(n.id); },
      'primary', icon('play', 16), 'Play ' + n.id);
    const observation = el('section', 'observation',
      el('div', 'ob-head', el('h3', '', n.id + ' · ' + n.title), action),
      el('p', '', n.goal), el('p', 'evidence', phaseNames[which] + nextTime),
      el('p', 'summary', `${s.wins.length} of 3 new tasks solved alone · ${s.masteredAt ? 'Revisited' : 'Revisit pending'} · ${s.guided} helped`));
    if (n.requires.length) observation.append(el('p', 'summary', 'Builds on ' + n.requires.join(' and ')));
    const activity = el('section', 'tonight', el('h3', '', 'Tonight · 30 seconds'), el('p', '', n.home));
    const flags = el('section', 'needs', el('h3', '', 'Active misconceptions'));
    let issues = 0;
    for (const item of nodes) {
      const errors = Mastery.activeErrors(skill(item));
      for (const code of errors) {
        const title = item.errors[code].title;
        const jump = button(item.id + ' · ' + title, () => { drawerNode = item; fillDrawer(); drawer.scrollTop = 0; },
          'issue', item.id + ' · ' + title, icon('up', 16));
        jump.title = code;
        flags.append(jump);
        issues++;
      }
    }
    if (!issues) flags.append(el('p', '', 'No open contrasts.'));
    const detail = el('details', 'guide',
      el('summary', '', 'What counts as mastery?'),
      el('p', '', 'After practice, look for three different tasks solved on the first try without help. A fourth, different task opens at least 24 hours later. Help on that task starts another 24-hour wait.'),
      el('p', '', 'A miss opens a comparison. The repair, a hint, a restart or a shared turn counts as helped. A fresh independent answer clears the flag.'),
      el('p', '', 'These are observations of play. Check again with real objects.'),
      el('p', '', 'Read prompts aloud if a recording is missing. Choose With Adult if you help decide.'),
      el('p', '', storageOK ? 'Progress stays in this browser on this device.' : 'This page is playing without saving.'));
    drawer.replaceChildren(el('div', 'drawer-head', title, close), modeButtons(),
      el('p', 'mode-note', progress.mode === 'solo' ? 'Record independent choices.' : 'Shared turns never earn mastery.'),
      activity, observation, flags, map(), detail);
  }
  drawer.addEventListener('click', e => {
    const box = drawer.getBoundingClientRect();
    if (e.target === drawer && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) drawer.close();
  });

  window.addEventListener('popstate', route);
  window.addEventListener('hashchange', () => { if (location.href !== lastRoute) route(); });
  window.addEventListener('cue-missing', event => {
    if (run && event.detail === lastVoice) renderTurn(false);
    report('The recording could not play. Read this turn together.');
  });
  document.addEventListener('click', event => {
    if (event.target.closest('button:not(:disabled)') && progress.sound && !drawer.open) Sound.foley();
  }, true);

  route();
})();
