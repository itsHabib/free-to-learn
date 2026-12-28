(() => {
  'use strict';
  const { el, svg, toy, icon, button } = Ladder;
  const times = (n, make) => Array.from({ length: n }, (_, i) => make(i));

  function piece(kind, size) {
    const token = el('span', 'm-piece', toy(kind, size));
    token.setAttribute('role', 'img');
    token.setAttribute('aria-label', kind);
    return token;
  }

  // Printed dots let a child point to a quantity before they recognise its numeral.
  function pips(n) {
    const dice = [[], [[2, 1]], [[1, 0], [3, 2]], [[1, 0], [2, 1], [3, 2]],
      [[1, 0], [3, 0], [1, 2], [3, 2]], [[1, 0], [3, 0], [2, 1], [1, 2], [3, 2]]];
    const dots = n <= 5 ? dice[n] : times(n, i => [i % 5, i < 5 ? 0.4 : 1.6]);
    return svg('svg', { width: 50, height: 30, viewBox: '0 0 50 30', 'aria-hidden': 'true' },
      ...dots.map(([x, y]) => svg('circle', { cx: 5 + x * 10, cy: 5 + y * 10, r: 3.8, fill: 'currentColor' })));
  }

  const face = n => el('span', 'm-print', pips(n), el('span', 'number', String(n)));
  const ticket = n => el('div', 'm-ticket', face(n));
  const bell = action => button('Ring the bell', action, 'primary m-bell', toy('bell', 38), 'Ready');
  const sum = text => el('div', 'm-sum number', text);

  function choices(ctx, n, low, high, onPick, foil) {
    const pool = ctx.shuffle(times(high - low + 1, i => i + low)).filter(v => v !== n);
    if (foil !== undefined && foil !== n) {
      const i = pool.indexOf(foil);
      if (i >= 0) pool.splice(i, 1);
      pool.unshift(foil);
    }
    const options = [n, ...pool.slice(0, 2)].sort((a, b) => a - b);
    return tickets(ctx.shuffle(options), onPick);
  }

  function tickets(options, onPick) {
    return el('div', 'm-tickets', ...options.map(n =>
      button(`Ticket ${n}`, () => onPick(n), 'm-ticket', face(n))));
  }

  function snapshot(ctx) {
    const { stage, state, round: r } = ctx;
    const n = r.count + (state.moved && r.joins ? 1 : 0);
    const lined = r.lined !== Boolean(state.moved);
    const layout = lined ? 'm-line' : 'm-scatter';
    const change = state.moved && !ctx.done ? (r.joins ? ' m-second m-extra' : ' m-second') : '';
    const tray = el('div', `tray m-snapshot ${layout}${change}`,
      ...times(n, () => piece(r.item, 82)));
    if (ctx.done) {
      stage.append(tray, ticket(n));
      return;
    }
    const options = ctx.shuffle([1, 2, 3, 4]);
    if (state.moved) {
      ctx.instruct('Watch the tray. How many now?', 'm-moved');
      // A second tap at the old position must not complete an unchanged group.
      options.push(options.shift());
    }
    stage.append(tray, tickets(options, v => {
      if (v !== n) {
        const error = !state.moved ? 'GROUP_SIZE_MISMATCH'
          : r.joins && v === r.count ? 'MISSED_NEW_ITEM'
          : r.joins ? 'GROUP_SIZE_MISMATCH' : 'ARRANGEMENT_CHANGED_AMOUNT';
        return ctx.fail('Find the dots that match the whole group.', 'm-look', error);
      }
      if (!state.moved) {
        state.moved = true;
        return ctx.update();
      }
      const changeNote = r.joins ? `One more joined. Now there are ${n}.` : `Still ${n}, in a new spot.`;
      ctx.win(changeNote, 'm-count-' + n);
    }));
  }

  function paperBag() {
    return svg('svg', { viewBox: '0 0 160 150', width: 164, height: 154,
      role: 'img', 'aria-label': 'Packed lunch bag' },
      svg('ellipse', { cx: 80, cy: 135, rx: 66, ry: 8, fill: '#6a452a24' }),
      svg('path', { d: 'M34 24H126L137 133H23Z', fill: '#dca96f', stroke: '#946237', 'stroke-width': 2 }),
      svg('path', { d: 'M112 25H126L137 132H119Z', fill: '#bb7c47' }),
      svg('rect', { x: 29, y: 13, width: 102, height: 20, rx: 4, fill: '#edc48e', stroke: '#946237', 'stroke-width': 2 }),
      svg('path', { d: 'M30 35H129M71 34V53', fill: 'none', stroke: '#865827', 'stroke-width': 3 }),
      svg('rect', { x: 44, y: 49, width: 54, height: 64, rx: 6, fill: '#fff8e5', transform: 'rotate(-7 71 49)' }),
      svg('text', { x: 75, y: 96, 'text-anchor': 'middle', 'font-size': 44, fill: 'currentColor' }, '?'));
  }

  function pack(ctx) {
    const { round: r, stage, state } = ctx;
    const picked = state.picked ??= [];
    const n = picked.length;
    const unpacked = () => el('div', 'tray m-packed', ...times(n, () => piece(r.item, 54)));
    if (ctx.done) {
      stage.append(unpacked(), ticket(n));
    } else if (state.closed) {
      // Check the child's actual collection, even if it differs from the order.
      // The order and all count marks are out of sight until they answer.
      ctx.instruct('How many did you pack?', 'm-bag');
      stage.append(state.peek ? unpacked() : paperBag(), choices(ctx, n, 1, 6, v => {
        if (v !== n) {
          state.peek = true;
          return ctx.fail('Count each piece. Which number came last?', 'm-bag-check', 'LAST_NUMBER_NOT_TOTAL');
        }
        if (n === r.order) return ctx.win(`${n} in the bag. That fills the order.`, 'm-count-' + n);
        state.closed = false;
        state.peek = false;
        const more = n < r.order;
        ctx.fail(more ? 'Pack a little more.' : 'Use the arrow to take one back.',
          more ? 'm-bag-more' : 'm-bag-less', more ? 'STOPPED_TOO_SOON' : 'PACKED_PAST_ORDER');
      }));
    } else {
      const stock = el('div', 'tray m-stock', ...times(6, i => {
        const index = picked.indexOf(i);
        const item = button(`Pack ${r.item} ${i + 1}`, () => {
          if (picked.includes(i)) {
            return ctx.fail('One tap per piece.', 'm-again', 'DOUBLE_COUNTED_ITEM');
          }
          picked.push(i);
          ctx.update();
          ctx.foley(picked.length - 1, 'marimba');
          ctx.play('m-count-' + picked.length);
        }, 'm-pick', toy(r.item, 58), index >= 0 ? el('span', 'm-mark', String(index + 1)) : null);
        item.setAttribute('aria-pressed', String(index >= 0));
        return item;
      }));
      const undo = button('Put the last one back', () => {
        picked.pop();
        ctx.update();
      }, 'm-back', icon('undo'));
      undo.disabled = !n;
      stage.append(stock, el('div', 'row m-order', ticket(r.order), undo, bell(() => {
        if (!n) return ctx.fail('The bag is empty. Pack something first.', 'm-bag-empty', 'STOPPED_TOO_SOON');
        state.closed = true;
        ctx.update();
      })));
    }
  }

  function frame(ctx) {
    const { stage, state, round: r } = ctx;
    const k = r.bottom.length;
    const total = 5 + k;
    const shelf = isTop => times(5, i => el('span', 'm-slot',
      isTop || r.bottom.includes(i) ? piece('bowl', 72) : null));
    const top = state.taken
      ? el('div', 'm-shelf m-full', ...shelf(true), el('span', 'm-mark', '5'))
      : button('Take five in one touch', () => {
        state.taken = true;
        ctx.update();
      }, 'm-shelf', ...shelf(true));
    stage.append(el('div', 'tray m-frame', top, el('div', 'm-shelf', ...shelf(false))));
    if (ctx.done) {
      stage.append(sum(`5 + ${k} = ${total}`));
    } else if (state.taken) {
      const bottom = r.transfer && !state.grouped;
      ctx.instruct(bottom ? 'How many on the bottom shelf?' : r.ask, bottom ? 'm-bottom' : r.askVoice);
      stage.append(choices(ctx, bottom ? k : total, bottom ? 1 : 5, bottom ? 5 : 10, v => {
        if (v !== (bottom ? k : total)) {
          const error = bottom ? 'BOTTOM_ROW_MISMATCH' : v === k
            ? 'COUNTED_FROM_ONE_INSTEAD_OF_FIVE_ANCHOR' : 'TEN_FRAME_TOTAL_MISMATCH';
          return ctx.fail(bottom ? 'Count just the bowls below.' : 'Start at five. Count on below.',
            'm-frame-retry', error);
        }
        if (!bottom) return ctx.win(`Five on top and ${k} below make ${total}.`, r.winVoice);
        state.grouped = true;
        ctx.update();
      }, bottom ? undefined : k));
    }
  }

  function dome(ctx) {
    const { stage, state, round: r } = ctx;
    const hidden = r.total - r.showing;
    if (!state.covered) {
      stage.append(el('div', 'tray m-packed', ...times(r.total, () => piece(r.item, 68))),
        button('Lower the silver dome', () => {
          state.covered = true;
          ctx.update();
        }, 'm-lower', toy('dome', 82), icon('down')));
      return;
    }
    // The cover is constant size. No hidden objects or labels exist before a prediction.
    const side = n => el('div', 'm-half', ...times(n, () => piece(r.item, 56)));
    const covered = el('div', 'm-covered', ctx.done ? side(hidden) : null, toy('dome', 132));
    stage.append(el('div', 'tray m-split' + (ctx.done ? ' m-lifted' : ''), side(r.showing), covered),
      sum(`${r.showing} + ${ctx.done ? hidden : '□'} = ${r.total}`));
    if (!ctx.done) {
      stage.append(el('div', 'm-key', '□ means how many are under the dome.'));
      ctx.instruct(`${r.total} ${r.item}s, ${r.showing} showing. How many are hiding?`, r.askVoice);
      stage.append(choices(ctx, hidden, 0, r.total, v => {
        if (v !== hidden) {
          return ctx.fail('How many more would fill the whole order?', 'm-dome-check',
            v === r.total ? 'WHOLE_INSTEAD_OF_PART' : 'MISSING_PART_MISMATCH');
        }
        ctx.win(hidden ? `${hidden} under the dome. All ${r.total} are here!` : 'None hiding. Every bun was in sight!', 'm-count-' + hidden);
      }, r.total));
    }
  }

  function share(ctx) {
    const { stage, state, round: r } = ctx;
    const total = r.kit + r.plum;
    const kit = state.kit ?? r.kit;
    const moved = Math.abs(kit - r.kit);
    const moving = state.guess !== undefined && !state.revise && !ctx.done;
    const guestRow = (name, n, start, delta) => {
      const pieces = el('span', 'm-fruit', ...times(n, i =>
        el('span', i >= start ? 'm-arrived' : '', piece(r.item, 46))));
      const guest = el('span', 'm-friend', piece(name.toLowerCase(), 44), name);
      if (!moving) return el('div', 'm-guest', guest, pieces, ctx.done ? el('span', 'number', String(n)) : null);
      const row = button(`Send one from ${name}`, () => {
        if (n === 0) return;
        state.kit = kit + delta;
        ctx.update();
      }, 'm-guest', guest, pieces, icon(delta < 0 ? 'down' : 'up'));
      row.setAttribute('aria-description', `${n} on this row`);
      row.disabled = !n;
      return row;
    };
    stage.append(el('div', 'tray m-sharing', guestRow('Kit', kit, r.kit, -1),
      guestRow('Plum', total - kit, r.plum, 1)));
    if (ctx.done) return;

    const match = () => ctx.win(`${moved} crossed. Kit and Plum each have ${kit}.`, 'm-count-' + moved);
    if (moving) {
      ctx.instruct('Tap a row to send one. Ring when they match.', 'm-move');
      stage.append(bell(() => {
        if (kit !== total - kit) return ctx.fail('Try one from the longer row.', 'm-pairs', 'UNEQUAL_ROWS');
        if (state.guess === moved) return match();
        state.revise = true;
        ctx.fail('The rows match. Check how many moved.', 'm-crossed',
          state.guess === 2 * moved ? 'MOVED_WHOLE_GAP' : 'MOVE_COUNT_MISMATCH');
      }));
    } else {
      if (state.revise) ctx.instruct('How many crossed? Look for the rings.', 'm-crossed');
      const options = Math.abs(r.kit - r.plum) === 4 ? [0, 1, 2, 4] : [0, 1, 2, 3];
      stage.append(tickets(ctx.shuffle(options), v => {
        if (state.revise) {
          if (v === moved) return match();
          return ctx.fail('Count just the pieces in rings.', 'm-crossed', 'MOVE_COUNT_MISMATCH');
        }
        // Test the prediction by moving real pieces. No indication yet of whether it works.
        state.guess = v;
        ctx.update();
      }));
    }
  }

  function groups(ctx) {
    const { stage, state, round: r } = ctx;
    const counts = state.counts ??= Array(r.groups).fill(0);
    const total = counts.reduce((a, b) => a + b, 0);
    const rows = counts.map((n, i) => {
      const food = el('span', 'm-food', ...times(n, () => piece(r.item, 44)));
      if (state.packed) return el('div', 'm-dish', food);
      const put = button(`Add to tray ${i + 1}`, () => {
        counts[i]++;
        ctx.update();
        ctx.foley(n, 'marimba');
      }, 'm-dish', food, icon('plus'));
      const take = button(`Take from tray ${i + 1}`, () => {
        counts[i]--;
        ctx.update();
      }, 'm-back', icon('minus'));
      put.disabled = n >= 5;
      put.setAttribute('aria-description', `${n} on this tray`);
      take.disabled = !n;
      return el('div', 'm-portion', put, take);
    });
    stage.append(el('div', 'm-portions', ...rows));
    if (ctx.done) {
      stage.append(sum(`${r.groups} × ${r.each} = ${total}`));
    } else if (state.packed) {
      ctx.instruct('How many altogether?', 'm-groups');
      stage.append(choices(ctx, total, 2, 10, v => {
        if (v !== total) return ctx.fail('Count on from the first tray.', 'm-group-count', 'GROUP_TOTAL_MISMATCH');
        ctx.win(`${r.groups} trays, ${r.each} on each. ${total} altogether!`, 'm-count-' + total);
      }));
    } else {
      stage.append(el('div', 'row m-order', ticket(r.each), bell(() => {
        if (counts.some(n => n !== counts[0])) return ctx.fail('Each tray needs the same amount.', 'm-equal', 'UNEQUAL_TRAYS');
        if (counts[0] !== r.each) return ctx.fail('Check the order for one tray.', 'm-each', 'INCORRECT_PER_TRAY');
        state.packed = true;
        ctx.update();
      })));
    }
  }

  const scenes = { M1: snapshot, M2: pack, M3: frame, M4: dome, M5: share, M6: groups };
  Ladder.register('M', ctx => {
    const stage = el('div', 'm-stage');
    ctx.stage.append(stage);
    scenes[ctx.node.id]({ ...ctx, stage });
  });
})();
