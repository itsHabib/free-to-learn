/* The same grid first measures a recipe, then distance and a shrinking time window. */
(() => {
  'use strict';
  const {svg, el, button, toy, icon} = Ladder;
  const green = '#19695f', warm = '#a44936', ink = '#29453f', grid = '#dfd9c9', amber = '#f2c675';
  const places = (n, fn) => Array.from({length: n}, (_, i) => fn(i));
  const number = n => String(Number(n.toFixed(3)));
  const label = (x, y, s, anchor = 'middle', color = ink) =>
    svg('text', {x, y, 'text-anchor': anchor, fill: color}, String(s));
  const line = (x1, y1, x2, y2, stroke = grid, w = 1) =>
    svg('line', {x1, y1, x2, y2, stroke, 'stroke-width': w, 'stroke-linecap': 'round'});
  const dot = (cx, cy, r, fill) => svg('circle', {cx, cy, r, fill});
  const box = (x, y, width, height, fill, rx = 3) => svg('rect', {x, y, width, height, fill, rx});
  function prop(kind, x, y, size) {
    return svg('g', {transform: `translate(${x - size / 2} ${y - size / 2})`}, toy(kind, size));
  }
  const figure = (alt, h = 204) => svg('svg', {
    viewBox: '0 0 400 ' + h, role: 'img', 'aria-label': alt, class: 'c-graph'
  });
  const caption = (...pieces) => el('div', 'c-caption', ...pieces);
  const equation = s => el('div', 'c-equation', s);
  function choose(ctx, values, unit, decide) {
    const labels = ctx.shuffle([...new Set(values)].sort((a, b) => a - b));
    return el('div', 'row c-picks', labels.map(v =>
      button(`${v}${unit ? ' ' + unit : ''}`, () => decide(v), 'c-pick',
        el('span', '', v), unit && el('small', '', unit))));
  }

  // Keep the input mounted during scrubbing, including on a touch screen.
  function instrument(ctx, {lo, hi, initial, name, draw, reset, settle}) {
    const chart = el('div', 'c-card');
    const control = el('input', 'c-slider');
    control.type = 'range';
    control.min = lo;
    control.max = hi;
    control.step = 1;
    control.value = ctx.state.step ?? initial;
    control.setAttribute('aria-label', name);
    const read = el('output', 'c-read');
    const update = step => {
      const [visual, note, value] = draw(step);
      chart.replaceChildren(visual, note);
      read.textContent = value;
      control.setAttribute('aria-valuetext', value);
    };
    update(Number(control.value));
    ctx.stage.append(chart);
    if (ctx.done) return;
    control.addEventListener('input', () => {
      ctx.state.step = Number(control.value);
      if (reset) reset();
      update(ctx.state.step);
      ctx.persist();
    });
    control.addEventListener('change', () => {
      ctx.foley(ctx.state.step);
      if (settle) settle();
    });
    const nudge = dir => {
      const next = Math.max(lo, Math.min(hi, Number(control.value) + dir));
      control.value = next;
      control.dispatchEvent(new Event('input'));
      control.dispatchEvent(new Event('change'));
    };
    const smaller = button('Decrease ' + name, () => nudge(-1), 'c-nudge', icon('minus', 22));
    const larger = button('Increase ' + name, () => nudge(1), 'c-nudge', icon('plus', 22));
    ctx.stage.append(el('div', 'c-control', read, smaller, control, larger));
  }

  function recipe(ctx) {
    const {round: r, stage, done} = ctx;
    const cocoa = r.find === 'cocoa';
    const target = (cocoa ? 2 : 3) * r.batches, known = (cocoa ? 3 : 2) * r.batches;
    const unit = cocoa ? 'scoops' : 'cups';
    if (!done) ctx.instruct(`${known} ${cocoa ? 'cups of milk. How many scoops of cocoa?' :
      'scoops of cocoa. How many cups of milk?'}`, 'c-' + r.find);
    const size = 312 / (3 * r.batches);
    const x = n => 49 + n * size, y = n => 169 - n * (122 / (2 * r.batches));
    instrument(ctx, {
      lo: 0, hi: r.batches, initial: 1, name: 'recipe batches',
      draw(step) {
        const n = done ? r.batches : Math.min(step, r.batches - 1);
        const g = figure(`Milk across, cocoa up. Each three cups need two scoops. ${n} batches shown.`);
        g.append(...places(r.batches + 1, i => [
          line(x(3*i), y(0), x(3*i), 35), line(x(0), y(2*i), x(3*r.batches), y(2*i)),
          label(x(i*3), 188, i === r.batches && !cocoa && !done ? '?' : 3*i),
          i && label(36, y(2*i)+5, i === r.batches && cocoa && !done ? '?' : 2*i, 'end')
        ].filter(Boolean)).flat(), label(25, 22, 'Cocoa · scoops', 'start'),
        label(373, 22, 'Milk · cups →', 'end'), line(x(0), y(0), x(3*n), y(2*n), green, 3.6));
        for (let i = 0; i <= n; i++) g.append(dot(x(3*i), y(2*i), 5, green));
        const guide = line(x(3*n), y(2*n), x(r.batches*3), y(r.batches*2), warm, 2.5);
        guide.setAttribute('stroke-dasharray', '5 6');
        if (!done) g.append(guide, dot(x(3*r.batches), y(2*r.batches), 13, amber),
          label(x(3*r.batches), y(2*r.batches)+5, '?'));
        if (step === r.batches && !done) g.append(line(x(3*n),y(2*n),x(3*r.batches),y(2*n),warm,2),line(x(3*r.batches),y(2*n),x(3*r.batches),y(2*r.batches)+14,warm,2));
        const pair = caption(toy('spoon', 31), '2 cocoa', el('span', '', 'for'), toy('mug', 32), '3 milk');
        return [g, pair, step === r.batches && !done ? 'One more batch · follow the line' : `${n} ${n === 1 ? 'batch' : 'batches'} · ${n*3} milk, ${n*2} cocoa`];
      }
    });
    if (done) return stage.append(equation(`${r.batches * 2} scoops for ${r.batches * 3} cups`));
    const added = cocoa ? known - 1 : known + 1;
    const reversed = Number((cocoa ? known * 3 / 2 : known * 2 / 3).toFixed(1));
    stage.append(choose(ctx, [target, added, reversed], unit, v => {
      if (v === target) return ctx.win('Same taste. The line rises two scoops per three cups. That’s its slope.', 'c-mix');
      ctx.fail('Scale both parts together.', 'c-again', v === added ? 'ADDITIVE_RATIO' : 'RATIO_REVERSED');
    }));
  }

  function distance(ctx) {
    const {round: r, stage, done} = ctx;
    const speeds = r.speeds || [r.speed], durations = r.times || [r.time];
    const v = speeds.flatMap((speed, j) => Array(durations[j]).fill(speed));
    const seconds = v.length, total = v.reduce((a,b) => a+b);
    const h = Math.max(...v), w = 325 / seconds, dh = 111 / h;
    const x = t => 43 + w*t, y = speed => 155 - dh*speed;
    instrument(ctx, {
      lo: 0, hi: seconds, initial: 1, name: 'elapsed seconds',
      draw(step) {
        const n = done ? seconds : step;
        const g = figure(speeds.map((s,i) => `${s} metres per second for ${durations[i]} seconds`).join(', then '), 192);
        g.append(label(19, 23, 'Speed · m/s', 'start'), label(375, 23, 'Time · seconds', 'end'),
          ...places(h + 1, k => [line(x(0), y(k), x(seconds), y(k)), label(31, y(k)+5, k, 'end')]).flat());
        v.forEach((speed, i) => {
          const second = i >= durations[0];
          g.append(line(x(i), y(h), x(i), y(0)), ...places(speed, k =>
            box(x(i)+1, y(k+1)+1, w-2, dh-2, i < n ? second ? '#d28457' : '#489489' : second ? '#f3dac4' : '#cae1da')));
        });
        g.append(...places(seconds+1, t => label(x(t), 178, t)),
          line(x(0), y(0), x(seconds), y(0), ink, 2));
        if (r.times) g.append(line(x(durations[0]), 38, x(durations[0]), y(0), warm, 2.2));
        g.append(line(x(n), 37, x(n), y(0)+3, ink, 2), prop(r.vehicle || 'truck', x(n), y(v[Math.min(n,seconds-1)]) - 8, 32));
        const parts = speeds.map((s, i) => el('span', '', `${s} m/s for ${durations[i]} s`));
        if (!r.times) parts[0].textContent = `${r.speed} m/s means ${r.speed} metres each second.`;
        const strips = v.slice(0,n).join(' + ');
        const shown = n ? `${n} s · ${strips} metres` : 'One square is one metre';
        const info = caption(...parts);
        if (!r.times) info.append(el('span', '', `${seconds} seconds in all`));
        return [g, info, shown];
      }
    });
    const expression = speeds.map((s, i) => `${s} × ${durations[i]}`).join(' + ');
    if (done) return stage.append(equation(`${expression} = ${total} m`));
    const wrong = new Map();
    if (r.speeds) {
      if (speeds[1] !== 0) wrong.set(durations[0]*speeds[0], 'IGNORED_SECOND_INTERVAL');
      wrong.set(seconds*speeds[0], 'CONSTANT_SPEED_ASSUMED');
      wrong.set(speeds[0]+speeds[1], 'DURATION_IGNORED');
    } else {
      if (r.time >= 2*r.speed) wrong.set(total+r.speed, 'COUNTED_TICK_MARKS');
      else wrong.set(r.speed, 'SPEED_IS_DISTANCE');
      wrong.set(r.speed + r.time, 'ADDED_SPEED_AND_TIME');
    }
    wrong.delete(total);
    stage.append(choose(ctx, [total, ...wrong.keys()], 'm', choice => {
      if (choice === total) return ctx.win('The distance fills the area under the speed line.', 'c-measured');
      ctx.fail('Keep one strip for every second.', 'c-again', wrong.get(choice));
    }));
  }

  // At a constant acceleration from rest the velocity graph is a triangle.
  // Matching areas put the average exactly halfway up its vertical side.
  function finalSpeed(ctx, t, average, end) {
    const view = figure('Speed rises evenly from zero to ' + end + ' metres per second. Its average is ' + average + '.', 166);
    view.append(box(45,78,237,58,'#e9d8b8',0),
      svg('path', {d:'M45 136 L163.5 78 H282 V136 Z', fill:'#73b6a9'}),
      svg('path', {d:'M45 136 L163.5 78 H45 Z', fill:'none', stroke:warm, 'stroke-width':2, 'stroke-dasharray':'4 4'}),
      svg('path', {d:'M163.5 78 L282 20 V78 Z', fill:amber}),
      line(45,136,282,136,ink,2), line(45,136,45,20,ink,2), line(45,136,282,20,green,3),
      line(45,78,282,78,warm,2.4), dot(282,20,5,green), dot(163.5,78,4,warm),
      label(32,141,0,'end'), label(32,83,average,'end',warm), label(32,25,end,'end',green),
      label(294,26,'Final','start',green), label(294,83,'Average','start',warm),
      label(56,23,'Speed · m/s','start'), label(45,157,0), label(282,157,t), label(161,157,'Time · s'));
    const panel = el('details','c-exact',
      el('summary','', 'Why exactly ' + end + ' m/s?'),
      el('p','', 'Here the speed rises evenly from rest. The top triangle fits the gap on the left.'),
      view, equation(average + ' × 2 = ' + end + ' m/s'));
    const corner = view.querySelector('path[fill="' + amber + '"]');
    const fold = el('input','c-slider c-fold');
    fold.type = 'range';
    fold.min = '0';
    fold.max = '180';
    fold.value = '0';
    fold.setAttribute('aria-label','Move the triangle into the gap');
    const foldText = el('output','c-fold-note','Slide to move the triangle');
    function turn() {
      const angle = Number(fold.value);
      // A rigid half-turn about its own centroid, carried across the chart.
      // At 180 degrees the spare triangle exactly fills the dashed half.
      const u = angle / 180, lift = 18 * Math.sin(Math.PI*u) ** 2;
      const cx = 163.5 + (1-2*u) * 79, cy = 78 - (1-2*u) * 58/3 - lift;
      corner.setAttribute('transform',
        `translate(${cx} ${cy}) rotate(${-angle}) translate(-242.5 ${-(78-58/3)})`);
      foldText.textContent = angle === 180 ? 'Same area · average speed halfway up' : 'Slide to move the triangle';
      fold.setAttribute('aria-valuetext', Math.round(angle * 100 / 180) + '% moved');
    }
    fold.addEventListener('input', turn);
    turn();
    panel.append(foldText, fold);
    panel.addEventListener('toggle', () => { if (panel.open) ctx.play('c-exact'); });
    return panel;
  }

  function drop(ctx) {
    const {round: r, stage, done, state} = ctx;
    const flight = ctx.node.id === 'C6', t = r.time;
    const distance = s => r.k*s*s;
    const total = distance(t), average = total/t, end = 2*r.k*t;
    const slices = [1, 2, 4, 10, 50, 100, 1000];
    const safe = end <= r.limit;
    const measuredEnd = () => end - average / slices[state.step || 0];
    const needsZoom = () => (state.step || 0) < 3;
    const x = u => 42 + 249*u/t, y = d => 156 - 116*d/total;
    const point = u => `${x(u)} ${y(distance(u))}`;
    instrument(ctx, {
      lo: 0, hi: slices.length-1, initial: 0, name: 'zoom on the last instant',
      settle() {
        if (state.predict && !needsZoom()) {
          delete state.predict;
          ctx.update();
        }
      },
      draw(step) {
        const dt = t/slices[done ? slices.length-1 : step];
        const last = t-dt;
        const velocity = (total - distance(last))/dt;
        const g = figure(`Distance rises from zero to ${total} metres in ${t} seconds. Last ${number(dt)} seconds highlighted.`, 188);
        const law = (r.k === 1 ? '' : r.k + ' × ') + 'time × time';
        g.append(label(12, 22, 'Distance (m) = ' + law, 'start', green), label(172, 178, 'Time · s'),
          line(x(0), y(0), x(t), y(0)), line(x(0), y(0), x(0), y(total)),
          line(x(0), y(total), x(t), y(total)), label(31, 45, total, 'end'),
          label(32, 161, '0', 'end'), label(x(0), 178, 0), label(x(t), 178, t),
          box(x(last), y(total), Math.max(1,x(t)-x(last)), 116, '#fbe7bb', 0),
          svg('path', {d: `M${point(0)} Q${x(t/2)} ${y(0)} ${point(t)}`, stroke: green, fill:'none', 'stroke-width': 4}));
        // Extend the secant so its slope remains visible even for the narrowest window.
        const start = Math.max(0, t - total / velocity);
        const extension = line(x(start), y(total - velocity*(t-start)), x(last), y(distance(last)), warm, 1.8);
        extension.setAttribute('stroke-dasharray', '4 5');
        g.append(extension, line(x(last), y(distance(last)), x(t), y(total), warm, 3.2),
          dot(x(last), y(distance(last)), 5, warm), dot(x(t), y(total), 5, warm));
        if (flight) {
          g.append(line(319, 153, 388, 153, ink, 4), line(353, 29, 353, 146, grid, 2),
            prop('lander', 353, 33+98*distance(last)/total, 48), label(352, 178, 'Pad'));
        } else {
          g.append(line(310, 75, 388, 149, ink, 4), line(309, 151, 389, 151, ink, 2),
            svg('g', {transform: `translate(${320+66*distance(last)/total} ${63+63*distance(last)/total}) rotate(43)`},
              prop('truck', 0, 0, 34)));
        }
        // Magnify time and distance by the same factor. The slope is preserved.
        const zoom = svg('svg', {viewBox:'0 0 80 80', width:72, height:72, 'aria-hidden':'true'});
        const scale = 68 * 116 / 249;
        const rise = scale * velocity / average;
        zoom.append(box(0,0,80,80,'#fbe7bb',8),line(6,72,74,72,ink,1.5),line(74,72,74,72-rise,ink,1.5),
          svg('path', {d:`M6 72 Q40 ${72-scale*last/t} 74 ${72-rise}`, fill:'none', stroke:green, 'stroke-width':3.5}),
          line(6,72,74,72-rise,warm,2.5),dot(6,72,3,warm),dot(74,72-rise,3,warm));
        const metres = Number((total-distance(last)).toFixed(6));
        const note = el('div', 'c-window c-caption', caption('Trip average · ' + average + ' m/s'),
          el('div','c-slice',zoom,el('div','',
            el('div','c-endpoints',`${total} − ${Number(distance(last).toFixed(6))} = ${metres} m`),
            el('div','c-endpoints',`${t} − ${number(last)} = ${number(dt)} s`),
            el('div','',`${metres} m ÷ ${number(dt)} s`),
            el('strong','',`Last ${number(dt)} s · ${number(velocity)} m/s`))));
        return [g, note, step === 0 ? 'Slide to measure the last part' : 'Last slice · ' + number(dt) + ' seconds'];
      }
    });
    if (flight) {
      const link = el('a', 'lab-link', 'Try the landing in the lab · Chapter 1', icon('out', 20));
      link.href = Curriculum.lab + 'index.html#' + Curriculum.chapters[0][0];
      link.addEventListener('click', ctx.persist);
      if (!done) {
        stage.append(el('div', 'c-limit', `Landing limit · ${r.limit} m/s`),
          el('div', 'row c-picks', ctx.shuffle([true,false]).map(hold => {
            const text = hold ? 'Legs hold' : 'Brake';
            return button(text, () => {
              if (hold !== safe) {
                return ctx.fail('Compare only the last instant with the limit.', 'c-again',
                  !hold ? 'LIMIT_REVERSED' : !state.step ? 'AVERAGE_SPEED_TRAP'
                    : measuredEnd() <= r.limit ? 'SLICE_TOO_WIDE' : 'LIMIT_REVERSED');
              }
              if (needsZoom()) {
                state.predict = true;
                ctx.update();
                return;
              }
              ctx.win(`At touchdown · ${end} m/s. ${safe ? 'Within the limit.' : 'Brake before landing.'}`,
                safe ? 'c-hold' : 'c-brake');
            }, 'c-decision', text);
          })));
        if (state.predict && needsZoom()) ctx.instruct('Slide further. Measure closer to touchdown.', 'c-probe');
      } else {
        stage.append(equation(`${total} m in ${t} s · ${end} m/s at the pad`),
          finalSpeed(ctx, t, average, end));
      }
      stage.append(link);
    } else if (done) {
      stage.append(equation([average, 1.5*average, 1.75*average, '…', end].join(' → ') + ' m/s'),
        finalSpeed(ctx, t, average, end));
    } else {
      if (state.predict && needsZoom()) ctx.instruct('Slide further. Measure closer to the bottom.', 'c-probe');
      else if (state.step) ctx.instruct('Which speed are the readings getting close to?', 'c-estimate');
      // Some pairs contrast an early and a late measurement. Others contrast units.
      const compareStart = t % 2 === 1;
      stage.append(choose(ctx, [average, end, compareStart ? distance(1) : total], 'm/s', v => {
        if (v !== end) return ctx.fail('Watch the last bit of the run.', 'c-again',
          v === average ? 'AVERAGE_SPEED_TRAP' : compareStart ? 'FIRST_SECOND_TRAP' : 'DISTANCE_IS_SPEED');
        if (needsZoom()) { state.predict = true; return ctx.update(); }
        ctx.win('Halve the last slice. The gap to the final speed halves too.', 'c-end');
      }));
    }
  }

  function balance(ctx) {
    const {stage, round: r, done, state} = ctx;
    const left = r.left * r.arm;
    const size = 28, x = slot => 200 + size * slot;
    instrument(ctx, {
      lo: 1, hi: 6, initial: r.arm, name: 'right arm', reset() { state.tipped = false; },
      draw(arm) {
        const difference = arm * r.right - left;
        const tilt = state.tipped ? Math.max(-12, Math.min(12, difference * 4)) : 0;
        const g = figure(`Left weight ${r.left} at ${r.arm}. Right weight ${r.right} at ${arm}.`, 184);
        const beam = svg('g', {transform: `rotate(${tilt} 200 119)`});
        g.append(box(14, 154, 372, 10, '#eddec4'), svg('path', {d:'M168 157L200 112L232 157Z', fill: green}), beam);
        beam.append(box(14, 111, 372, 17, '#a76939', 7), box(14, 108, 372, 14, '#e9b675', 7),
          dot(200, 119, 5, ink));
        for (const dir of [-1,1]) {
          const weight = dir === 1 ? r.right : r.left;
          const cx = x(dir === 1 ? arm : -r.arm);
          for (let i=1; i<=6; i++) beam.append(dot(x(dir*i),115,3,ink), label(x(dir*i),144,i));
          const color = dir === 1 ? warm : green;
          beam.append(line(cx, 105, cx, 78, color, 2),
            box(cx-18, 57, 36, 45, color, 6), label(cx, 77, weight, 'middle', '#fff'),
            ...places(weight, i => dot(cx-3*(weight-1)+6*i, 91, 2, '#fff8d1')));
        }
        g.append(label(200, 20, 'Weight × marks from the middle'));
        return [g, caption(el('span', '', `Left · ${r.left} × ${r.arm}`), el('span', '', `Right · ${r.right} × ${arm}`)), `Right arm · ${arm}`];
      }
    });
    if (done) return stage.append(equation(`${r.left} × ${r.arm} = ${r.right} × ${state.step}`));
    stage.append(button('Release the beam', () => {
      const arm = state.step ?? r.arm;
      if (arm * r.right === left) {
        state.step = arm;
        state.tipped = false;
        return ctx.win('Level! Weight times reach gives the same turning effect.', 'c-balance');
      }
      state.tipped = true;
      ctx.fail('Move the right weight and release again.', 'c-again',
        arm === r.arm ? 'EQUAL_ARMS_TRAP' : arm * r.right < left ? 'TORQUE_TOO_SMALL' : 'TORQUE_TOO_LARGE');
    }, 'primary', 'Release the beam', icon('down', 20)));
  }

  const scenes = {C1: recipe, C2: distance, C3: distance, C4: drop, C5: balance, C6: drop};
  Ladder.register('C', ctx => {
    const stage = el('div', 'c-stage');
    ctx.stage.append(stage);
    scenes[ctx.node.id]({...ctx, stage});
  });
})();
