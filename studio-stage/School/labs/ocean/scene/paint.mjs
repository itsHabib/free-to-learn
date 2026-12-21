// Original artwork in board coordinates. Mapping the ink to the complete
// hull lets the stripes continue over the rail and onto the underside.
import * as T from './vendor/three.module.js';

export function art(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  draw(context);
  const ink = new T.CanvasTexture(canvas);
  ink.colorSpace = T.SRGBColorSpace;
  ink.anisotropy = 4;
  return ink;
}

function outline(ctx, halfWidth, inset, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 160; i++) {
      const x = side * Math.cos((i * Math.PI) / 160);
      ctx.lineTo(x * (1 - inset * 0.88), side * halfWidth(x) * (1 - inset));
    }
  }
  ctx.closePath();
  ctx.fill();
}

// A crest cut into a round mark. Visible up close and in the overhead view.
function crest(ctx) {
  ctx.save();
  ctx.translate(0.719, 0);
  ctx.scale(0.087, 0.087);
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fillStyle = '#112d3e';
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#fee5a9';
  ctx.beginPath();
  ctx.arc(-0.22, -0.22, 0.53, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f47635';
  ctx.beginPath();
  ctx.arc(-0.22, -0.22, 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#112d3e';
  ctx.fill(new Path2D('M-1 0 Q-.65 .11 -.22 -.02 T1 -.05 L1 1 L-1 1Z'));
  ctx.lineWidth = 0.08;
  ctx.strokeStyle = '#ffe5ae';
  for (let i = 0; i < 3; i++) {
    ctx.translate(0.04, 0.2);
    ctx.stroke(new Path2D('M-1.2 -.06 Q-.7 .08 -.29 -.06 T.52 -.06 T1.25 -.06'));
  }
  ctx.restore();
}

export function deckArt(halfWidth) {
  return art(2048, 640, (ctx) => {
    ctx.translate(1024, 320);
    ctx.scale(1024, 640 / 0.62);
    ctx.fillStyle = '#bb4a21';
    ctx.fillRect(-1, -0.31, 2, 0.62);
    outline(ctx, halfWidth, 0.012, '#ff9f5e');
    outline(ctx, halfWidth, 0.039, '#ffdfa5');
    outline(ctx, halfWidth, 0.051, '#19344a');
    outline(ctx, halfWidth, 0.065, '#fff3d6');
    ctx.clip();
    // Diagonal resin inlay and the longitudinal stringer.
    ctx.save();
    ctx.transform(1, 0, -0.46, 1, -0.18, 0);
    const stripes = [
      [-0.09, 0.022, '#173446'],
      [-0.055, 0.008, '#173446'],
      [-0.03, 0.09, '#e34c25'],
      [0.073, 0.125, '#ff8746'],
      [0.21, 0.115, '#ffb865'],
      [0.335, 0.022, '#ffd497'],
    ];
    for (const [start, width, color] of stripes) {
      ctx.fillStyle = color;
      ctx.fillRect(start, -0.32, width, 0.64);
    }
    ctx.restore();
    ctx.fillStyle = '#945635';
    ctx.fillRect(-1, -0.005, 2, 0.01);
    ctx.fillStyle = '#e9ad68';
    ctx.fillRect(-1, -0.002, 2, 0.004);
    crest(ctx);
    // The narrow uneven grain stays registered to the object on zoom.
    for (let i = 0; i < 77; i++) {
      const y = -0.29 + i * 0.0076;
      ctx.beginPath();
      ctx.moveTo(-1, y);
      ctx.quadraticCurveTo(-0.3, y + 0.009 * Math.cos(i), 1, y);
      ctx.lineWidth = 0.00096;
      ctx.strokeStyle = 'rgba(116,68,36,.09)';
      ctx.stroke();
    }
  });
}

export function gripArt() {
  return art(512, 512, (ctx) => {
    ctx.fillStyle = '#142532';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = -1; i <= 16; i++) {
      for (let j = -1; j <= 16; j++) {
        const x = i * 32,
          y = j * 32;
        ctx.fillStyle = '#51626a';
        ctx.fill(new Path2D(`M${x} ${y - 13}l14 12 -14 11 -14 -11Z`));
        ctx.fillStyle = '#223742';
        ctx.fill(new Path2D(`M${x} ${y - 10}l13 11 -13 11 -13 -11Z`));
      }
    }
  });
}
