const $ = (id) => document.getElementById(id);
const chart = makeChart($('sky'));
const stage = $('stage');
let rect,
  time = 0,
  angle = 0,
  checkDepth = false,
  playing = false,
  frame;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const readable = (n) => (Math.abs(n) < 0.005 ? 0 : n).toFixed(2).replace('-', '−');
const put = (id, text) => {
  if ($(id).textContent !== text) $(id).textContent = text;
};

// Adjust only the text box. The leader always ends at the measured centre.
function label(pixel, visible) {
  const tag = $('tag'),
    pointer = $('leader');
  tag.hidden = !visible;
  pointer.toggleAttribute('hidden', !visible);
  if (!visible) return;
  const { x, y } = pixel,
    w = stage.clientWidth,
    h = stage.clientHeight;
  const side = x > w * 0.6 ? -1 : 1;
  const left = clamp(
    x + side * Math.min(100, w * 0.23) - tag.offsetWidth / 2,
    10,
    w - tag.offsetWidth - 10
  );
  const top = clamp(y - 72, 43, h - 76);
  tag.style.left = left + 'px';
  tag.style.top = top + 'px';
  const end = left + (side === 1 ? 0 : tag.offsetWidth),
    lineY = top + tag.offsetHeight / 2;
  pointer.querySelector('path').setAttribute('d', `M${x} ${y} L${end - side * 15} ${lineY} H${end}`);
  for (const c of pointer.querySelectorAll('circle')) {
    c.setAttribute('cx', x);
    c.setAttribute('cy', y);
  }
}

function draw(announce = false) {
  const yaw = (angle * Math.PI) / 180;
  const observation = Optics.observe(time, yaw, rect);
  const { pixel, point, front, hidden } = observation;
  chart.draw(observation, yaw);
  label(pixel, !checkDepth || !hidden);
  put('seconds', time.toFixed(2) + ' s');
  put('read-angle', angle + '°');
  put('moon-z', readable(point.z));
  put('planet-z', front === null ? 'Clear' : readable(front));
  const mark = (n) => 50 + 20 * n + '%';
  $('moon-mark').style.left = mark(point.z);
  $('planet-mark').hidden = front === null;
  if (front !== null) $('planet-mark').style.left = mark(front);
  const message = hidden
    ? checkDepth
      ? 'The planet blocks the centre of Moss. The chart has hidden its label. Choose Side to bring it back.'
      : 'The label sits on the orange planet. Choose Side, then return to Start and try Check depth.'
    : front === null
      ? 'The line to Moss misses the planet. The moon and its label are both visible.'
      : 'Moss is closer to you than the planet. Its label belongs here.';
  put('prompt', message);
  put(
    'working',
    front === null
      ? 'The camera ray misses the planet, so the marker can stay.'
      : `The moon is at ${readable(point.z)}. The near side of the planet is at ${readable(front)}. ${hidden ? 'The planet blocks the centre of Moss.' : 'The moon’s centre is in front.'}`
  );
  if (announce) put('live', `${angle} degrees at ${time.toFixed(2)} seconds. ${message}`);
  $('time').value = time;
  $('turn').value = angle;
}

function turn(value) {
  if (playing) stop();
  angle = clamp(Math.round(value), -180, 180);
  draw(true);
}
$('turn').oninput = (e) => turn(+e.target.value);
for (const b of document.querySelectorAll('[data-yaw]')) b.onclick = () => turn(+b.dataset.yaw);
for (const b of document.querySelectorAll('[data-rule]'))
  b.onclick = () => {
    checkDepth = b.dataset.rule === 'depth';
    for (const other of document.querySelectorAll('[data-rule]'))
      other.setAttribute('aria-pressed', String(b === other));
    draw(true);
  };
let drag;
stage.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  stage.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, angle };
};
stage.onpointermove = (e) => {
  if (drag && e.isPrimary) turn(drag.angle + ((e.clientX - drag.x) * 300) / stage.clientWidth);
};
stage.onlostpointercapture = () => {
  drag = null;
};
stage.onkeydown = (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    turn(angle + (e.key === 'ArrowLeft' ? -5 : 5));
  }
};
function stop() {
  playing = false;
  cancelAnimationFrame(frame);
  put('play', 'Play');
}
$('play').onclick = () => {
  if (playing) {
    stop();
    draw(true);
    return;
  }
  playing = true;
  put('play', 'Pause');
  const start = performance.now() - time * 1000;
  function tick(now) {
    if (!playing) return;
    time = (Math.max(0, now - start) / 1000) % Optics.period;
    draw();
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
};
$('time').oninput = (e) => {
  stop();
  time = +e.target.value;
  draw(true);
};
$('reset').onclick = () => {
  stop();
  time = 0;
  angle = 0;
  document.querySelector('[data-rule=flat]').click();
};
document.onvisibilitychange = () => {
  if (document.hidden) stop();
};
$('source').textContent = Optics.cover.toString().replace(/\n  /g, '\n');
function resize() {
  rect = chart.resize();
  draw();
}
new ResizeObserver(resize).observe(stage);
resize();
