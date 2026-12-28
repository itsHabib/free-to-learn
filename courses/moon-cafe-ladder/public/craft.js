/* Moon Café props. Drawn at a common scale so the same piece can move between tables. */
const Ladder = (() => {
  'use strict';
  const tracks = new Map();
  const extras = new Map();
  const ns = 'http://www.w3.org/2000/svg';
  const keep = pieces => pieces.flat().filter(piece => piece != null && piece !== false);

  function el(tag, className = '', ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(...keep(children));
    return node;
  }

  function svg(tag, attrs = {}, ...children) {
    const node = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    node.append(...keep(children));
    return node;
  }

  function button(label, onClick, cls = '', ...children) {
    const b = el('button', cls, ...children);
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.addEventListener('click', onClick);
    return b;
  }

  const icons = {
    back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7',
    up: 'M5 15l7-7 7 7', down: 'M5 9l7 7 7-7',
    play: 'M6 4L20 12 6 20Z', close: 'M6 6l12 12M18 6L6 18',
    check: 'M4 12l5 5L20 6', pause: 'M8 5v14M16 5v14',
    stop: 'M5 5h14v14H5Z', minus: 'M5 12h14', plus: 'M5 12h14M12 5v14',
    sound: 'M11 4L6 9H3v6h3l5 5ZM15 8q4 4 0 8M18 5q7 7 0 14',
    mute: 'M11 4L6 9H3v6h3l5 5ZM16 9l6 6M22 9l-6 6',
    undo: 'M4 9h10c10 0 9 11 0 11H9M9 4L4 9l5 5',
    reset: 'M4 11a8 8 0 1 1 2 7M4 5v6h6',
    repeat: 'M3 10q0-4 4-4h13l-3-3m3 3-3 3M21 14q0 4-4 4H4l3 3m-3-3 3-3',
    eye: 'M2 12Q12-4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    help: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9c0-4 7-4 6 0 0 2-3 2-3 5M12 17h.01',
    home: 'M3 11l9-8 9 8m-16-1v10h5v-6h4v6h5V10',
    adult: 'M15 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M3 20v-1a8 6 0 0 1 12-5M16 20v-4a2.5 2.5 0 0 1 5 0v4zM17 14v-1a1.5 1.5 0 0 1 3 0v1',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
    map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16M15 5v16',
    out: 'M6 18L19 5M8 5h11v11',
    hand: 'M8 13V3a1.6 1.6 0 0 1 3.2 0v8-3a1.6 1.6 0 0 1 3.2 0v3-2a1.6 1.6 0 0 1 3.2 0v3-1a1.6 1.6 0 0 1 3.2 0v5q-1 6-7 6h-1q-4 0-6-4L3 12q0-3 3-1l2 2',
  };
  function icon(kind, size = 26) {
    return svg('svg', {viewBox: '0 0 24 24', width: size, height: size, 'aria-hidden': true,
      fill: kind === 'play' ? 'currentColor' : 'none', stroke: 'currentColor', 'stroke-width': 1.95,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, svg('path', {d: icons[kind]}));
  }

  const plum = '#ae4256', gold = '#efaf3d', pine = '#266e62', deep = '#244945';
  const white = '#fff9e7', wood = '#bd804c', ink = '#292e37', blue = '#508ca5';
  const path = (d, fill, stroke = 'none', width = 2) => svg('path', {d, fill, stroke, 'stroke-width': width});
  const line = (d, stroke, width = 2) => path(d, 'none', stroke, width);
  const rect = (x, y, width, height, rx, fill) => svg('rect', {x, y, width, height, rx, fill});
  const oval = (cx, cy, rx, ry, fill) => svg('ellipse', {cx, cy, rx, ry, fill});
  const dot = (x, y, r, color) => oval(x, y, r, r, color);
  const group = (transform, ...pieces) => svg('g', {transform}, ...pieces);
  const shadow = (y = 81, w = 34) => oval(48, y, w, 5, '#633d231c');
  const star = (x, y, r, color) => group(`translate(${x} ${y}) scale(${r / 10})`,
    path('M0-10Q1 0 7 0Q1 0 0 10Q-1 0-7 0Q-1 0 0-10', color));
  const moon = (x, y, r, color = '#ffdf89') => group(`translate(${x} ${y}) scale(${r / 28}) rotate(-20)`,
    path('M-1-28A28 28 0 1 0 27 7Q-7 15-1-28', color));

  function head(name) {
    const [base, light, dark, accent] = {
      kit: ['#309dbc', '#69c4dd', '#205772', gold],
      plum: ['#61a266', '#96cd8f', '#245a4e', '#d56676'],
      dot: ['#d89931', '#f4c666', '#744025', '#4fafa3'],
    }[name];
    return [
      shadow(86), rect(24, 63, 48, 22, 10, accent),
      ...[26, 47, 68].map((x, i) => oval(x, i === 1 ? 21 : 30, 12, 14, name === 'dot' ? '#e18e47' : accent)),
      oval(48, 50, 39, 32, base), oval(48, 47, 37, 30, light),
      oval(48, 63, 28, 15, '#fff1c2'),
      ...[31, 65].flatMap(x => [oval(x, 43, 8, 10, white), dot(x, 44, 5.4, dark), dot(x + 1.7, 42, 1.8, white)]),
      oval(23, 56, 6, 3, '#e39378'), oval(73, 56, 6, 3, '#e39378'),
      line('M40 65q8 8 16 0', dark, 2.8), name === 'dot' && path('M42 56L48 43 53 56Q48 60 42 56', white),
    ];
  }

  const drawings = {
    bowl: () => [
      shadow(), rect(31, 65, 34, 15, 5, '#8d3a4a'),
      path('M5 37Q7 77 48 77T91 37Z', '#96394a'),
      path('M6 36Q10 68 46 72Q79 71 89 36Z', '#ca5c67'),
      line('M11 49Q48 66 85 49', '#fbd8a3', 3),
      line('M16 54Q19 60 25 63', '#ed9a8b', 3),
      oval(48, 37, 43, 14, '#a84555'), oval(48, 36, 41, 12, white), oval(48, 38, 37, 9, '#e49832'),
      oval(48, 39, 34, 7, '#ffca5b'), oval(37, 37, 9, 2.2, '#fff1a8'),
      line('M29 22Q22 16 29 10M48 20Q40 14 48 6M65 22Q58 16 65 10', '#b59168', 2.5),
    ],
    mug: () => [
      shadow(84), line('M65 32C98 19 96 67 66 63', '#285c75', 9),
      line('M65 31C96 20 95 63 66 60', '#6ba7b7', 6),
      path('M13 23L17 70Q18 84 44 84T71 70L74 23Z', '#366f89'),
      path('M16 24L19 66Q21 80 46 78T68 68L72 25Z', '#6aa5b6'),
      line('M24 37l2 27', '#a7d0d4', 4), oval(43.5, 23, 30.5, 10, '#316785'),
      oval(43.5, 22, 29, 8.6, white), oval(43.5, 24, 25, 5, '#80543c'), moon(46, 52, 12, white),
    ],
    berry: () => [
      shadow(84, 24), path('M47 37Q38 12 68 6', 'none', pine, 4),
      path('M49 27Q21 29 18 8Q45 5 49 27', '#6d9855'), oval(48, 56, 32, 30, '#993e57'),
      oval(46, 52, 30, 27, '#c84b60'), oval(42, 47, 24, 19, '#d95c68'),
      path('M44 31Q55 22 62 31Q55 27 44 31', '#98364c'), oval(31, 43, 7, 5, '#f9af98'),
    ],
    bun: () => [
      shadow(), path('M6 57C6 9 89 6 90 57Q89 81 48 81T6 57', '#b97036'),
      path('M6 53C10 4 89 13 90 53Q88 73 48 72T6 53', '#e79d4f'),
      path('M8 49C16 9 83 9 88 49Q69 74 20 61Q9 58 8 49', '#f4b963'),
      ...[0, 17, 34].map(i => group(`translate(${i} 0)`, line('M30 30l-9 17', '#c2823c', 6),
        line('M32 30l-9 17', '#ffe4a4', 4))),
    ],
    dome: () => [
      shadow(81, 43), dot(48, 20, 8, '#96652c'), dot(47, 18, 6, '#e8b94f'), dot(45, 16, 2, white),
      path('M7 72Q9 26 48 25T89 72Z', '#778f96'), path('M10 70Q13 24 47 26T79 70Z', '#bdcdd0'),
      line('M20 56Q24 39 39 35', '#f6fcfc', 6), line('M42 32h3', white, 3),
      rect(2, 68, 92, 11, 5.5, '#607e85'), rect(3, 68, 90, 7, 3.5, '#dfe7e2'),
    ],
    dumpling: () => [
      shadow(76), path('M4 57Q9 20 49 21Q84 22 92 58Q79 83 47 78T4 57', '#bc854d'),
      path('M4 54Q9 18 49 19Q84 20 92 55Q79 78 47 73T4 54', '#f5da9d'),
      path('M8 51Q20 18 56 21Q75 23 83 45Q56 32 31 52T8 51', '#fff2ce'),
      line('M13 54q13-20 22-20l-7 14q14-19 23-18l-3 14q6-12 15-11l1 11q6-7 12 0', '#ce9958', 3),
    ],
    spoon: () => [shadow(86, 23), group('rotate(32 48 48)', rect(42, 30, 13, 64, 6, '#769198'),
      rect(43, 33, 8, 59, 4, '#d7e5df'), oval(48, 24, 19, 24, '#88a1a7'), oval(47, 22, 17, 21, '#bdd0d2'),
      line('M38 13q-7 12 0 19', '#edf7f6', 4))],
    muffin: () => [
      shadow(), path('M14 43H82L73 79Q48 88 23 79Z', '#9b5741'), path('M16 43H79L71 76Q48 82 25 76Z', '#cb7760'),
      line('M28 51l5 23M42 50l1 27M55 52l-1 25M68 52l-4 22', '#f7c093', 4),
      path('M7 43Q8 14 47 13T89 43Q86 55 71 51Q55 62 39 52Q26 58 19 52Q8 55 7 43', '#ce8241'),
      oval(46, 32, 35, 19, '#efb86d'), dot(33, 26, 5, deep), dot(65, 35, 6, deep), dot(42, 43, 4, deep),
    ],
    mitten: () => [
      shadow(86, 27), path('M21 70L16 35Q14 8 40 7T66 37Q85 23 88 40Q83 57 66 68L67 81L23 84Z', '#923647'),
      path('M23 67L19 34Q17 8 40 8T63 43Q82 26 85 40Q80 55 64 65Z', '#cf5f68'),
      rect(18, 65, 54, 19, 7, '#f1c367'), line('M23 73h44', '#fff4ca', 3), star(42, 39, 15, white),
    ],
    truck: () => [
      shadow(82, 41), rect(4, 21, 50, 47, 7, '#9a4b32'), rect(5, 17, 49, 43, 7, '#db7653'),
      rect(9, 21, 41, 34, 4, '#ea9666'), moon(28, 38, 12, white),
      path('M56 69V29H74Q79 29 88 52L93 55V70Z', deep),
      path('M56 62V26H73Q78 26 88 49L92 53V62Z', '#508c86'),
      path('M62 32H74L82 47H62Z', '#d6e7dc'), rect(61, 52, 8, 3, 1, deep),
      rect(3, 63, 91, 8, 3, '#395256'), rect(85, 55, 7, 6, 2, '#ffe79f'),
      ...[23, 73].flatMap(x => [dot(x, 70, 13, ink), dot(x, 70, 7, '#e3c7a0'), dot(x, 70, 3, '#825536')]),
    ],
    rain: () => [
      rect(11, 30, 75, 26, 14, '#8095b2'), dot(49, 32, 24, '#99aec5'),
      dot(27, 39, 17, '#96afc4'), dot(71, 38, 16, '#96afc4'),
      line('M28 65l-7 13M48 65l-8 18M68 65l-6 12', '#367ca4', 6),
    ],
    sun: () => [dot(48, 48, 25, '#d38a31'), dot(48, 46, 24, '#f8c350'), dot(40, 37, 8, '#ffda79'),
      ...Array.from({length: 10}, (_, i) => group(`rotate(${36 * i} 48 48)`, line('M48 5v9', '#de932f', 6)))],
    lid: () => [shadow(60), oval(48, 52, 44, 13, '#356d6c'), oval(48, 48, 44, 13, '#6ca59a'),
      oval(48, 46, 36, 10, '#92c4b8'), rect(37, 28, 22, 17, 7, '#8e5833'), oval(48, 31, 11, 5, '#db9855')],
    bell: () => [
      shadow(84, 40), dot(48, 76, 10, '#80502c'), dot(48, 17, 10, '#b07328'), dot(48, 16, 5, white),
      path('M12 70C29 54 10 22 48 20C86 22 67 54 84 70Z', '#b46b29'),
      path('M16 67C29 54 15 22 47 20Q66 24 68 53L74 67Z', '#f0ad3b'),
      line('M31 51Q32 31 41 30', '#ffdc80', 7), rect(10, 65, 76, 12, 6, '#a66425'), rect(10, 64, 76, 8, 4, '#ffd36a'),
    ],
    moon: () => [dot(48, 48, 45, '#263f58'), moon(44, 45, 28), star(63, 28, 11, white), dot(76, 41, 2, white)],
    lander: () => [
      shadow(87), line('M32 54L12 84M64 54L84 84M5 84h17m52 0h17', '#364c58', 5),
      path('M33 62h30l6 14H27Z', '#5c6a76'), rect(15, 49, 66, 16, 5, '#af6134'),
      rect(15, 46, 66, 14, 4, '#ebac4f'), line('M63 31L75 8', deep, 3), dot(75, 8, 5, plum),
      path('M21 47L29 19L46 11L65 19L75 47Z', '#688999'),
      path('M24 44L31 19L45 12L57 19L64 44Z', '#d9e4df'),
      dot(45, 31, 13, '#fff8dd'), dot(45, 31, 10, '#294d68'), dot(42, 28, 4, '#90cee0'),
      ...[26, 37, 59, 70].map(x => dot(x, 53, 2.5, '#925531')),
    ],
    kit: () => head('kit'), plum: () => head('plum'), dot: () => head('dot'),
    ticket: () => [
      shadow(80), group('rotate(-8 48 48)', rect(8, 17, 80, 65, 6, '#b88048'), rect(8, 13, 80, 65, 6, '#ffe9ab'),
        line('M15 26h66M15 66h66', '#da9955'), ...[27, 48, 69].map(x => dot(x, 46, 7, plum))),
    ],
    letter: () => [
      shadow(82), ...[['m', 1, 18, -9, pine], ['a', 41, 29, 8, plum]].map(([s, x, y, r, c]) =>
        group(`translate(${x} ${y}) rotate(${r} 26 24)`,
          rect(0, 5, 51, 50, 8, '#9e6438'), rect(0, 0, 51, 50, 8, '#e2ac70'),
          rect(3, 3, 45, 44, 6, '#ffebbf'),
          svg('text', {x: 25, y: 35, 'text-anchor': 'middle', 'font-family': 'Georgia,serif',
            'font-size': 37, 'font-weight': 700, fill: c}, s))),
    ],
    tray: () => [
      shadow(77), rect(3, 22, 90, 55, 12, '#9f6439'), rect(3, 16, 90, 55, 12, '#e2af73'),
      rect(8, 21, 80, 45, 9, '#c5874e'), rect(9, 25, 78, 40, 8, '#efc485'),
      line('M29 36q8 3 30 0M46 58q11-3 25 0', '#ddb076'),
    ],
    map: () => [
      path('M5 21L34 11L62 21L91 11V75L62 85L34 75L5 85Z', '#edcc91', wood),
      path('M34 11L62 21V85L34 75', '#ffecbd'),
      line('M12 63L27 56L34 44L49 51L71 30', pine, 5), dot(12, 63, 5, deep),
      line('M63 22l16 16m0-16L63 38', plum, 6),
    ],
    mat: () => [
      line('M8 28v40m80-40v40', '#be8b4f', 7), rect(11, 20, 74, 56, 3, pine), rect(16, 26, 64, 44, 3, '#9ec0ac'),
      path('M24 48L48 30L72 48L48 66Z', '#f6d889'), dot(48, 48, 9, plum),
    ],
    cap: () => [
      shadow(74), path('M5 63Q7 17 43 17T81 62Z', '#356b87'), path('M7 61Q11 17 43 18Q58 27 54 61Z', '#6da4bc'),
      path('M32 60Q84 52 93 68Q91 80 32 60', '#254b60'), dot(43, 17, 5, plum), line('M5 63h60', '#223956', 5),
    ],
    pin: () => [shadow(86, 13), line('M21 85L61 32', '#5c6a76', 6),
      line('M22 82L61 32', '#bdcdd0', 2), dot(63, 30, 23, plum), dot(60, 27, 19, '#d96163'), dot(54, 20, 6, '#fbad95')],
    fig: () => [
      shadow(84, 29), path('M42 17Q43 31 27 39C0 64 26 90 50 86S96 66 66 36Q49 24 51 16Z', '#6d4771'),
      path('M42 17Q43 31 27 39C1 63 30 90 45 80Q60 71 49 33Z', '#94608a'),
      line('M46 19L49 8', pine, 8), oval(55, 60, 19, 21, '#ffdca2'), oval(55, 60, 15, 18, '#c76464'),
      dot(50, 60, 2, white), dot(58, 67, 2, white), dot(58, 56, 2, white),
    ],
  };
  drawings.soup = drawings.bowl;
  drawings.cup = drawings.mug;
  function toy(kind, size = 64) {
    if (extras.has(kind)) return extras.get(kind)(size);
    if (!Object.hasOwn(drawings, kind)) throw new Error('Unknown Moon Café prop ' + kind);
    return svg('svg', {viewBox: '0 0 96 96', width: size, height: size, 'aria-hidden': true,
      class: 'toy toy-' + kind, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}, ...drawings[kind]());
  }

  function render(ctx) { tracks.get(ctx.node.id[0])(ctx); }
  function register(code, handler) { tracks.set(code, handler); }
  function addToy(kind, draw) { extras.set(kind, draw); }
  function hasToy(kind) { return Object.hasOwn(drawings, kind) || extras.has(kind); }

  return {el, svg, button, toy, icon, addToy, hasToy, register, render};
})();
