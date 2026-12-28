(() => {
  'use strict';
  const {el, svg, button, toy, icon} = Ladder;
  const ink = '#364740', red = '#bc5b4f', gold = '#f1be62', cream = '#fff6df';
  const shape = (d, fill = 'none', stroke = ink) => svg('path', {d, fill, stroke});
  const art = (...pieces) => svg('svg', {viewBox: '0 0 108 96', width: 108, height: 96,
    'aria-hidden': 'true', 'stroke-width': 3, 'stroke-linecap': 'round',
    'stroke-linejoin': 'round'}, ...pieces);

  function mouth(sound) {
    const hum = sound === 'm';
    return art(shape('M17 42 Q36 23 45 27 L54 31 L63 27 Q72 23 91 42 Q55 91 17 42Z', '#ea9586'),
      hum ? shape('M17 42 Q54 51 91 42') :
        shape('M17 42 Q54 33 91 42 Q54 70 17 42Z', '#fffdf8'),
      hum ? shape('M8 29 Q1 39 8 50 M100 29 Q107 39 100 50 M44 17 Q54 10 64 17', 'none', '#986126') :
        shape('M27 45 Q51 50 82 45 M46 62 L40 79 M57 63 L57 84 M67 61 L74 79'));
  }

  // Only R1–R2 call this before a decision. Later cards stay entirely in print.
  function picture(word) {
    switch (word) {
      case 'sock': return art(shape('M25 10 H63 V48 L89 64 Q100 78 84 85 H34 Q25 83 25 72Z', '#74b4b0'),
        shape('M21 8 H67 V24 H21Z', cream), shape('M26 56 Q48 58 47 84 M74 57 Q60 68 65 84'));
      case 'sat':
      case 'sit': return art(shape('M27 16 V84 M79 57 V84 M25 57 H83', 'none'),
        shape('M18 13 Q34 6 38 14 V37 H18Z M20 51 H86 V63 H20Z', '#b27e53'),
        shape('M56 10 V39 M45 29 L56 40 L67 29', 'none', '#237062'));
      case 'tap': return art(shape('M12 40 H61 Q88 40 88 64 H72 Q72 55 62 55 H12Z M38 28 H49 V40 H38Z', '#b6c6c4'),
        shape('M26 20 H61 M44 12 V28'), shape('M80 70 Q66 88 80 89 Q94 88 80 70Z', '#78bdd1'));
      case 'pit': return art(shape('M8 54 Q55 20 100 54 Q52 87 8 54Z', '#846040'),
        shape('M19 58 Q53 27 90 57 M10 39 L25 30 M65 74 L91 68', 'none', '#b79062'));
      case 'pan': return art(shape('M15 46 L93 23 Q103 24 99 34 L65 48 Q66 77 39 77 Q12 76 15 46Z', '#6a8884'),
        shape('M14 46 C16 25 64 31 67 46 C65 69 14 69 14 46Z', '#334d49'));
      case 'cop': return art(shape('M54 8 Q67 23 87 20 Q91 68 54 88 Q17 68 21 20 Q41 23 54 8Z', '#4b7791'),
        shape('M54 23 L61 38 L78 40 L65 52 L68 69 L54 61 L40 69 L43 52 L30 40 L47 38Z', gold));
      case 'cut': return art(shape('M38 63 L84 11 L70 41 L46 66 M70 63 L24 11 L38 41 L62 66', '#b4c6c5'),
        ...[34, 74].map(cx => svg('circle', {cx, cy: 72, r: 12, stroke: red, 'stroke-width': 7, fill: 'none'})));
      case 'hat': return art(shape('M8 65 Q55 40 100 65 Q56 88 8 65Z', gold),
        shape('M25 61 L35 20 Q54 12 73 20 L83 61 Q52 70 25 61Z', '#e8ae4d'),
        shape('M27 51 Q54 57 81 51 L83 61 Q52 70 25 61Z', '#44877e'));
      case 'cot': return art(shape('M12 36 V79 M94 45 V79 M12 68 H94'),
        shape('M12 51 L30 40 H88 L94 50 V63 H12Z', '#84b8b2'),
        shape('M19 43 Q25 26 48 41 L41 51 H18Z', cream));
      case 'hot': return toy('soup', 110);
      case 'get red bag': return art(shape('M29 41 V31 Q54 -7 79 31 V41', 'none', red),
        shape('M20 35 H88 L93 84 Q54 89 15 84Z', red),
        shape('M30 43 H79 M30 51 L28 73', 'none', '#f2b69c'));
      case 'pack ten figs':
        return el('div', 'r-figs', ...Array.from({length: 10}, () => toy('fig', 43)));
      case 'set hot pan': return picture('pan');
      case 'get tan cap': return toy('cap', 110);
      case 'get big cup': return toy('cup', 126);
      case 'sip hot cup': return toy('cup', 96);
      case 'tap tin lid': return toy('lid', 100);
      case 'sip': return toy('mug', 94);
      default: return toy(word, 104);
    }
  }

  function show(ctx) {
    const {round, node, stage} = ctx;
    const reading = round.word || round.letter || round.item;
    const object = node.id === 'R2' ? round.item : reading;
    const token = node.id === 'R1' ? mouth(reading[0]) : null;
    stage.append(el('div', 'r-reveal tray',
      el('div', 'row', object && picture(object), token),
      el('strong', 'r-print r-label', reading)));
  }

  // A guide is a model, never independent evidence. Hide all choices while using it.
  function guideButton(ctx) {
    return button('Open sound guide', () => {
      ctx.help();
      ctx.state.guide = true;
      ctx.update();
    }, 'r-guide-button', icon('help'), 'Sound guide');
  }

  function guide(ctx) {
    const {stage, node, state} = ctx;
    ctx.instruct('Try each sound, then turn the card back.', 'r-sound-map');
    const current = node.sounds[state.model || 0];
    const choices = node.sounds.map((link, index) => {
      const b = button('Sound for ' + link.letter, () => {
        state.model = index;
        ctx.update();
        if (ctx.available(link.voice)) ctx.play(link.voice);
      }, 'r-sign r-print', link.letter);
      b.setAttribute('aria-pressed', String(current === link));
      return b;
    });
    stage.append(el('div', 'r-reading',
      el('div', 'tray r-guide', el('div', 'row', ...choices),
        el('div', 'r-model', el('b', 'r-print', current.letter), current.model)),
      button('Back to the card', () => {
        state.guide = false;
        ctx.update();
      }, 'primary', icon('back'), 'Back')));
  }

  function listen(ctx) {
    const {node, round, stage} = ctx;
    const sort = node.id === 'R1';
    const playable = ctx.available(round.voice);
    // On transfer the learner hears the word without a visual hint. An adult
    // can supply the missing recording on a separate card, with choices hidden.
    const blind = round.transfer;
    if (blind && ctx.state.partner) {
      ctx.instruct('Read aloud, then turn the card back.', 'r-partner');
      stage.append(el('div','r-reading',el('strong','r-print',round.item),
        button('Hide the word', () => {
          delete ctx.state.partner;
          ctx.update();
        }, 'primary',icon('back'),'Back')));
      return;
    }
    const token = round.item && !blind ? picture(round.item) : icon('sound', 49);
    const cue = blind && !playable ? button('Show grown-up cue', () => {
      ctx.state.partner = true;
      ctx.update();
    }, 'r-ear', icon('book'), 'Grown-up · Read aloud') : playable
      ? button('Listen again' + (round.item && !blind ? ' · ' + round.item : ''), () => ctx.play(round.voice),
        'r-ear', token, !blind && round.item && icon('sound'))
      : el('div', 'r-ear', round.item && token, el('span', 'r-model', 'Grown-up · ',
        round.item ? 'Name the picture.' : round.model));
    if (!playable && round.item && !blind) {
      cue.firstElementChild.removeAttribute('aria-hidden');
      cue.firstElementChild.setAttribute('role', 'img');
      cue.firstElementChild.setAttribute('aria-label', round.item);
    }
    const options = blind ? [...round.tiles] : ctx.shuffle([...round.tiles]);
    const tiles = options.map(ch => {
      const label = sort ? (ch === 'm' ? 'Hum' : 'Hiss') : ch;
      return button(label, () => {
        if (sort) {
          if (ch !== round.item[0]) return ctx.fail('Feel your lips as the word starts.', 'r-lips', 'HUM_HISS_CONFUSION');
          return ctx.win(label + ' at the start.', round.reveal);
        }
        if (ch !== round.letter) {
          const code = round.item ? 'FINAL_SIGN_MISMATCH' :
            'ai'.includes(round.letter) ? 'SHORT_VOWEL_SIGN_MISMATCH' :
            'pt'.includes(round.letter) ? 'CLEAN_STOP_MISMATCH' : 'SOUND_SIGN_MISMATCH';
          return ctx.fail('Find the shape that fits the sound.', 'r-sign-back', code);
        }
        ctx.win('That sign fits the sound.', 'r-sign-done');
      }, sort ? 'r-mouth' : 'r-sign r-post r-print', sort ? mouth(ch) : null, label);
    });
    stage.append(el('div', 'r-reading', cue, el('div', 'row r-posts', ...tiles), sort ? null : guideButton(ctx)));
  }

  // The same three wooden blocks support taps, a finger sweep, or a native keyboard range.
  function slider(ctx) {
    const {stage, round, state} = ctx;
    const tiles = [], fills = [];
    const rail = el('input', 'r-rail');
    rail.type = 'range';
    rail.min = '0';
    rail.max = '300';
    rail.step = '1';
    rail.setAttribute('aria-label', 'Join the sounds from left to right');
    const strip = el('div', 'r-strip');
    let position = state.position || 0;

    function paint(value, sound) {
      value = Math.max(0, Math.min(300, Math.round(value)));
      const i = Math.min(2, Math.floor((value - 1) / 100));
      if (sound && value > position && i > Math.floor((position - 1) / 100)) {
        const id = 'r-sound-' + round.word[i];
        if (ctx.available(id)) ctx.play(id);
        else ctx.foley(i + 2, 'marimba');
      }
      position = value;
      rail.value = String(value);
      rail.setAttribute('aria-valuetext', Math.floor(value / 100) + ' of 3 sounds joined');
      fills.forEach((fill, j) => fill.setAttribute('width', String(Math.min(100, Math.max(0, value - j * 100)))));
    }

    function settle() {
      state.position = position;
      ctx.update();
    }
    function outOfOrder() {
      state.position = 0;
      ctx.fail('Start on the left. Follow the line.', 'r-trace-back', 'SOUNDS_OUT_OF_ORDER');
    }
    rail.addEventListener('input', () => paint(Number(rail.value), true));
    rail.addEventListener('change', settle);

    let drag;
    [...round.word].forEach((letter, index) => {
      const fill = svg('rect', {x: 0, y: 0, width: 0, height: 100, fill: '#f4cb70'});
      const tile = button('Sound ' + (index + 1) + ' · ' + letter, () => {
        if (index > Math.floor(position / 100)) return outOfOrder();
        paint((index + 1) * 100, true);
        settle();
      }, 'r-block r-print',
      svg('svg', {viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true'}, fill),
      el('span', '', letter));
      tile.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return;
        drag = {id: event.pointerId, x: event.clientX, skip: index > Math.floor(position / 100)};
        tile.setPointerCapture(event.pointerId);
      });
      tile.addEventListener('pointermove', event => {
        if (!drag || drag.id !== event.pointerId || Math.abs(event.clientX - drag.x) < 5) return;
        drag.moved = true;
        if (drag.skip) return;
        const start = tiles[0].getBoundingClientRect().left;
        const end = tiles[2].getBoundingClientRect().right;
        paint(300 * (event.clientX - start) / (end - start), true);
      });
      tile.addEventListener('pointerup', event => {
        if (!drag || drag.id !== event.pointerId) return;
        const gesture = drag;
        drag = null;
        if (!gesture.moved) return;
        if (gesture.skip) return outOfOrder();
        // Let a sweep finish at the centre of the last block.
        if (position >= 245) paint(300, true);
        settle();
      });
      tile.addEventListener('pointercancel', () => { drag = null; paint(state.position || 0, false); });
      tiles.push(tile);
      fills.push(fill);
      strip.append(tile);
    });
    paint(position, false);
    const join = button('Join the sounds', () => {
      state.joined = true;
      ctx.update();
    }, 'r-join primary', 'Join', icon('next'));
    join.disabled = position !== 300;
    stage.append(el('div', 'r-reading', el('div', 'tray r-slide', strip, rail),
      el('div', 'row', guideButton(ctx), join)));
  }

  function reject(ctx, chosen) {
    const words = ctx.round.word.split(' ');
    const attempt = chosen.split(' ');
    const index = words.findIndex((w, i) => w !== attempt[i]);
    const word = words[index];
    const heard = attempt[index];
    if (index === 1) return ctx.fail('Check the word in the middle.', 'r-middle', 'MIDDLE_WORD_SKIPPED');
    if (word.slice(0, -1) === heard.slice(0, -1)) {
      return ctx.fail('Read through the last sound.', 'r-contrast', 'FINAL_CONSONANT_IGNORED_PICTURE_GUESS');
    }
    if (word[0] !== heard[0]) return ctx.fail('Start with the first sound.', 'r-front', 'INITIAL_SOUND_SUBSTITUTED');
    if (word[1] === heard[1]) {
      return ctx.fail('Check the sound just before the buzz.', 'r-inside', 'INNER_CONSONANT_MISSED');
    }
    ctx.fail('Try the short sound in the middle.', 'r-vowel',
      ctx.node.id === 'R5' ? 'MIDDLE_SOUND_SWAPPED' : 'SHORT_VOWEL_CONFUSION');
  }

  function choose(ctx) {
    const {stage, node, round, state} = ctx;
    const joined = node.id === 'R3';
    const vowel = node.id === 'R5';
    const ticket = node.id === 'R6';
    if (joined) ctx.instruct('Which word did you make?', 'r-pick');
    const box = el('div', 'r-reading');
    if (node.id === 'R4' && round.previous) {
      box.append(el('div', 'r-switch tray', el('span', 'r-print', round.previous), icon('next'),
        round.via && el('span', 'r-print', round.via), round.via && icon('next'),
        el('span', 'r-print', state.chosen || '…')));
    }
    if (vowel) {
      box.append(el('div', 'r-middle r-print tray', round.word[0],
        el('span', '', state.chosen ? state.chosen[1] : '·'), round.word[2]));
    }
    const options = round.options;
    const cards = options.map(word => {
      const label = vowel ? word[1] : word;
      const choice = button(label, () => {
        state.chosen = word;
        ctx.update();
      }, 'r-option r-print', label);
      choice.setAttribute('aria-pressed', String(state.chosen === word));
      return choice;
    });
    const confirm = button('Check my choice', () => {
      if (!state.chosen) return;
      const chosen = state.chosen;
      if (chosen !== round.word) {
        delete state.chosen;
        if (joined) { state.position = 0; state.joined = false; }
        return reject(ctx, chosen);
      }
      ctx.win(ticket ? 'All three words fit the order.' :
        vowel ? 'The middle sound changes the word.' :
        joined ? 'Three sounds make one word.' : 'You read to the end.', round.reveal);
    }, 'r-send primary', icon('check'), 'Check');
    confirm.disabled = !state.chosen;
    const extra = joined ? button('Slide again', () => {
      state.position = 0;
      state.joined = false;
      delete state.chosen;
      ctx.update();
    }, '', icon('repeat'), 'Slide') : guideButton(ctx);
    box.append(el('div', ticket ? 'r-tickets' : 'row r-cards', ...cards), el('div', 'row', extra, confirm));
    stage.append(box);
  }

  Ladder.register('R', ctx => {
    if (ctx.done) return show(ctx);
    if (ctx.state.guide) return guide(ctx);
    if (ctx.node.id === 'R1' || ctx.node.id === 'R2') return listen(ctx);
    if (ctx.node.id === 'R3' && !ctx.state.joined) return slider(ctx);
    return choose(ctx);
  });
})();
