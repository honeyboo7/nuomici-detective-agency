// Suspect portraits and scene props for the Mochi Detective Agency.
// Everything is drawn from code at render time: a scene difference is a
// real mutation (recolour, vanish, accessory, grow, shrink, pattern) of
// one of these little vector critters, never a swapped image.
//
// The painter below works in unit space: each portrait function receives
// a pen whose coordinates are already scaled by the requested size, so
// the drawing code reads as proportions of the character instead of
// pixel arithmetic repeated on every line.

const INK = '#3a2440';
const PAPER = '#fff6f1';
const BERRY = '#e84e86';
const GOLD = '#ffc857';
const BLUSH = 'rgba(255,127,174,.75)';

// A pen bound to one character: origin at its centre, unit = its size.
function makePen(ctx, cx, cy, size, mainColour) {
  const X = (u) => cx + u * size;
  const Y = (u) => cy + u * size;
  const pen = {
    ctx,
    colour: mainColour,
    // Escape hatch for the two portraits that need a rotated frame
    // (planet ring, telescope barrel): centre and size in pixels.
    centre: { x: cx, y: cy },
    size,
    // Filled circle / ellipse in unit coordinates.
    dot(u, v, r, fill = mainColour) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(X(u), Y(v), r * size, 0, Math.PI * 2);
      ctx.fill();
    },
    oval(u, v, rx, ry, fill = mainColour) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.ellipse(X(u), Y(v), rx * size, ry * size, 0, 0, Math.PI * 2);
      ctx.fill();
    },
    // Rounded rectangle given by its top-left corner and extent.
    box(u, v, w, h, radius, fill = mainColour) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.roundRect(X(u), Y(v), w * size, h * size, radius * size);
      ctx.fill();
    },
    // Triangle from three unit-space points.
    wedge(points, fill = mainColour) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      points.forEach(([u, v], i) => (i ? ctx.lineTo(X(u), Y(v)) : ctx.moveTo(X(u), Y(v))));
      ctx.closePath();
      ctx.fill();
    },
    // Open polyline with round caps; width is in unit space too.
    stroke(points, width, colour) {
      ctx.strokeStyle = colour;
      ctx.lineWidth = Math.max(1.6, width * size);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      points.forEach(([u, v], i) => (i ? ctx.lineTo(X(u), Y(v)) : ctx.moveTo(X(u), Y(v))));
      ctx.stroke();
    },
    // Quadratic curve through a control point.
    curve(from, control, to, width, colour) {
      ctx.strokeStyle = colour;
      ctx.lineWidth = Math.max(1.6, width * size);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(X(from[0]), Y(from[1]));
      ctx.quadraticCurveTo(X(control[0]), Y(control[1]), X(to[0]), Y(to[1]));
      ctx.stroke();
    },
    // Half-ellipse dome (mushroom cap, shell fan).
    dome(u, v, rx, ry, fill = mainColour) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.ellipse(X(u), Y(v), rx * size, ry * size, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
    },
    // The shared sleepy-cute face, scaled by `k` relative to the body.
    face(v = 0, k = 1) {
      pen.dot(-0.16 * k, v - 0.04 * k, 0.045 * k, INK);
      pen.dot(0.16 * k, v - 0.04 * k, 0.045 * k, INK);
      pen.oval(-0.3 * k, v + 0.1 * k, 0.11 * k, 0.07 * k, BLUSH);
      pen.oval(0.3 * k, v + 0.1 * k, 0.11 * k, 0.07 * k, BLUSH);
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(1.4, 0.035 * k * size);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(X(0), Y(v + 0.06 * k), 0.11 * k * size, 0.25, Math.PI - 0.25);
      ctx.stroke();
    },
    star(u, v, r, fill = GOLD) {
      drawStar(ctx, X(u), Y(v), r * size, fill);
    },
  };
  return pen;
}

export function drawStar(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 ? r * 0.46 : r;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

// One portrait painter per kind. Proportions match the agency's case
// files, so suspects look the same on the board as in the scene.
const PORTRAITS = {
  mochi(p) {
    p.oval(0, 0.08, 0.52, 0.46);
    p.oval(-0.18, -0.22, 0.2, 0.12, 'rgba(255,255,255,.65)');
    p.face(0.02);
  },
  cat(p) {
    for (const side of [-1, 1]) {
      p.wedge([[side * 0.42, -0.18], [side * 0.34, -0.58], [side * 0.08, -0.36]]);
    }
    p.dot(0, 0, 0.46);
    for (const side of [-1, 1]) {
      p.wedge([[side * 0.34, -0.3], [side * 0.3, -0.5], [side * 0.16, -0.34]], '#ffb3c9');
    }
    p.face(0.04, 0.92);
  },
  lantern(p) {
    p.stroke([[0, -0.72], [0, -0.42]], 0.035, 'rgba(58,36,64,.55)');
    p.oval(0, 0, 0.42, 0.5);
    p.oval(0, 0, 0.24, 0.5, 'rgba(255,255,255,.35)');
    p.box(-0.2, -0.56, 0.4, 0.13, 0.05, INK);
    p.box(-0.2, 0.44, 0.4, 0.13, 0.05, INK);
    p.stroke([[0, 0.57], [0, 0.78]], 0.05, BERRY);
  },
  tree(p) {
    p.box(-0.07, 0.05, 0.14, 0.55, 0.06, '#8a5a44');
    p.dot(-0.3, -0.12, 0.34);
    p.dot(0.3, -0.12, 0.34);
    p.dot(0, -0.42, 0.4);
    p.dot(-0.14, -0.5, 0.07, 'rgba(255,255,255,.8)');
    p.dot(0.24, -0.2, 0.06, 'rgba(255,255,255,.8)');
    p.dot(-0.34, -0.05, 0.06, BERRY);
  },
  pine(p) {
    p.box(-0.07, 0.32, 0.14, 0.3, 0.06, '#8a5a44');
    const tiers = [
      [0.52, 0.4, -0.15],
      [0.42, 0.05, -0.45],
      [0.3, -0.28, -0.75],
    ];
    for (const [half, base, tip] of tiers) {
      p.wedge([[-half, base], [half, base], [0, tip]]);
    }
    p.oval(0, -0.68, 0.14, 0.07, '#ffffff');
    p.dot(-0.2, 0.12, 0.06, GOLD);
    p.dot(0.22, -0.08, 0.06, '#ff7fae');
  },
  flower(p) {
    p.curve([0, 0.62], [0.08, 0.2], [0, 0], 0.07, '#5da86e');
    p.oval(0.18, 0.34, 0.18, 0.09, '#7fc98a');
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      p.oval(Math.cos(a) * 0.27, -0.18 + Math.sin(a) * 0.27, 0.2, 0.15);
    }
    p.dot(0, -0.18, 0.17, '#ffd166');
  },
  mushroom(p) {
    p.box(-0.2, -0.02, 0.4, 0.55, 0.16, PAPER);
    p.dome(0, -0.02, 0.56, 0.44);
    const spots = [[-0.24, -0.26, 0.1], [0.18, -0.36, 0.08], [0.34, -0.14, 0.07]];
    for (const [u, v, r] of spots) p.dot(u, v, r, 'rgba(255,255,255,.9)');
    p.face(0.22, 0.7);
  },
  balloon(p) {
    p.curve([0, 0.42], [-0.16, 0.66], [0.05, 0.9], 0.035, 'rgba(58,36,64,.6)');
    p.oval(0, -0.08, 0.42, 0.52);
    p.oval(-0.16, -0.3, 0.13, 0.2, 'rgba(255,255,255,.6)');
    p.wedge([[-0.09, 0.42], [0.09, 0.42], [0, 0.56]]);
  },
  gift(p) {
    p.box(-0.44, -0.08, 0.88, 0.62, 0.08);
    p.box(-0.5, -0.3, 1, 0.26, 0.08);
    p.box(-0.09, -0.3, 0.18, 0.84, 0.05, PAPER);
    p.oval(-0.2, -0.44, 0.2, 0.12, BERRY);
    p.oval(0.2, -0.44, 0.2, 0.12, BERRY);
  },
  house(p) {
    p.box(-0.44, -0.05, 0.88, 0.62, 0.06, PAPER);
    p.wedge([[-0.58, -0.02], [0.58, -0.02], [0, -0.58]]);
    p.box(-0.13, 0.14, 0.26, 0.43, 0.12, '#8a5a44');
    p.box(-0.36, 0.08, 0.2, 0.2, 0.05, '#ffe29a');
    p.box(0.17, 0.08, 0.2, 0.2, 0.05, '#ffe29a');
    p.dot(0, -0.24, 0.1, PAPER);
  },
  boat(p) {
    p.stroke([[0, 0.18], [0, -0.62]], 0.06, '#8a5a44');
    p.wedge([[0.05, -0.6], [0.05, 0.1], [0.46, 0.1]], PAPER);
    p.wedge([[-0.05, -0.48], [-0.05, 0.1], [-0.36, 0.1]]);
    p.wedge([[-0.58, 0.18], [0.58, 0.18], [0.38, 0.52], [-0.38, 0.52]]);
    p.star(0, -0.68, 0.13);
  },
  star(p) {
    p.star(0, 0, 0.58, p.colour);
    p.face(0.05, 0.8);
  },
  planet(p) {
    const { ctx, centre, size } = p;
    ctx.save();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = Math.max(3, size * 0.1);
    ctx.beginPath();
    ctx.ellipse(centre.x, centre.y + size * 0.08, size * 0.72, size * 0.24, -0.28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    p.dot(0, 0, 0.44);
    p.oval(-0.14, -0.16, 0.16, 0.1, 'rgba(255,255,255,.55)');
    p.dot(0.18, 0.14, 0.09, 'rgba(58,36,64,.18)');
    p.face(0.02, 0.78);
  },
  telescope(p) {
    p.stroke([[0, 0], [-0.36, 0.62]], 0.07, INK);
    p.stroke([[0, 0], [0.36, 0.62]], 0.07, INK);
    p.stroke([[0, 0], [0, 0.62]], 0.07, INK);
    // Barrel angled up at the stars, drawn in a rotated frame.
    const { ctx, centre, size } = p;
    ctx.save();
    ctx.translate(centre.x, centre.y - size * 0.18);
    ctx.rotate(-0.62);
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.roundRect(-size * 0.58, -size * 0.16, size * 1.05, size * 0.32, size * 0.14);
    ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.roundRect(size * 0.34, -size * 0.2, size * 0.2, size * 0.4, 4);
    ctx.fill();
    ctx.restore();
    p.dot(0, 0, 0.1, GOLD);
  },
  cupcake(p) {
    p.wedge([[-0.42, 0.02], [0.42, 0.02], [0.3, 0.58], [-0.3, 0.58]], '#f2a65a');
    for (const dx of [-0.24, 0, 0.24]) {
      p.stroke([[dx, 0.06], [dx * 0.8, 0.54]], 0.035, 'rgba(138,90,68,.5)');
    }
    p.dot(-0.28, -0.06, 0.26);
    p.dot(0.28, -0.06, 0.26);
    p.dot(0, -0.3, 0.3);
    p.dot(0, -0.62, 0.13, BERRY);
    p.curve([0, -0.72], [0.12, -0.84], [0.2, -0.8], 0.04, '#5da86e');
  },
  teapot(p) {
    p.oval(0, 0.12, 0.5, 0.42);
    p.wedge([[-0.44, 0], [-0.78, -0.3], [-0.66, 0.14]]);
    p.curve([0.42, -0.12], [0.86, 0.08], [0.42, 0.3], 0.13, p.colour);
    p.oval(0, -0.3, 0.3, 0.13);
    p.dot(0, -0.44, 0.1, BERRY);
    p.face(0.14, 0.8);
  },
  book(p) {
    p.box(-0.42, -0.52, 0.84, 1.04, 0.09);
    p.box(-0.34, -0.44, 0.68, 0.88, 0.06, PAPER);
    p.star(0, -0.14, 0.2);
    for (const v of [0.16, 0.3]) {
      p.stroke([[-0.22, v], [0.22, v]], 0.04, 'rgba(58,36,64,.4)');
    }
  },
  fish(p) {
    p.wedge([[0.3, 0], [0.68, -0.34], [0.68, 0.34]]);
    p.oval(-0.05, 0, 0.52, 0.36);
    p.oval(-0.05, 0.12, 0.4, 0.2, 'rgba(255,255,255,.4)');
    p.dot(-0.32, -0.08, 0.07, INK);
    p.curve([-0.2, -0.22], [0.08, 0], [-0.2, 0.22], 0.04, 'rgba(58,36,64,.45)');
    p.wedge([[-0.02, -0.3], [0.22, -0.52], [0.28, -0.24]]);
  },
  coral(p) {
    const limbs = [
      [[0, 0.55], [0, -0.07], 0.17],
      [[0, -0.07], [-0.26, -0.42], 0.13],
      [[0, -0.07], [0.24, -0.47], 0.13],
      [[0, 0.55], [-0.36, 0.2], 0.12],
      [[0, 0.55], [0.34, 0.22], 0.12],
    ];
    for (const [from, to, width] of limbs) {
      p.stroke([from, to], width, p.colour);
      p.dot(to[0], to[1], width * 0.62);
    }
  },
  shell(p) {
    p.dome(0, 0.18, 0.54, 0.46);
    for (const a of [-1.15, -0.6, 0, 0.6, 1.15]) {
      p.stroke([[0, 0.2], [Math.sin(a) * 0.5, 0.18 - Math.cos(a) * 0.44]], 0.05, 'rgba(255,255,255,.75)');
    }
    p.dot(0, -0.02, 0.14, PAPER);
    p.oval(0, 0.24, 0.56, 0.12);
  },
  snowman(p) {
    p.dot(0, 0.3, 0.42, '#ffffff');
    p.dot(0, -0.28, 0.3, '#ffffff');
    p.wedge([[0, -0.26], [0.34, -0.18], [0, -0.14]], '#ff9f45');
    p.dot(-0.11, -0.38, 0.04, INK);
    p.box(-0.34, -0.62, 0.68, 0.11, 0.06);
    p.box(-0.22, -0.92, 0.44, 0.32, 0.06);
    p.box(-0.3, -0.06, 0.6, 0.14, 0.09, BERRY);
    p.dot(0, 0.24, 0.05, INK);
    p.dot(0, 0.42, 0.05, INK);
  },
};

export const SHAPE_KINDS = Object.keys(PORTRAITS);

// Accessories are the marks a culprit can leave behind; the same four
// marks appear on suspect cards, so a mark found in the scene can be
// matched against the board by eye.
function drawAccessory(pen, accessory) {
  if (accessory === 'bow') {
    pen.oval(-0.17, -0.58, 0.17, 0.11, BERRY);
    pen.oval(0.17, -0.58, 0.17, 0.11, BERRY);
    pen.dot(0, -0.58, 0.08, GOLD);
  } else if (accessory === 'star') {
    pen.star(0.34, -0.52, 0.2);
  } else if (accessory === 'dots') {
    pen.dot(-0.22, 0.18, 0.09, '#ffffff');
    pen.dot(0.16, 0.3, 0.08, '#ffffff');
    pen.dot(0.05, -0.05, 0.07, '#ffffff');
  } else if (accessory === 'stripe') {
    pen.box(-0.5, 0.08, 1, 0.18, 0.06, 'rgba(255,255,255,.92)');
  }
}

export function drawShape(ctx, kind, x, y, size, color, accessory = null) {
  // Soft ground shadow so portraits sit in the scene instead of floating.
  ctx.fillStyle = 'rgba(58,36,64,.16)';
  ctx.beginPath();
  ctx.ellipse(x, y + size * 0.52, size * 0.42, size * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
  const pen = makePen(ctx, x, y, size, color);
  (PORTRAITS[kind] || PORTRAITS.mochi)(pen);
  if (accessory) drawAccessory(pen, accessory);
}
