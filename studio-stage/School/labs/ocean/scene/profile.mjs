import { hullPoint, keel } from './board.mjs';
import { surface } from './waves.mjs';

// For machines with WebGL disabled. Use the same orthographic camera and
// physical coordinates as the 3D side view so measurements remain exact.
export function createProfile(canvas) {
  const ctx = canvas.getContext('2d');
  let w, h;
  function resize(width, height, scale) {
    w = width;
    h = height;
    canvas.width = Math.max(1, Math.floor(w * scale));
    canvas.height = Math.max(1, Math.floor(h * scale));
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  }

  function render({ camera, sample, boardY, previousY, project }) {
    const ink = '#083442';
    const scale = w / (camera.right - camera.left);
    function board(y, pitch, ghost) {
      ctx.save();
      ctx.translate(...project(0, y, 0));
      ctx.rotate(-pitch);
      ctx.scale(scale, -scale);
      ctx.lineWidth = 1.5 / scale;
      ctx.fillStyle = ink;
      ctx.strokeStyle = ink;
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const x = i / 50 - 1;
        ctx.lineTo(x, keel(x));
      }
      for (let i = 100; i >= 0; i--) {
        const x = i / 50 - 1;
        ctx.lineTo(x, hullPoint(x, Math.PI)[1]);
      }
      ctx.closePath();
      if (ghost) {
        ctx.setLineDash([7 / scale, 5 / scale]);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#efa45d';
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ink;
        for (const x of [-0.51, -0.73]) {
          const base = keel(x) + 0.008;
          ctx.beginPath();
          ctx.moveTo(x, base);
          ctx.bezierCurveTo(x - 0.01, base - 0.05, x - 0.07, base - 0.122, x - 0.138, base - 0.122);
          ctx.bezierCurveTo(x - 0.165, base - 0.116, x - 0.096, base - 0.07, x - 0.118, base);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#e4f0ef');
    sky.addColorStop(0.7, '#ffe8ce');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    if (!sample.hideBoard) board(boardY, sample.pitch, false);
    const sea = ctx.createLinearGradient(0, h * 0.38, 0, h);
    sea.addColorStop(0, '#46cbd6cb');
    sea.addColorStop(1, '#053d57db');
    ctx.beginPath();
    for (let i = 0; i <= w; i++) {
      const x = camera.left + i / scale;
      ctx.lineTo(i, project(x, surface(x, 0, sample), 0)[1]);
    }
    ctx.lineWidth = 2;
    ctx.strokeStyle = ink;
    ctx.stroke();
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.fillStyle = sea;
    ctx.fill();
    if (sample.wire) {
      ctx.beginPath();
      const step = Math.max(1, scale / 5);
      const [x0, y0] = project(0, 0, 0);
      for (let x = x0 % step; x < w; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = y0 % step; y < h; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.strokeStyle = '#15455544';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    if (sample.ghost && !sample.hideBoard) board(previousY, sample.previousPitch ?? sample.pitch, true);
  }

  return { render, resize, destroy() {} };
}
