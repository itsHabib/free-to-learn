// The child places the moves. The belt runs only after a prediction.
(() => {
  'use strict';
  const {el, svg, button, toy, icon} = Ladder;
  const div = (cls, ...children) => el('div', cls, ...children);
  const mark = (name, size = 42) => toy(name === 'bowl' ? 'p-dish' : name, size);
  const arrow = () => icon('next', 19);
  const nameOf = key => ({kit:'Kit', plum:'Plum', dot:'Dot', 'p-lamp':'Light'}[key] ||
    key[0].toUpperCase() + key.slice(1));
  const key = (label, image, tap) => button(label, tap, 'p-key', image, el('span', '', label));
  const spoken = (c, action, id, code) => c[action](c.node.cues[id], 'p-' + id, code);
  const fail = (c, id, code) => spoken(c, 'fail', id, code);
  const win = (c, id) => spoken(c, 'win', id);
  const path = (d, fill = 'none', attrs = {}) => svg('path', {d, fill, ...attrs});
  const dot = (cx, cy, r, fill) => svg('circle', {cx, cy, r, fill});
  const box = (x, y, width, height, rx, fill) => svg('rect', {x,y,width,height,rx,fill});
  const drawing = (w, h, size, ...parts) => svg('svg', {
    viewBox:'0 0 ' + w + ' ' + h, width:size, height:size * h / w, 'aria-hidden':'true',
    stroke:'#334742', 'stroke-linejoin':'round', 'stroke-linecap':'round', 'stroke-width':2.3,
  }, ...parts);

  // The lunch box lid pivots on the back edge. Both control cards share that hinge.
  function lunchBox(open, size) {
    return drawing(80, 80, size,
      open && path('M9 39 L13 11 Q40 6 67 11 L71 39 Z', '#d39556'),
      open && path('M17 35 L20 16 H60 L63 35 Z', '#f9deb0', {stroke:'#ab7343'}),
      path('M8 39 H72 L69 66 Q68 71 62 71 H18 Q12 71 11 66Z', '#d69855'),
      open ? path('M8 39 L16 30 H64 L72 39 L63 46 H17Z', '#94603c')
        : box(6,31,68,15,5,'#e9b66c'),
      box(34,43,12,12,3,'#f4db8b'),
      path('M19 61 H35 M55 64 H62', 'none', {stroke:'#a76a3b'}));
  }
  Ladder.addToy('p-lift', size => lunchBox(true, size));
  Ladder.addToy('p-close', size => lunchBox(false, size));
  Ladder.addToy('p-dish', size => drawing(64,64,size,
    path('M5 26 Q7 49 26 53 H38 Q57 49 59 26Z', '#85beb8'),
    path('M5 26 Q32 14 59 26 Q32 38 5 26Z', '#fff9e6'),
    path('M12 36 Q30 44 52 36', 'none', {stroke:'#fff7df'})));
  Ladder.addToy('p-pin-spoon', size => drawing(64,64,size,
    path('M32 34 V55', 'none', {'stroke-width':6}),
    svg('ellipse',{cx:32,cy:29,rx:9,ry:12,fill:'#dadcd7'}),
    path('M23 4 H41 L32 14Z','#ad5561',{stroke:'#96384c'})));
  Ladder.addToy('p-lamp', size => drawing(64,64,size,
    path('M22 19 Q21 3 32 3 Q43 3 42 19'),
    box(17,19,30,34,8,'#f6c769'), box(14,14,36,8,4,'#43877f'), box(14,49,36,8,4,'#43877f'),
    path('M32 42 V29 M5 27 L10 30 M5 41 L10 39 M59 27 L54 30 M59 41 L54 39','none',
      {stroke:'#ad6a22','stroke-width':3})));

  function truck({load, lid, splash, light}) {
    const wheel = x => svg('g', {}, dot(x,102,14,'#394941'), dot(x,102,7,'#f7deb5'));
    return drawing(188,120,182,
      light && path('M155 71 L185 57 V94 L155 83Z','#ffe5a0',{stroke:'none'}),
      box(10,56,95,40,9,'#e5ab4c'),
      path('M21 87 H88 M25 79 H49', 'none', {stroke:'#bd7b37'}),
      box(100,36,56,60,13,'#66aec0'), box(114,45,31,22,5,'#fff9e6'),
      path('M120 51 H137', 'none', {stroke:'#cfdfdb'}),
      dot(155,77,6, light ? '#fcdf7a' : '#faf5df'),
      load && path('M27 53 Q31 74 56 74 Q81 74 85 53Z','#b75661'),
      load && svg('ellipse',{cx:56,cy:53,rx:29,ry:7,fill:'#ffda7c'}),
      lid && svg('g', {class:'p-arrive'},
        path('M21 54 A35 33 0 0 1 91 54Z','#baddde'), box(47,16,18,6,3,'#e8ad53'),
        path('M32 44 Q35 34 44 31','none',{stroke:'#fff9e6','stroke-width':4})),
      splash && path('M44 42 L39 31 M55 39 V21 M67 41 L73 29',
        'none',{stroke:'#327ba1','stroke-width':5}),
      wheel(38), wheel(134));
  }

  function yard(sky, opts) {
    const skyBox = div('p-window' + (sky === 'moon' ? ' p-night' : ''), mark(sky, 54),
      opts.checked && div('p-stamp', icon('check', 18)));
    const cargo = [opts.load ? 'soup loaded' : 'empty', opts.lid && 'lid on', opts.light && 'light on',
      opts.checked && 'sky checked', opts.rolling && 'rolling'].filter(Boolean).join(', ');
    return scene('p-yard', sky + ', ' + cargo, skyBox, div('p-van' + (opts.rolling ? ' p-go' : ''), truck(opts)));
  }

  function scene(cls, label, ...items) {
    const node = div(cls, ...items);
    node.setAttribute('role', 'img');
    node.setAttribute('aria-label', label);
    return node;
  }

  function sequence(c, game) {
    const {round:r, state:s} = c;
    const step = s.step ?? Number(!!(r.loaded || r.opened));
    let moves;
    if (r.food) {
      const inside = r.unpack ? step < 2 : step >= 2;
      const open = step > 0 && step < 3;
      const food = div('p-food' + (inside ? ' p-inside' : ''), mark(r.food, 65));
      game.append(scene('p-box-scene', [open ? 'Open' : 'Closed', 'box,', r.food,
        inside ? 'inside' : 'outside'].join(' '), lunchBox(open, 158), (!inside || open) && food));
      moves = [['Lift', 'p-lift'], [r.unpack ? 'Take' : 'Pack', r.food], ['Close', 'p-close']];
    } else {
      game.append(yard(r.sky, {load:step > 0, checked:step > 1, lid:step > 1 && r.sky === 'rain',
        splash:s.splash, rolling:c.done}));
      moves = [['Load', 'soup'], ['Look', 'eye'], ['Drive', 'truck']];
    }
    if (!r.food && !c.done && step > 0 && (!r.loaded || step > 1)) {
      if (step === 1) c.instruct('Soup loaded. Look outside to check for rain.', 'p-loaded');
      else if (r.sky === 'rain') c.instruct('The rain lid is on. Send the truck.', 'p-rain');
      else c.instruct('Dry tonight. Send the truck without a lid.', 'p-dry');
    }
    const image = (what, size) => what === 'eye' ? icon('eye', size) : mark(what, size);
    const act = i => {
      s.splash = false;
      if (i < step) return fail(c, 'again', 'STEP_REPEATED');
      if (i > step) {
        if (r.food) return step === 0 ? fail(c, 'closed', 'BOX_CLOSED') : fail(c, 'food', 'BOX_UNFINISHED');
        if (step === 0) return fail(c, 'load', 'LOAD_SKIPPED');
        s.splash = r.sky === 'rain';
        return fail(c, s.splash ? 'splash' : 'look', 'SKY_SKIPPED');
      }
      s.step = step + 1;
      if (s.step === moves.length) return win(c, r.food ? 'packed' : 'rolling');
      c.update();
    };
    game.append(div('p-tape', ...moves.map((move, i) =>
      div('p-slot', i < step ? image(move[1], 34) : el('span', '', String(i + 1))))),
      div('p-keys', ...c.shuffle([0,1,2]).map(i => key(moves[i][0], image(moves[i][1], 47), () => act(i)))));
  }

  function optional(c, game) {
    const {round:r, state:s} = c;
    const food = r.extra === 'spoon';
    const send = food ? 'tray' : 'truck';
    game.append(div('p-guide', div('p-branch', mark(r.test), arrow(), mark(r.extra)),
      arrow(), mark(send)));
    if (food) {
      game.append(scene('p-shelf', r.item + (s.extra ? ' with spoon' : ' alone'),
        div('p-snack' + (c.done ? ' p-go' : ''), mark(r.item, 75), s.extra && mark('spoon', 60))));
    } else {
      game.append(yard(r.item, {load:true, lid:s.extra && r.extra === 'lid',
        light:s.extra && r.extra === 'p-lamp', rolling:c.done}));
    }
    const act = move => {
      const match = r.item === r.test;
      if (move === send) {
        if (match && !s.extra) return fail(c, 'skip', 'IF_SKIPPED');
        return win(c, 'delivered');
      }
      if (!match) return fail(c, 'extra', 'IF_ALWAYS');
      if (s.extra) return fail(c, 'twice', 'IF_TWICE');
      s.extra = true;
      c.update();
    };
    game.append(div('p-keys', ...c.shuffle([r.extra, send]).map(move => key(
      move === send ? food ? 'Serve' : 'Drive' : nameOf(move), mark(move, 50), () => act(move)))));
  }

  const category = (r, item) => Number(item !== r.kinds[0]);
  const place = (r, item) => r.homes[category(r, item)];

  function fork(r, dishes = r.homes) {
    const strip = div('p-guide');
    for (const i of [0, 1]) {
      const pieces = i === 0 ? [r.kinds[0]] : r.kinds.slice(1);
      strip.append(scene(i === dishes.length ? 'p-branch p-fill' : 'p-branch', pieces.join(' or ') + ' to ' + (dishes[i] || 'blank'),
        ...pieces.map(item => mark(item, 32)), arrow(),
        dishes[i] ? mark(dishes[i], 37) : div('p-blank', '?')));
    }
    return strip;
  }

  function dishes(c, act, disabled = false) {
    return div('p-keys', ...c.shuffle(['bowl', 'tray']).map(dish => {
      const b = key(nameOf(dish), mark(dish, 50), () => act(dish));
      b.disabled = disabled;
      return b;
    }));
  }

  function choice(c, game) {
    const {round:r, state:s} = c;
    const act = dish => {
      s.dish = dish;
      if (dish === place(r, r.item)) return win(c, 'sorted');
      return category(r,r.item) ? fail(c, 'other', 'ELSE_MISSED') : fail(c, 'dish', 'FORK_REVERSED');
    };
    game.append(fork(r), scene('p-shelf', r.item + (s.dish ? ' in ' + s.dish : ''),
      div('p-stack', mark(r.item, 69), s.dish && mark(s.dish, 90))), dishes(c, act));
  }

  // A prediction occupies the pocket immediately below its input. No
  // checking happens as the child places or swaps cards on the belt.
  function belt(row, {out = [], cursor, fault, pin, choose, limit = row.length} = {}) {
    const cells = row.map((item, i) => {
      const label = 'Place ' + (i + 1) + ', ' + (item || 'empty');
      const waits = i >= limit;
      const cell = choose ? button('Mark ' + label.toLowerCase(), () => choose(i), 'p-cell')
        : div('p-cell');
      if (choose) cell.setAttribute('aria-pressed', String(pin === i));
      else {
        cell.setAttribute('role', 'img');
        cell.setAttribute('aria-label', label + (out[i] ? ' to ' + out[i] : '') +
          (waits ? ', wait for next order' : '') + (fault === i ? ', first slip' : ''));
      }
      if (waits) cell.classList.add('p-wait');
      else if (cursor === i) cell.classList.add('p-focus');
      if (fault === i) cell.classList.add('p-slip');
      cell.append(item ? mark(item, 44) : div('p-blank', String(i + 1)));
      if (!choose || out.length) {
        const card = out[i] === 'swap' ? icon('repeat', 27) : out[i] ? mark(out[i], 35) : waits ? icon('pause',23) : null;
        cell.append(div('p-pocket', card));
      }
      if (pin === i) cell.append(div('p-pin', icon('down', 20)));
      return cell;
    });
    return div('p-belt', ...cells);
  }

  function controls(back, go, label = 'Run') {
    const undo = button('Undo last card', back || (() => {}), 'p-undo', icon('undo'));
    undo.disabled = !back;
    const run = button(label, go || (() => {}), 'primary p-run', icon('play'), label);
    run.disabled = !go;
    return div('p-keys', undo, run);
  }

  // The switch follows the child's last prediction. Its two positions
  // carry no information from the reference run before the child commits.
  function rocker(c, moves, pick, full) {
    const names = c.shuffle([c.round.start, c.round.other]);
    const picked = names.indexOf(moves.at(-1));
    const knob = picked < 0 ? 'p-knob' : picked ? 'p-knob p-right' : 'p-knob p-left';
    const buttons = names.map(friend => {
      const b = key(nameOf(friend), mark(friend, 43), () => pick(friend));
      b.disabled = full;
      return b;
    });
    return div('p-rocker', buttons[0], div('p-switch', div(knob)), buttons[1]);
  }

  // A bell changes the holder once. Ordinary pieces leave it unchanged.
  function switchTrace(r) {
    const steps = [];
    let holder = r.start, rings = 0;
    for (const [i, item] of r.row.entries()) {
      if (item === 'bell') {
        holder = holder === r.start ? r.other : r.start;
        rings++;
      } else {
        steps.push({i, holder, rings});
      }
    }
    return steps;
  }

  function plan(c, game) {
    const {round:r, state:s} = c;
    const memory = !!r.start;
    const steps = memory ? switchTrace(r) : r.row.map((item,i) => ({i,holder:place(r,item)}));
    const moves = s.moves || [];
    const count = r.count ?? steps.length;
    const out = r.row.map(item => item === 'bell' ? 'swap' : null);
    for (const [n, move] of moves.entries()) out[steps[n].i] = move;
    if (s.old) out[s.fault] = s.old;

    const edit = next => {
      s.moves = next;
      delete s.fault;
      delete s.old;
      c.update();
    };
    const run = () => {
      for (let n = 0; n < Math.min(count, moves.length); n++) {
        const {holder, rings, i} = steps[n];
        if (moves[n] === holder) continue;
        s.moves = moves.slice(0,n);
        s.fault = i;
        s.old = moves[n];
        if (memory) {
          if (!rings) return fail(c, 'early', 'SWITCH_EARLY');
          if (r.row[i - 1] !== 'bell') return fail(c, 'memory', 'SWITCH_RESET');
          return rings % 2 === 0 ? fail(c, 'even', 'SWITCH_EVEN') : fail(c, 'missed', 'SWITCH_MISSED');
        }
        return n > 0 && moves[n] === moves[n - 1] ? fail(c,'once','DECIDED_ONCE')
          : fail(c, 'dish', 'FORK_REVERSED');
      }
      if (moves.length !== count) {
        s.fault = Math.min(count, moves.length);
        return moves.length < count ? fail(c, 'few', 'LOOP_SHORT') : fail(c, 'many', 'LOOP_LONG');
      }
      win(c, memory ? 'remembered' : 'loop');
    };

    if (memory) {
      game.append(div('p-guide',
        scene('p-start', 'Start with ' + nameOf(r.start), icon('play', 17), mark(r.start)),
        scene('p-branch', 'Bell swaps friends', mark('bell', 34), arrow(),
          mark(r.start, 34), icon('repeat', 20), mark(r.other, 34))));
    } else {
      game.append(fork(r), scene('p-count', count + ' turns', icon('repeat', 21), String(count),
        ...Array.from({length:count}, (_,i) => div(i < moves.length ? 'p-bead p-filled' : 'p-bead'))));
    }
    game.append(belt(r.row, {out, limit:memory ? r.row.length : count, cursor:!c.done && steps[moves.length]?.i, fault:s.fault}));
    const pick = item => edit([...moves,item]);
    const full = moves.length === steps.length;
    if (memory) game.append(rocker(c, moves, pick, full));
    if (c.done) return;
    if (!memory) game.append(dishes(c, pick, full));
    const ready = memory ? full : moves.length > 0;
    game.append(controls(moves.length && (() => edit(moves.slice(0,-1))), ready && run));
  }

  // Each program is either a fixed sequence of dishes or three source
  // positions. It stays immutable while a child edits the input row.
  const shortcuts = {
    bowl: ['bowl','bowl','bowl'], first: [0,0,0], alternate: ['bowl','tray','bowl'],
    tray: ['tray','tray','tray'], last: [2,2,2], twins: [0,0,2], ends: [0,1,0],
  };

  function counterexample(c, game) {
    const {round:r, state:s} = c;
    const row = s.row || [];
    const pattern = shortcuts[r.bug];
    const isIndex = typeof pattern[0] === 'number';
    const proposed = () => isIndex ? pattern.map(i => place(r,row[i])) : pattern.slice();
    const slipped = out => row.findIndex((item,i) => place(r,item) !== out[i]);

    if (s.fix) {
      // An invented row may contain only one kind. Run the child's new rule
      // on a changed row with both branches too, including an unfamiliar order.
      const other = [r.kinds[1],r.kinds[0],r.kinds[2]];
      if (other.every((x,i) => x === row[i])) other.reverse();
      const replay = items => items.map(item => s.fix[category(r,item)]);
      const check = () => {
        const broken = slipped(replay(row)) !== -1 ||
          replay(other).some((dish,i) => dish !== place(r,other[i]));
        if (broken) {
          const single = s.fix[0] === s.fix[1];
          s.fix = [];
          return single ? fail(c,'both','SINGLE_DISH') : fail(c,'dish','FORK_REVERSED');
        }
        win(c, 'repaired');
      };
      game.append(fork(r, s.fix));
      if (c.done) {
        game.append(belt(row,{out:replay(row)}), belt(other,{out:replay(other)}));
      } else {
        spoken(c,'instruct','fix');
        const undo = () => { s.fix.pop(); c.update(); };
        game.append(belt(row,{out:proposed().slice(0,s.pin + 1), fault:s.pin}),
          dishes(c, dish => { s.fix.push(dish); c.update(); }, s.fix.length === 2),
          controls(s.fix.length && undo, s.fix.length === 2 && check));
      }
      return;
    }

    const edit = next => {
      s.row = next;
      delete s.pin;
      delete s.ran;
      c.update();
    };
    const pin = i => { s.pin = i; delete s.ran; c.update(); };
    const run = () => {
      s.ran = true;
      const i = slipped(proposed());
      if (i < 0) return fail(c,'passes','SHORTCUT_SURVIVES');
      if (s.pin !== i) return fail(c,'earlier','FIRST_SLIP');
      s.fix = [];
      c.update();
    };

    game.append(fork(r), scene('p-shortcut', r.prompt, mark('plum', 43), arrow(),
      ...pattern.map(from => {
        if (!isIndex) return mark(from, 36);
        // A numbered socket indicates which input Plum inspects. Once filled,
        // show that input here too, but do not run the sorter before the pin.
        return div('p-source', row[from] ? mark(row[from], 30) : String(from + 1));
      })));
    const back = () => edit(row.slice(0,-1));
    if (row.length < 3) {
      game.append(belt([row[0],row[1],row[2]], {cursor:row.length}),
        div('p-keys', ...c.shuffle(r.kinds).map(item => key(nameOf(item), mark(item, 44),
          () => edit([...row,item])))));
      const undo = button('Undo last card', back, 'p-undo', icon('undo'));
      undo.disabled = !row.length;
      game.append(div('p-keys', undo));
      return;
    }

    const out = s.ran ? proposed() : [];
    const fault = s.ran ? slipped(out) : -1;
    if (!s.ran) spoken(c,'instruct','pin');
    game.append(belt(row, {out:fault < 0 ? out : out.slice(0,fault + 1), fault, pin:s.pin, choose:pin}),
      controls(back, Number.isInteger(s.pin) && !s.ran && run));
  }

  const games = {P1:sequence, P2:optional, P3:choice, P4:plan, P5:plan, P6:counterexample};
  Ladder.register('P', c => {
    const game = div('p-game');
    games[c.node.id](c,game);
    c.stage.append(game);
  });
})();
