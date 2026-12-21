'use strict';
const el = id => document.getElementById(id);
const {marks, eyes, board, edge} = crossingFrame;
const accent = '#9bffda', ember = '#ff925e', night = '#092f34', white = '#fffdf2';
const segment = (from, to, color, width = 5, dash = '') =>
  `<line x1="${from[0]}" y1="${from[1]}" x2="${to[0]}" y2="${to[1]}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round"/>`;
const dot = ([x,y], color) =>
  `<circle cx="${x}" cy="${y}" r="17" fill="${color}" stroke="${night}" stroke-width="7"/>`;

function update(point) {
  const ruler = point ? marks[point] : null;
  const outline = segment(marks.left, marks.right, night, 12) +
    segment(marks.left, marks.right, ember, 7, '14 14');
  let overlay = outline;
  if(ruler) {
    const column = marks.edge[0] + 195;
    for(const [color, width] of [[night,12],[white,6]]) {
      overlay += segment([column, marks.edge[1]], [column, ruler[1]], color, width);
      for(const p of [ruler,marks.edge]) overlay += segment(p, [column+22,p[1]], color,width);
    }
  }
  for(const key of ['eyes','board']) {
    const [x,y] = marks[key];
    const active = key===point;
    const tx = x-335, ty = key==='eyes'?y+92:y-100;
    overlay += segment([x,y],[tx,ty],night,13) + segment([x,y],[tx,ty],active?accent:white,6);
    overlay += dot([x,y],!point||active?accent:white);
    overlay += `<rect x="${tx-139}" y="${ty-42}" width="278" height="84" rx="19" fill="${night}"/>
      <text x="${tx}" y="${ty+16}" fill="${active?accent:white}" font-weight="650" font-size="50" text-anchor="middle">${key==='eyes'?'Eyes':'Board'}</text>`;
  }
  el('markers').innerHTML=overlay;
  const pick = point==='eyes', gap = pick ? eyes : board;
  if(point) {
    el('gap').textContent=(gap>0?'+':'−')+Math.abs(gap).toFixed(1)+' cm';
    el('gap').dataset.low=String(gap<0);
    el('name').textContent=(pick?'Eyes':'Board')+' − line';
    el('label').textContent=gap>0?'above the line':'below the line';
    el('feedback').textContent=pick?
      'The rider can see over the line. Would that keep the board from hitting it? Try the other mark.':
      'The game checks the underside at the centre. At '+(edge+gap).toFixed(1)+' cm, the board clips the line by '+Math.abs(gap)+' cm. Try a faster launch.';
    for(const button of document.querySelectorAll('[data-point]'))
      button.setAttribute('aria-pressed', String(button.dataset.point===point));
  }
  // The miniature compares the two heights. Magnify small gaps so a phone
  // can still show which of the two positions lies above the other.
  const y = !point ? 40 : pick ? 61 : 21;
  document.querySelector('.inset').innerHTML=segment([15,y],[197,y],ember,4,'8 9')+
    (point ? segment([24,pick?16:56],[190,pick?16:56],accent,6) : '');
}
for(const button of document.querySelectorAll('[data-point]'))
  button.addEventListener('click',()=>update(button.dataset.point));
update(null);
