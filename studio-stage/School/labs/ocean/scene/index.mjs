import * as T from './vendor/three.module.js';
import { keel } from './board.mjs';
import { surface, waveDefaults } from './waves.mjs';
import { frameCamera, home, bindControls } from './camera.mjs';
import { probeWater } from './probe.mjs';
import { createStage } from './stage.mjs';
import { createProfile } from './profile.mjs';

export { surface, sunDirection } from './waves.mjs';

const defaults = {
  ...waveDefaults,
  height: 0.1,
  pitch: 0,
  wind: 0.4,
  sun: 0.04,
  focusY: 0.11,
  hideBoard: false,
};

// The host owns the timeline. Coordinates returned by render() and project()
// are CSS pixels from the top left of the canvas. Use canvas.width/height for
// the physical pixel budget. After a resize, call resize() then render(sample).
export function createScene(canvas, { onChange } = {}) {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: false });
  const stage = context ? createStage(canvas, context) : createProfile(canvas);
  const renderer = context ? 'webgl2' : 'profile';
  const initial = context ? home : { ...home, view: 'side' };
  let width, height, camera, renderedY;
  let pixelScale = 1;
  let pose = { ...initial };
  let sample = defaults;
  const point = new T.Vector3();
  function project(x, y, z) {
    point.set(x, y, z).project(camera);
    return [width * 0.5 * (1 + point.x), height * 0.5 * (1 - point.y)];
  }
  // The board's origin is the centre of the underside. Keep camera coordinates
  // (positive y up) separate from the overlay's conversion to CSS pixels.
  function boardPoint() {
    if (!Number.isFinite(renderedY)) return null;
    const { x, y, z } = point.set(0, renderedY, 0).project(camera);
    if (!(Math.abs(x) <= 1 && Math.abs(y) <= 1 && Math.abs(z) <= 1)) return null;
    return { x, y };
  }
  function measureBoard() {
    if (!context || context.isContextLost()) return null;
    if (width !== canvas.clientWidth || height !== canvas.clientHeight) return null;
    const projected = boardPoint();
    if (!projected) return null;
    const rect = { left: 0, top: 0, width, height };
    const reading = stage.measureBoard(camera, rect);
    return reading && { point: projected, rect, ...reading };
  }
  // CSS pixels in, metres out. Only the nearest water within ±3 m of each
  // horizontal axis is selectable. Side and profile snap to the z = 0 slice.
  function pickWater(px, py) {
    return probeWater(px, py, { camera, view: pose.view, width, height, sample });
  }
  function resize() {
    renderedY = undefined;
    width = Math.max(canvas.clientWidth, 1);
    height = Math.max(canvas.clientHeight, 1);
    camera = frameCamera(width, height, pose, sample);
    stage.resize(width, height, Math.min(window.devicePixelRatio, 2) * pixelScale);
  }
  function render(values = {}) {
    renderedY = undefined;
    const next = { ...defaults, ...values };
    if (next.span !== undefined && (!Number.isFinite(next.span) || next.span <= 0)) {
      throw new RangeError('The frame width must be positive');
    }
    if (next.span !== sample.span || next.focusY !== sample.focusY) {
      camera = frameCamera(width, height, pose, next);
    }
    sample = next;
    const waterY = surface(0, 0, sample);
    const boardY = waterY + sample.height;
    const previousWater = surface(0, 0, { ...sample, time: sample.previousTime ?? sample.time });
    const previousY = previousWater + (sample.previousHeight ?? sample.height);
    stage.render({ camera, view: pose.view, sample, waterY, boardY, previousY, project });
    if (!sample.hideBoard) renderedY = boardY;
    const c = Math.cos(sample.pitch),
      s = Math.sin(sample.pitch);
    const at = (x) => project(x * c - keel(x) * s, boardY + x * s + keel(x) * c, 0);
    return {
      board: project(0, boardY, 0),
      water: project(0, waterY, 0),
      nose: at(1),
      tail: at(-1),
      previous: project(0, previousY, 0),
    };
  }
  function moved() {
    renderedY = undefined;
    camera = frameCamera(width, height, pose, sample);
    if (onChange) onChange();
    else render(sample);
  }
  function setView(view) {
    if (!['side', 'top', 'perspective'].includes(view)) throw new RangeError('Unknown view');
    pose = { ...initial, view: context ? view : 'side' };
    moved();
  }
  function setPixelScale(scale) {
    if (!Number.isFinite(scale) || scale <= 0 || scale > 1)
      throw new RangeError('Expected 0 < scale ≤ 1');
    if (pixelScale === scale) return;
    pixelScale = scale;
    resize();
    moved();
  }
  function orbit(dx, dy) {
    if (pose.view !== 'perspective') return;
    pose.yaw += dx;
    pose.elevation = T.MathUtils.clamp(pose.elevation + dy, 0.135, 1.5);
    moved();
  }
  function zoom(factor) {
    pose.zoom = T.MathUtils.clamp(pose.zoom * factor, 0.55, 2.3);
    moved();
  }
  function resetCamera() {
    setView('perspective');
  }
  function captureCamera() {
    return {
      yaw: Math.atan2(Math.sin(pose.yaw), Math.cos(pose.yaw)),
      elevation: pose.elevation,
      zoom: pose.zoom,
    };
  }
  function restoreCamera({ yaw, elevation, zoom }) {
    pose = { ...pose, yaw, elevation, zoom };
    moved();
  }
  const detach = bindControls(canvas, { orbit, zoom, reset: () => setView(pose.view) });
  canvas.addEventListener('webglcontextrestored', moved);
  function destroy() {
    renderedY = undefined;
    canvas.removeEventListener('webglcontextrestored', moved);
    detach();
    stage.destroy();
  }
  resize();
  return {
    renderer,
    project,
    boardPoint,
    measureBoard,
    pickWater,
    render,
    resize,
    setView,
    setPixelScale,
    resetCamera,
    captureCamera,
    restoreCamera,
    destroy,
  };
}
