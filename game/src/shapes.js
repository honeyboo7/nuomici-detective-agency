// The cast: sixteen little vector critters and props, drawn from code so
// every scene is a real render and a difference is a real mutation of one.
function circle(ctx, x, y, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
function ellipse(ctx, x, y, rx, ry, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
function rrect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}
function starPath(ctx, x, y, r, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.46 : r, a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
}
export function drawStar(ctx, x, y, r, fill) { ctx.fillStyle = fill; starPath(ctx, x, y, r); ctx.fill(); }
function face(ctx, x, y, s) {
  circle(ctx, x - s * 0.16, y - s * 0.04, s * 0.045, '#3a2440');
  circle(ctx, x + s * 0.16, y - s * 0.04, s * 0.045, '#3a2440');
  ellipse(ctx, x - s * 0.3, y + s * 0.1, s * 0.11, s * 0.07, 'rgba(255,127,174,.75)');
  ellipse(ctx, x + s * 0.3, y + s * 0.1, s * 0.11, s * 0.07, 'rgba(255,127,174,.75)');
  ctx.strokeStyle = '#3a2440'; ctx.lineWidth = Math.max(1.4, s * 0.035); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y + s * 0.06, s * 0.11, 0.25, Math.PI - 0.25); ctx.stroke();
}
const DRAW = {
  mochi(ctx, x, y, s, c) {
    ellipse(ctx, x, y + s * 0.08, s * 0.52, s * 0.46, c);
    ellipse(ctx, x - s * 0.18, y - s * 0.22, s * 0.2, s * 0.12, 'rgba(255,255,255,.65)');
    face(ctx, x, y + s * 0.02, s);
  },
  cat(ctx, x, y, s, c) {
    tri(ctx, x - s * 0.42, y - s * 0.18, x - s * 0.34, y - s * 0.58, x - s * 0.08, y - s * 0.36, c);
    tri(ctx, x + s * 0.42, y - s * 0.18, x + s * 0.34, y - s * 0.58, x + s * 0.08, y - s * 0.36, c);
    circle(ctx, x, y, s * 0.46, c);
    tri(ctx, x - s * 0.34, y - s * 0.3, x - s * 0.3, y - s * 0.5, x - s * 0.16, y - s * 0.34, '#ffb3c9');
    tri(ctx, x + s * 0.34, y - s * 0.3, x + s * 0.3, y - s * 0.5, x + s * 0.16, y - s * 0.34, '#ffb3c9');
    face(ctx, x, y + s * 0.04, s * 0.92);
  },
  lantern(ctx, x, y, s, c) {
    ctx.strokeStyle = 'rgba(58,36,64,.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.72); ctx.lineTo(x, y - s * 0.42); ctx.stroke();
    ellipse(ctx, x, y, s * 0.42, s * 0.5, c);
    ellipse(ctx, x, y, s * 0.24, s * 0.5, 'rgba(255,255,255,.35)');
    rrect(ctx, x - s * 0.2, y - s * 0.56, s * 0.4, s * 0.13, 3, '#3a2440');
    rrect(ctx, x - s * 0.2, y + s * 0.44, s * 0.4, s * 0.13, 3, '#3a2440');
    ctx.strokeStyle = '#e84e86'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y + s * 0.57); ctx.lineTo(x, y + s * 0.78); ctx.stroke();
  },
  tree(ctx, x, y, s, c) {
    rrect(ctx, x - s * 0.07, y + s * 0.05, s * 0.14, s * 0.55, 4, '#8a5a44');
    circle(ctx, x - s * 0.3, y - s * 0.12, s * 0.34, c);
    circle(ctx, x + s * 0.3, y - s * 0.12, s * 0.34, c);
    circle(ctx, x, y - s * 0.42, s * 0.4, c);
    circle(ctx, x - s * 0.14, y - s * 0.5, s * 0.07, 'rgba(255,255,255,.8)');
    circle(ctx, x + s * 0.24, y - s * 0.2, s * 0.06, 'rgba(255,255,255,.8)');
    circle(ctx, x - s * 0.34, y - s * 0.05, s * 0.06, '#e84e86');
  },
  pine(ctx, x, y, s, c) {
    rrect(ctx, x - s * 0.07, y + s * 0.32, s * 0.14, s * 0.3, 4, '#8a5a44');
    tri(ctx, x - s * 0.52, y + s * 0.4, x + s * 0.52, y + s * 0.4, x, y - s * 0.15, c);
    tri(ctx, x - s * 0.42, y + s * 0.05, x + s * 0.42, y + s * 0.05, x, y - s * 0.45, c);
    tri(ctx, x - s * 0.3, y - s * 0.28, x + s * 0.3, y - s * 0.28, x, y - s * 0.75, c);
    ellipse(ctx, x, y - s * 0.68, s * 0.14, s * 0.07, '#ffffff');
    circle(ctx, x - s * 0.2, y + s * 0.12, s * 0.06, '#ffc857');
    circle(ctx, x + s * 0.22, y - s * 0.08, s * 0.06, '#ff7fae');
  },
  flower(ctx, x, y, s, c) {
    ctx.strokeStyle = '#5da86e'; ctx.lineWidth = Math.max(2, s * 0.07); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y + s * 0.62); ctx.quadraticCurveTo(x + s * 0.08, y + s * 0.2, x, y); ctx.stroke();
    ellipse(ctx, x + s * 0.18, y + s * 0.34, s * 0.18, s * 0.09, '#7fc98a');
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ellipse(ctx, x + Math.cos(a) * s * 0.27, y - s * 0.18 + Math.sin(a) * s * 0.27, s * 0.2, s * 0.15, c);
    }
    circle(ctx, x, y - s * 0.18, s * 0.17, '#ffd166');
  },
  mushroom(ctx, x, y, s, c) {
    rrect(ctx, x - s * 0.2, y - s * 0.02, s * 0.4, s * 0.55, s * 0.16, '#fff6f1');
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y - s * 0.02, s * 0.56, s * 0.44, 0, Math.PI, 0); ctx.fill();
    circle(ctx, x - s * 0.24, y - s * 0.26, s * 0.1, 'rgba(255,255,255,.9)');
    circle(ctx, x + s * 0.18, y - s * 0.36, s * 0.08, 'rgba(255,255,255,.9)');
    circle(ctx, x + s * 0.34, y - s * 0.14, s * 0.07, 'rgba(255,255,255,.9)');
    face(ctx, x, y + s * 0.22, s * 0.7);
  },
  balloon(ctx, x, y, s, c) {
    ctx.strokeStyle = 'rgba(58,36,64,.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y + s * 0.42);
    ctx.quadraticCurveTo(x - s * 0.16, y + s * 0.66, x + s * 0.05, y + s * 0.9); ctx.stroke();
    ellipse(ctx, x, y - s * 0.08, s * 0.42, s * 0.52, c);
    ellipse(ctx, x - s * 0.16, y - s * 0.3, s * 0.13, s * 0.2, 'rgba(255,255,255,.6)');
    tri(ctx, x - s * 0.09, y + s * 0.42, x + s * 0.09, y + s * 0.42, x, y + s * 0.56, c);
  },
  gift(ctx, x, y, s, c) {
    rrect(ctx, x - s * 0.44, y - s * 0.08, s * 0.88, s * 0.62, 5, c);
    rrect(ctx, x - s * 0.5, y - s * 0.3, s, s * 0.26, 5, c);
    rrect(ctx, x - s * 0.09, y - s * 0.3, s * 0.18, s * 0.84, 3, '#fff6f1');
    ellipse(ctx, x - s * 0.2, y - s * 0.44, s * 0.2, s * 0.12, '#e84e86');
    ellipse(ctx, x + s * 0.2, y - s * 0.44, s * 0.2, s * 0.12, '#e84e86');
  },
  house(ctx, x, y, s, c) {
    rrect(ctx, x - s * 0.44, y - s * 0.05, s * 0.88, s * 0.62, 4, '#fff6f1');
    tri(ctx, x - s * 0.58, y - s * 0.02, x + s * 0.58, y - s * 0.02, x, y - s * 0.58, c);
    rrect(ctx, x - s * 0.13, y + s * 0.14, s * 0.26, s * 0.43, 8, '#8a5a44');
    rrect(ctx, x - s * 0.36, y + s * 0.08, s * 0.2, s * 0.2, 3, '#ffe29a');
    rrect(ctx, x + s * 0.17, y + s * 0.08, s * 0.2, s * 0.2, 3, '#ffe29a');
    circle(ctx, x, y - s * 0.24, s * 0.1, '#fff6f1');
  },
  boat(ctx, x, y, s, c) {
    ctx.strokeStyle = '#8a5a44'; ctx.lineWidth = Math.max(2, s * 0.06);
    ctx.beginPath(); ctx.moveTo(x, y + s * 0.18); ctx.lineTo(x, y - s * 0.62); ctx.stroke();
    tri(ctx, x + s * 0.05, y - s * 0.6, x + s * 0.05, y + s * 0.1, x + s * 0.46, y + s * 0.1, '#fff6f1');
    tri(ctx, x - s * 0.05, y - s * 0.48, x - s * 0.05, y + s * 0.1, x - s * 0.36, y + s * 0.1, c);
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(x - s * 0.58, y + s * 0.18); ctx.lineTo(x + s * 0.58, y + s * 0.18);
    ctx.lineTo(x + s * 0.38, y + s * 0.52); ctx.lineTo(x - s * 0.38, y + s * 0.52); ctx.closePath(); ctx.fill();
    drawStar(ctx, x, y - s * 0.68, s * 0.13, '#ffc857');
  },
  star(ctx, x, y, s, c) {
    drawStar(ctx, x, y, s * 0.58, c);
    face(ctx, x, y + s * 0.05, s * 0.8);
  },
  planet(ctx, x, y, s, c) {
    ctx.strokeStyle = '#ffc857'; ctx.lineWidth = Math.max(3, s * 0.1);
    ctx.beginPath(); ctx.ellipse(x, y + s * 0.08, s * 0.72, s * 0.24, -0.28, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, x, y, s * 0.44, c);
    ellipse(ctx, x - s * 0.14, y - s * 0.16, s * 0.16, s * 0.1, 'rgba(255,255,255,.55)');
    circle(ctx, x + s * 0.18, y + s * 0.14, s * 0.09, 'rgba(58,36,64,.18)');
    face(ctx, x, y + s * 0.02, s * 0.78);
  },
  telescope(ctx, x, y, s, c) {
    ctx.save(); ctx.translate(x, y - s * 0.18); ctx.rotate(-0.62);
    rrect(ctx, -s * 0.58, -s * 0.16, s * 1.05, s * 0.32, s * 0.14, c);
    rrect(ctx, s * 0.34, -s * 0.2, s * 0.2, s * 0.4, 4, '#ffc857');
    ctx.restore();
    ctx.strokeStyle = '#3a2440'; ctx.lineWidth = Math.max(2.5, s * 0.07); ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - s * 0.36, y + s * 0.62);
    ctx.moveTo(x, y); ctx.lineTo(x + s * 0.36, y + s * 0.62);
    ctx.moveTo(x, y); ctx.lineTo(x, y + s * 0.62); ctx.stroke();
    circle(ctx, x, y, s * 0.1, '#ffc857');
  },
  cupcake(ctx, x, y, s, c) {
    ctx.fillStyle = '#f2a65a'; ctx.beginPath();
    ctx.moveTo(x - s * 0.42, y + s * 0.02); ctx.lineTo(x + s * 0.42, y + s * 0.02);
    ctx.lineTo(x + s * 0.3, y + s * 0.58); ctx.lineTo(x - s * 0.3, y + s * 0.58); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(138,90,68,.5)'; ctx.lineWidth = 2;
    for (const dx of [-0.24, 0, 0.24]) { ctx.beginPath(); ctx.moveTo(x + dx * s, y + s * 0.06); ctx.lineTo(x + dx * s * 0.8, y + s * 0.54); ctx.stroke(); }
    circle(ctx, x - s * 0.28, y - s * 0.06, s * 0.26, c);
    circle(ctx, x + s * 0.28, y - s * 0.06, s * 0.26, c);
    circle(ctx, x, y - s * 0.3, s * 0.3, c);
    circle(ctx, x, y - s * 0.62, s * 0.13, '#e84e86');
    ctx.strokeStyle = '#5da86e'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.72); ctx.quadraticCurveTo(x + s * 0.12, y - s * 0.84, x + s * 0.2, y - s * 0.8); ctx.stroke();
  },
  teapot(ctx, x, y, s, c) {
    ellipse(ctx, x, y + s * 0.12, s * 0.5, s * 0.42, c);
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(x - s * 0.44, y); ctx.lineTo(x - s * 0.78, y - s * 0.3); ctx.lineTo(x - s * 0.66, y + s * 0.14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = Math.max(4, s * 0.13);
    ctx.beginPath(); ctx.arc(x + s * 0.52, y + s * 0.08, s * 0.26, -1.2, 1.2); ctx.stroke();
    ellipse(ctx, x, y - s * 0.3, s * 0.3, s * 0.13, c);
    circle(ctx, x, y - s * 0.44, s * 0.1, '#e84e86');
    face(ctx, x - s * 0.04, y + s * 0.14, s * 0.8);
  },
  book(ctx, x, y, s, c) {
    rrect(ctx, x - s * 0.42, y - s * 0.52, s * 0.84, s * 1.04, 6, c);
    rrect(ctx, x - s * 0.34, y - s * 0.44, s * 0.68, s * 0.88, 4, '#fff6f1');
    drawStar(ctx, x, y - s * 0.14, s * 0.2, '#ffc857');
    ctx.strokeStyle = 'rgba(58,36,64,.4)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (const dy of [0.16, 0.3]) { ctx.beginPath(); ctx.moveTo(x - s * 0.22, y + dy * s); ctx.lineTo(x + s * 0.22, y + dy * s); ctx.stroke(); }
  },
  fish(ctx, x, y, s, c) {
    tri(ctx, x + s * 0.3, y, x + s * 0.68, y - s * 0.34, x + s * 0.68, y + s * 0.34, c);
    ellipse(ctx, x - s * 0.05, y, s * 0.52, s * 0.36, c);
    ellipse(ctx, x - s * 0.05, y + s * 0.12, s * 0.4, s * 0.2, 'rgba(255,255,255,.4)');
    circle(ctx, x - s * 0.32, y - s * 0.08, s * 0.07, '#3a2440');
    ctx.strokeStyle = 'rgba(58,36,64,.45)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x - s * 0.08, y, s * 0.24, -1.1, 1.1); ctx.stroke();
    tri(ctx, x - s * 0.02, y - s * 0.3, x + s * 0.22, y - s * 0.52, x + s * 0.28, y - s * 0.24, c);
  },
  coral(ctx, x, y, s, c) {
    ctx.strokeStyle = c; ctx.lineCap = 'round';
    const branch = (bx, by, len, ang, w) => {
      ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(bx, by);
      const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
      ctx.lineTo(ex, ey); ctx.stroke(); circle(ctx, ex, ey, w * 0.62, c);
      return [ex, ey];
    };
    const [ax, ay] = branch(x, y + s * 0.55, s * 0.62, -Math.PI / 2, s * 0.17);
    branch(ax, ay, s * 0.42, -Math.PI / 2 - 0.65, s * 0.13);
    branch(ax, ay, s * 0.46, -Math.PI / 2 + 0.55, s * 0.13);
    branch(x, y + s * 0.55, s * 0.44, -Math.PI / 2 - 0.95, s * 0.12);
    branch(x, y + s * 0.55, s * 0.4, -Math.PI / 2 + 0.95, s * 0.12);
  },
  shell(ctx, x, y, s, c) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y + s * 0.18, s * 0.54, s * 0.46, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3;
    for (const a of [-1.15, -0.6, 0, 0.6, 1.15]) {
      ctx.beginPath(); ctx.moveTo(x, y + s * 0.2);
      ctx.lineTo(x + Math.sin(a) * s * 0.5, y + s * 0.18 - Math.cos(a) * s * 0.44); ctx.stroke();
    }
    circle(ctx, x, y - s * 0.02, s * 0.14, '#fff6f1');
    ellipse(ctx, x, y + s * 0.24, s * 0.56, s * 0.12, c);
  },
  snowman(ctx, x, y, s, c) {
    circle(ctx, x, y + s * 0.3, s * 0.42, '#ffffff');
    circle(ctx, x, y - s * 0.28, s * 0.3, '#ffffff');
    tri(ctx, x, y - s * 0.26, x + s * 0.34, y - s * 0.18, x, y - s * 0.14, '#ff9f45');
    circle(ctx, x - s * 0.11, y - s * 0.38, s * 0.04, '#3a2440');
    rrect(ctx, x - s * 0.34, y - s * 0.62, s * 0.68, s * 0.11, 4, c);
    rrect(ctx, x - s * 0.22, y - s * 0.92, s * 0.44, s * 0.32, 4, c);
    rrect(ctx, x - s * 0.3, y - s * 0.06, s * 0.6, s * 0.14, 6, '#e84e86');
    circle(ctx, x, y + s * 0.24, s * 0.05, '#3a2440');
    circle(ctx, x, y + s * 0.42, s * 0.05, '#3a2440');
  },
};
export const SHAPE_KINDS = Object.keys(DRAW);
export function drawShape(ctx, kind, x, y, size, color, accessory = null) {
  ctx.save();
  ctx.translate(x, y + size * 0.52);
  ctx.fillStyle = 'rgba(58,36,64,.16)';
  ctx.beginPath(); ctx.ellipse(0, 0, size * 0.42, size * 0.1, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  (DRAW[kind] || DRAW.mochi)(ctx, x, y, size, color);
  if (accessory === 'bow') {
    ellipse(ctx, x - size * 0.17, y - size * 0.58, size * 0.17, size * 0.11, '#e84e86');
    ellipse(ctx, x + size * 0.17, y - size * 0.58, size * 0.17, size * 0.11, '#e84e86');
    circle(ctx, x, y - size * 0.58, size * 0.08, '#ffc857');
  } else if (accessory === 'star') {
    drawStar(ctx, x + size * 0.34, y - size * 0.52, size * 0.2, '#ffc857');
  } else if (accessory === 'dots') {
    circle(ctx, x - size * 0.22, y + size * 0.18, size * 0.09, '#ffffff');
    circle(ctx, x + size * 0.16, y + size * 0.3, size * 0.08, '#ffffff');
    circle(ctx, x + size * 0.05, y - size * 0.05, size * 0.07, '#ffffff');
  } else if (accessory === 'stripe') {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, size * 0.5, 0, Math.PI * 2); ctx.clip();
    rrect(ctx, x - size * 0.55, y + size * 0.08, size * 1.1, size * 0.18, 4, '#ffffff');
    ctx.restore();
  }
}
