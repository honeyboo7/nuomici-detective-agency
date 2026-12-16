// Rendering: before/after crime-scene panels, the evidence board between
// them (red string from every found clue to its numbered pin), HUD with
// the real volume numbers, the six case files, magnifier lens, and the
// accuse / verdict cards that close each case.
import { VIEW, PANEL, CRYSTAL_X, COLORS, DIFFICULTIES, formatTime, TOTAL_DIFFS } from './config.js';
import { WORLDS, sceneName } from './worlds.js';
import { rightVariant } from './scene-gen.js';
import { drawShape, drawStar } from './shapes.js';
import {
  foundCount, remainingCount, clearedScenes, echoActive,
  ACCUSE_UNLOCK_CLUES, earlyBonusFor, accusationReady,
} from './state.js';
import { CASES, caseOfScene, caseNumber, culpritIndex, suspectMatches } from './cases.js';
import { mulberry32 } from './random.js';

const FONT = '"Avenir Next","Trebuchet MS",Verdana,sans-serif';
function text(ctx, str, x, y, size, color = COLORS.ink, align = 'left', weight = 800) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y);
}
function rrect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function chip(ctx, x, y, label, fill = '#ffffff') {
  ctx.font = `800 17px ${FONT}`;
  const w = ctx.measureText(label).width + 26;
  rrect(ctx, x, y, w, 34, 17, fill);
  text(ctx, label, x + w / 2, y + 18, 17, COLORS.ink, 'center');
  return w;
}

export function drawBackdrop(ctx, scene) {
  const w = scene.world, rng = mulberry32(scene.seed ^ 0x51ab);
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL.h);
  grad.addColorStop(0, w.sky[0]); grad.addColorStop(1, w.sky[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, PANEL.w, PANEL.h);
  // sun / moon and drifting dots (stars, petals, bubbles by world)
  ctx.fillStyle = 'rgba(255,241,190,.95)';
  ctx.beginPath(); ctx.arc(PANEL.w - 74, 62, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < 42; i++) {
    ctx.beginPath(); ctx.arc(rng() * PANEL.w, rng() * 190, 1.6 + rng() * 2.6, 0, Math.PI * 2); ctx.fill();
  }
  // far hills
  ctx.fillStyle = w.far; ctx.beginPath(); ctx.moveTo(0, 218);
  for (let x = 0; x <= PANEL.w; x += 54) ctx.quadraticCurveTo(x + 27, 168 + rng() * 44, x + 54, 212 + rng() * 18);
  ctx.lineTo(PANEL.w, PANEL.h); ctx.lineTo(0, PANEL.h); ctx.closePath(); ctx.fill();
  // ground with a winding path
  ctx.fillStyle = w.ground; ctx.fillRect(0, 252, PANEL.w, PANEL.h - 252);
  ctx.fillStyle = w.groundDark;
  for (let i = 0; i < 26; i++) {
    ctx.beginPath();
    ctx.ellipse(rng() * PANEL.w, 262 + rng() * (PANEL.h - 272), 16 + rng() * 30, 5 + rng() * 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,246,241,.65)'; ctx.lineWidth = 26; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(60, PANEL.h + 8);
  ctx.bezierCurveTo(180, 356, 330, 402, PANEL.w - 70, 300); ctx.stroke();
}

export function drawSceneContents(ctx, scene, side) {
  drawBackdrop(ctx, scene);
  const sorted = [...scene.objects].sort((a, b) => a.y - b.y);
  for (const obj of sorted) {
    if (side === 'left') drawShape(ctx, obj.kind, obj.x, obj.y, obj.size, obj.color);
    else {
      const v = rightVariant(scene, obj);
      if (!v.hidden) drawShape(ctx, obj.kind, obj.x, obj.y, v.size, v.color, v.accessory);
    }
  }
}

function panelFrame(ctx, x, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(58,36,64,.28)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  rrect(ctx, x - 5, PANEL.y - 5, PANEL.w + 10, PANEL.h + 10, 22, '#ffffff');
  ctx.restore();
  void label;
}
function drawPanel(ctx, game, side, x) {
  panelFrame(ctx, x, side === 'left' ? 'BEFORE' : 'AFTER');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, PANEL.y, PANEL.w, PANEL.h, 18); ctx.clip();
  ctx.translate(x, PANEL.y);
  drawSceneContents(ctx, game.scene, side);
  // found rings
  for (const d of game.scene.differences) {
    if (!d.found) continue;
    const pulse = 1 + Math.sin(game.elapsed * 4 + d.x) * 0.05;
    const fresh = game.elapsed - (d.foundAt ?? 0) < 6;
    ctx.globalAlpha = fresh ? 1 : 0.55;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.size * 0.72 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = COLORS.deepPink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.size * 0.72 * pulse, 0, Math.PI * 2); ctx.stroke();
    drawStar(ctx, d.x + d.size * 0.62, d.y - d.size * 0.62, 11, COLORS.gold);
    ctx.globalAlpha = 1;
  }
  // miss marks + hint pulse
  for (const m of game.marks) {
    const a = 1 - (game.elapsed - m.at) / 0.9;
    ctx.strokeStyle = `rgba(232,78,134,${a})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13); ctx.stroke();
  }
  if (game.hintPulse && game.elapsed - game.hintPulse.at < 2.2) {
    const t = (game.elapsed - game.hintPulse.at) / 2.2;
    ctx.strokeStyle = `rgba(255,200,87,${1 - t})`; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(game.hintPulse.x, game.hintPulse.y, 26 + t * 58, 0, Math.PI * 2); ctx.stroke();
  }
  if (game.pulse && game.elapsed - game.pulse.at < 2.6) {
    const t = (game.elapsed - game.pulse.at) / 2.6;
    const r = 74 + Math.sin(game.elapsed * 5) * 7;
    const g = ctx.createRadialGradient(game.pulse.x, game.pulse.y, 8, game.pulse.x, game.pulse.y, r);
    g.addColorStop(0, `rgba(255,127,174,${0.42 * (1 - t * 0.5)})`);
    g.addColorStop(1, 'rgba(255,127,174,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(game.pulse.x, game.pulse.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(232,78,134,${1.0 * (1 - t * 0.5)})`; ctx.lineWidth = 5;
    ctx.setLineDash([12, 9]); ctx.lineDashOffset = -game.elapsed * 40;
    ctx.beginPath(); ctx.arc(game.pulse.x, game.pulse.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
  rrect(ctx, x + 14, PANEL.y + 12, 104, 30, 15, 'rgba(58,36,64,.72)');
  text(ctx, side === 'left' ? 'BEFORE' : 'AFTER', x + 66, PANEL.y + 28, 16, '#ffffff', 'center');
}

export function facetY(i) { return PANEL.y + 66 + i * 54; }
function drawCrystal(ctx, game) {
  const found = foundCount(game);
  text(ctx, 'EVIDENCE', CRYSTAL_X, PANEL.y + 2, 15, COLORS.deepPink, 'center');
  // pedestal + glow
  const glow = ctx.createRadialGradient(CRYSTAL_X, 344, 8, CRYSTAL_X, 344, 190);
  glow.addColorStop(0, `rgba(255,127,174,${0.16 + found * 0.055})`);
  glow.addColorStop(1, 'rgba(255,127,174,0)');
  ctx.fillStyle = glow; ctx.fillRect(CRYSTAL_X - 190, 130, 380, 430);
  ctx.strokeStyle = 'rgba(139,111,216,.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(CRYSTAL_X, PANEL.y + 34); ctx.lineTo(CRYSTAL_X, PANEL.y + PANEL.h - 22); ctx.stroke();
  game.scene.differences.forEach((d, i) => {
    const y = facetY(i), lit = d.found;
    ctx.save(); ctx.translate(CRYSTAL_X, y);
    if (lit) { ctx.shadowColor = COLORS.pink; ctx.shadowBlur = 22; }
    ctx.fillStyle = lit ? COLORS.deepPink : '#e9e2f4';
    ctx.beginPath();
    ctx.moveTo(0, -25); ctx.lineTo(19, 0); ctx.lineTo(0, 25); ctx.lineTo(-19, 0); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = lit ? '#ffd3e4' : '#ffffff';
    ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(19, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
    text(ctx, String(i + 1), CRYSTAL_X, y + 1, 17, lit ? '#ffffff' : '#b8a6c9', 'center');
  });
  // detective mochi under the evidence board, magnifier in paw
  drawShape(ctx, 'mochi', CRYSTAL_X, PANEL.y + PANEL.h - 6, 40, '#ffd9e8');
  ctx.strokeStyle = COLORS.deepPink; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(CRYSTAL_X + 30, PANEL.y + PANEL.h - 34, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(CRYSTAL_X + 39, PANEL.y + PANEL.h - 24); ctx.lineTo(CRYSTAL_X + 50, PANEL.y + PANEL.h - 12); ctx.stroke();
  text(ctx, `${found}/7`, CRYSTAL_X, PANEL.y + 24, 21, COLORS.deepPink, 'center');
}
function drawChains(ctx, game) {
  game.scene.differences.forEach((d, i) => {
    if (!d.found) return;
    const fy = facetY(i);
    const age = Math.min(1, (game.elapsed - (d.foundAt ?? 0)) / 0.55);
    ctx.save();
    ctx.strokeStyle = '#d63a5f'; ctx.lineWidth = 4; ctx.shadowColor = 'rgba(214,58,95,.5)'; ctx.shadowBlur = 6; ctx.lineCap = 'round';
    ctx.shadowColor = COLORS.pink; ctx.shadowBlur = 12;
    ctx.setLineDash([10, 7]); ctx.lineDashOffset = -game.elapsed * 46;
    const lx = PANEL.leftX + d.x, rx = PANEL.rightX + d.x, y = PANEL.y + d.y;
    ctx.beginPath(); ctx.moveTo(lx, y);
    ctx.quadraticCurveTo((lx + CRYSTAL_X) / 2, y + (fy - y) * 0.4 - 26, lx + (CRYSTAL_X - lx) * age, y + (fy - y) * age);
    ctx.stroke();
    if (age >= 1) {
      ctx.beginPath(); ctx.moveTo(CRYSTAL_X, fy);
      ctx.quadraticCurveTo((CRYSTAL_X + rx) / 2, fy + (y - fy) * 0.4 - 26, rx, y);
      ctx.stroke();
    }
    ctx.restore();
  });
  for (const p of game.particles) {
    ctx.fillStyle = p.color; ctx.globalAlpha = Math.max(0, p.life / 0.75);
    drawStar(ctx, p.x, p.y, 6, p.color);
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, game) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, '#ffeef5'); grad.addColorStop(0.55, '#fff6f1'); grad.addColorStop(1, '#ffe3ee');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawShape(ctx, 'mochi', 52, 48, 56, '#ffd9e8');
  text(ctx, 'MOCHI DETECTIVE AGENCY', 92, 30, 32, COLORS.ink);
  text(ctx, 'Blink clues. Accuse early. Name the culprit.', 94, 58, 19, COLORS.deepPink, 'left', 800);
  let x = 92;
  for (const label of ['72 SCENES', `${TOTAL_DIFFS} CLUES`, '6 CASES', '3 SUSPECTS']) {
    x += chip(ctx, x, 74, label, '#ffffff') + 8;
  }
  // right stats
  const low = game.timeLeft < 20 && game.playing;
  rrect(ctx, 896, 16, 118, 62, 16, low ? '#e84e86' : '#3a2440');
  text(ctx, 'TIME', 955, 33, 14, 'rgba(255,255,255,.75)', 'center');
  text(ctx, formatTime(game.timeLeft), 955, 58, 30, '#ffffff', 'center');
  rrect(ctx, 1026, 16, 118, 62, 16, '#ffffff');
  text(ctx, 'SCORE', 1085, 33, 14, '#8a6d8f', 'center');
  text(ctx, String(game.score), 1085, 58, 28, COLORS.ink, 'center');
  rrect(ctx, 1156, 16, 104, 62, 16, game.streak >= 3 ? COLORS.gold : '#ffffff');
  text(ctx, 'STREAK', 1208, 33, 14, '#8a6d8f', 'center');
  text(ctx, `x${game.streak}`, 1208, 58, 28, COLORS.ink, 'center');
  text(ctx, `Case ${caseNumber(game.sceneIndex)}/6 · ${caseOfScene(game.sceneIndex).title} · Scene ${(game.sceneIndex % 12) + 1}/12`,
    1258, 94, 17, '#8a6d8f', 'right', 700);
}

function button(ctx, game, id, x, y, w, label, fill = '#ffffff', color = COLORS.ink) {
  rrect(ctx, x, y, w, 46, 23, fill);
  text(ctx, label, x + w / 2, y + 24, 18, color, 'center');
  game.buttons.push({ id, x, y, w, h: 46 });
}
function drawBottom(ctx, game) {
  const found = foundCount(game), left = remainingCount(game);
  rrect(ctx, 26, 588, 430, 112, 20, '#3a2440');
  text(ctx, `EVIDENCE ${found} / 7`, 50, 620, 30, '#ffffff');
  text(ctx, left ? `${left} clues still hiding · Case ${caseNumber(game.sceneIndex)}: ${caseOfScene(game.sceneIndex).title}` : 'All clues found — name the culprit!', 50, 654, 17, '#ffd3e4', 'left', 700);
  for (let i = 0; i < 7; i++) {
    const x = 356 + i * 0; // pips drawn below instead
    void x;
  }
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i < found ? COLORS.pink : 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.arc(56 + i * 34, 684, 11, 0, Math.PI * 2); ctx.fill();
    if (i < found) drawStar(ctx, 56 + i * 34, 684, 7, '#ffffff');
  }
  text(ctx, `mistakes ${game.mistakes}`, 420, 684, 16, 'rgba(255,255,255,.7)', 'right', 700);
  drawSuspectRail(ctx, game);
  if (game.message && game.elapsed < game.messageUntil) {
    text(ctx, game.message, 868, 700, game.message.length > 46 ? 15 : 17, COLORS.deepPink, 'center');
  } else {
    text(ctx, 'Hold E replay · H witness tip · M lens · A case files · ←/→ scene', 872, 700, 15, '#b08bb4', 'center', 600);
  }
  const echoReady = game.elapsed >= game.echoCooldownUntil;
  button(ctx, game, 'echo', 486, 632, 150, echoActive(game) ? 'REPLAY ON' : echoReady ? 'REPLAY · HOLD' : `REPLAY ${Math.ceil(game.echoCooldownUntil - game.elapsed)}s`, echoActive(game) ? COLORS.deepPink : '#ffd3e4', echoActive(game) ? '#ffffff' : COLORS.ink);
  button(ctx, game, 'hint', 648, 632, 130, `TIP · ${game.hintsLeft}`, COLORS.gold);
  button(ctx, game, 'magnifier', 790, 632, 150, game.magnifier ? 'LENS ON' : 'MAGNIFIER', game.magnifier ? COLORS.mint : '#ffffff');
  button(ctx, game, 'map', 952, 632, 120, 'CASES 6');
  button(ctx, game, 'prev', 1084, 632, 52, '‹');
  button(ctx, game, 'next', 1144, 632, 52, '›');
  button(ctx, game, 'difficulty', 1196, 632, 58, `LV${game.difficulty + 1}`, '#ffe3ee');
}

// Live suspect rail: the three suspects stay on screen while searching,
// their match counts rising with every pinned clue, so the decision to
// accuse early is always visible. The button prices the gamble.
function drawSuspectRail(ctx, game) {
  const caseFile = caseOfScene(game.sceneIndex);
  const matches = suspectMatches(game.sceneIndex, game.evidence);
  const found = foundCount(game);
  caseFile.suspects.forEach((suspect, i) => {
    const x = 486 + i * 176, y = 588, w = 166, h = 40;
    const ruledOut = game.wrongSet.includes(i);
    const leading = matches[i] > 0 && matches[i] === Math.max(...matches);
    rrect(ctx, x, y, w, h, 14, ruledOut ? '#e8dde9' : leading ? '#ffe3ee' : '#ffffff');
    if (leading && !ruledOut) {
      ctx.strokeStyle = COLORS.deepPink; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(x + 1, y + 1, w - 2, h - 2, 13); ctx.stroke();
    }
    drawShape(ctx, suspect.kind, x + 26, y + 19, 30, suspect.color.hex, suspect.mark);
    text(ctx, suspect.name.split(' ')[0], x + 50, y + 14, 16, ruledOut ? '#a58aa8' : COLORS.ink);
    text(ctx, ruledOut ? 'RULED OUT' : `matches ${matches[i]}`, x + 50, y + 30, 13.5,
      ruledOut ? '#c04a6d' : leading ? COLORS.deepPink : '#8a6d8f', 'left', 800);
  });
  const ready = accusationReady(game);
  const lockedByWrongCall = found >= ACCUSE_UNLOCK_CLUES && found < game.accuseLockedUntilClues;
  const label = ready
    ? `ACCUSE NOW +${earlyBonusFor(found)}`
    : lockedByWrongCall
      ? 'PIN 1 MORE CLUE'
      : `ACCUSE AT ${ACCUSE_UNLOCK_CLUES}/7`;
  const bx = 1022, by = 588, bw = 232, bh = 40;
  rrect(ctx, bx, by, bw, bh, 20, ready ? COLORS.deepPink : '#e8dde9');
  text(ctx, label, bx + bw / 2, by + 21, 18, ready ? '#ffffff' : '#a58aa8', 'center');
  if (ready) game.buttons.push({ id: 'accuse-now', x: bx, y: by, w: bw, h: bh });
}

function drawMagnifier(ctx, game) {
  if (!game.magnifier) return;
  const { x, y } = game.mouse;
  const side = x < CRYSTAL_X ? 'left' : 'right';
  const panelX = side === 'left' ? PANEL.leftX : PANEL.rightX;
  const lx = x - panelX, ly = y - PANEL.y;
  if (lx < 0 || lx > PANEL.w || ly < 0 || ly > PANEL.h) return;
  const R = 104, zoom = 1.9;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x, y); ctx.scale(zoom, zoom); ctx.translate(-lx, -ly);
  drawSceneContents(ctx, game.scene, side);
  for (const d of game.scene.differences) {
    if (!d.found) continue;
    ctx.strokeStyle = COLORS.deepPink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.size * 0.72, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = COLORS.deepPink; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8a5a44'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + R * 0.72, y + R * 0.72); ctx.lineTo(x + R * 1.22, y + R * 1.22); ctx.stroke();
  ctx.strokeStyle = 'rgba(232,78,134,.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 18, y); ctx.lineTo(x - 6, y); ctx.moveTo(x + 6, y); ctx.lineTo(x + 18, y);
  ctx.moveTo(x, y - 18); ctx.lineTo(x, y - 6); ctx.moveTo(x, y + 6); ctx.lineTo(x, y + 18);
  ctx.stroke();
  rrect(ctx, x - 62, y - R - 34, 124, 28, 14, 'rgba(58,36,64,.8)');
  text(ctx, 'MAGNIFIER', x, y - R - 19, 15, '#ffffff', 'center');
}

function drawAtlas(ctx, game) {
  ctx.fillStyle = 'rgba(58,36,64,.55)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  rrect(ctx, 90, 56, 1100, 608, 26, '#fff6f1');
  text(ctx, 'CASE FILES', 130, 102, 34, COLORS.ink);
  text(ctx, `6 cases · 72 scenes · 504 clues · ${clearedScenes(game)} scenes solved`,
    1070, 102, 19, '#8a6d8f', 'right', 700);
  WORLDS.forEach((world, wi) => {
    const y = 140 + wi * 84;
    text(ctx, `CASE ${wi + 1} · ${CASES[wi].title.toUpperCase()} — ${world.name}`, 130, y + 14, 17, COLORS.deepPink);
    for (let s = 0; s < 12; s++) {
      const idx = wi * 12 + s, x = 130 + s * 88, done = game.progress[idx];
      const current = idx === game.sceneIndex;
      const tg = ctx.createLinearGradient(x, y + 30, x, y + 74);
      tg.addColorStop(0, world.sky[0]); tg.addColorStop(1, world.sky[1]);
      rrect(ctx, x, y + 30, 76, 44, 12, tg);
      ctx.fillStyle = world.ground; ctx.fillRect(x + 3, y + 62, 70, 9);
      drawShape(ctx, world.kinds[0], x + 58, y + 52, 30, world.accent);
      if (current) { ctx.strokeStyle = COLORS.deepPink; ctx.lineWidth = 3.5; ctx.strokeRect(x + 2, y + 32, 72, 40); }
      text(ctx, String(idx + 1), x + 22, y + 48, 19, ['harbor','observatory'].includes(world.id) ? '#ffffff' : COLORS.ink, 'center');
      if (done) {
        for (let k = 0; k < done.stars; k++) drawStar(ctx, x + 24 + k * 14, y + 66, 6, COLORS.gold);
        if (done.solved) text(ctx, 'CLOSED', x + 38, y + 39, 11, COLORS.deepPink, 'center');
      } else text(ctx, '7 clues', x + 38, y + 66, 12, current ? '#ffffff' : '#a58bb0', 'center', 700);
      game.buttons.push({ id: `scene:${idx}`, x, y: y + 30, w: 76, h: 44 });
    }
  });
  button(ctx, game, 'close-map', 1090, 92 - 46, 70, '✕', '#ffe3ee');
}

function drawEndCard(ctx, game) {
  if (game.phase === 'accuse' || game.phase === 'verdict') return;
  if (!game.failed && !game.paused) return;
  ctx.fillStyle = 'rgba(58,36,64,.26)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  rrect(ctx, 370, 352, 540, 204, 26, 'rgba(255,246,241,.96)');
  drawShape(ctx, 'mochi', 438, 424, 62, '#ffd9e8');
  if (game.paused && !game.failed) {
    text(ctx, 'PAUSED', 680, 402, 36, COLORS.ink, 'center');
    text(ctx, 'The case waits for you, detective.', 680, 440, 19, '#8a6d8f', 'center', 700);
    button(ctx, game, 'pause', 580, 472, 200, 'RESUME', COLORS.pink, '#ffffff');
    return;
  }
  text(ctx, 'CASE GONE COLD', 682, 400, 36, COLORS.ink, 'center');
  text(ctx, `${foundCount(game)}/7 clues found — ${remainingCount(game)} stayed hidden`, 682, 444, 19, '#8a6d8f', 'center', 700);
  button(ctx, game, 'retry', 512, 478, 160, 'TRY AGAIN', COLORS.pink, '#ffffff');
  button(ctx, game, 'map', 688, 478, 160, 'CASES 6');
}

function traitChip(ctx, x, y, label, lit) {
  ctx.font = `800 15px ${FONT}`;
  const w = ctx.measureText(label).width + 22;
  rrect(ctx, x, y, w, 30, 15, lit ? COLORS.deepPink : '#efe6f4');
  text(ctx, label, x + w / 2, y + 16, 15, lit ? '#ffffff' : '#8a6d8f', 'center');
  return w;
}
function drawAccuse(ctx, game) {
  if (game.phase !== 'accuse' && game.phase !== 'verdict') return;
  const caseFile = caseOfScene(game.sceneIndex);
  const matches = suspectMatches(game.sceneIndex, game.evidence);
  const closed = game.phase === 'verdict';
  ctx.fillStyle = 'rgba(58,36,64,.45)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  rrect(ctx, 70, 70, 1140, 592, 26, '#fff6f1');
  text(ctx, closed ? 'VERDICT' : game.earlyAccusation ? 'ACCUSE EARLY?' : 'NAME THE CULPRIT', 640, 112, 38, COLORS.ink, 'center');
  text(ctx, closed || !game.earlyAccusation
    ? `Case ${caseNumber(game.sceneIndex)} · ${caseFile.title} — ${game.evidence.length}/7 clues found · time bonus +${game.clearBonus}`
    : `Case ${caseNumber(game.sceneIndex)} · ${caseFile.title} — ${game.evidence.length}/7 clues · right now pays +${earlyBonusFor(game.evidence.length)}, wrong costs −150`,
    640, 146, 18, COLORS.deepPink, 'center', 700);
  // evidence board, left: the seven cards the player actually found
  rrect(ctx, 100, 172, 470, 360, 18, '#3a2440');
  text(ctx, 'EVIDENCE BOARD', 126, 200, 19, '#ffd3e4');
  if (closed) {
    ctx.save();
    ctx.translate(335, 352); ctx.rotate(-0.22);
    ctx.strokeStyle = 'rgba(214,58,95,.4)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-168, -40, 336, 80, 12); ctx.stroke();
    text(ctx, 'CASE CLOSED', 0, 2, 44, 'rgba(214,58,95,.38)', 'center');
    ctx.restore();
  }
  game.evidence.forEach((card, i) => {
    const y = 232 + i * 42;
    ctx.fillStyle = COLORS.deepPink;
    ctx.beginPath(); ctx.arc(140, y, 13, 0, Math.PI * 2); ctx.fill();
    text(ctx, String(card.order + 1), 140, y + 1, 15, '#ffffff', 'center');
    text(ctx, card.text, 164, y, 15.5, '#ffffff', 'left', 700);
  });
  // suspects, right: trait chips light up where evidence matches
  caseFile.suspects.forEach((s, i) => {
    const x = 596 + i * 198, y = 172, w = 186, h = 360;
    const isCulprit = closed && i === culpritIndex(game.sceneIndex);
    const wasWrong = game.accused === i && !closed;
    rrect(ctx, x, y, w, h, 18, isCulprit ? '#ffe3ee' : '#ffffff');
    if (isCulprit || wasWrong) {
      ctx.strokeStyle = isCulprit ? COLORS.deepPink : '#d63a5f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(x + 2, y + 2, w - 4, h - 4, 16); ctx.stroke();
    }
    drawShape(ctx, s.kind, x + w / 2, y + 62, 80, s.color.hex, s.mark);
    text(ctx, s.name, x + w / 2, y + 122, 18, COLORS.ink, 'center');
    text(ctx, `matches ${matches[i]} clue${matches[i] === 1 ? '' : 's'}`, x + w / 2, y + 146, 16,
      matches[i] ? COLORS.deepPink : '#a58bb0', 'center', 800);
    const litTraits = new Set(game.evidence.map((e) => e.trait));
    const chips = [
      [`${s.color.name} smear`, s.color.name],
      [s.markLabel, s.markLabel],
      [s.habit, s.habit],
      [`${s.name.split(' ')[0]} prints`, s.name],
    ];
    let cy = y + 162;
    for (const [label, key] of chips) {
      traitChip(ctx, x + 14, cy, label, litTraits.has(key));
      cy += 34;
    }
    if (!closed && game.wrongSet.includes(i)) {
      button(ctx, game, `accuse:${i}`, x + 18, y + h - 62, w - 36, 'NOT A MATCH', '#efe6f4', '#a58bb0');
    } else if (!closed) button(ctx, game, `accuse:${i}`, x + 18, y + h - 62, w - 36, 'ACCUSE', COLORS.deepPink, '#ffffff');
    else if (isCulprit) text(ctx, 'THE CULPRIT', x + w / 2, y + h - 38, 19, COLORS.deepPink, 'center');
    else text(ctx, 'CLEARED', x + w / 2, y + h - 38, 17, '#a58bb0', 'center', 700);
  });
  if (!closed) {
    const hint = game.earlyAccusation
      ? 'Call it now for the early bonus, or keep searching for certainty'
      : game.wrongAccusations
        ? 'WRONG SUSPECT — match the evidence cards to the trait chips, then accuse again'
        : 'Match the evidence cards to each suspect\'s traits — who fits all seven?';
    text(ctx, hint, game.earlyAccusation ? 560 : 640, 572, 19, game.wrongAccusations ? '#d63a5f' : '#8a6d8f', 'center', 700);
    if (game.earlyAccusation) button(ctx, game, 'back-to-hunt', 950, 550, 220, 'KEEP SEARCHING', '#ffe3ee');
  } else {
    const culprit = caseFile.suspects[culpritIndex(game.sceneIndex)];
    for (let i = 0; i < 3; i++) drawStar(ctx, 592 + i * 48, 562, 18, i < game.stars ? COLORS.gold : '#e5d8ec');
    text(ctx, `${culprit.name} did it · verdict bonus +${game.verdictBonus} · score ${game.score}`,
      640, 592, 19, COLORS.ink, 'center', 700);
    button(ctx, game, 'next', 430, 606, 190, 'NEXT SCENE', COLORS.pink, '#ffffff');
    button(ctx, game, 'map', 660, 606, 190, 'CASES 6');
  }
}

export function render(ctx, game) {
  game.buttons = [];
  drawHud(ctx, game);
  const echoSwap = echoActive(game) && Math.floor(game.elapsed * 2.5) % 2 === 1;
  drawPanel(ctx, game, echoSwap ? 'right' : 'left', PANEL.leftX);
  drawPanel(ctx, game, echoSwap ? 'left' : 'right', PANEL.rightX);
  if (echoActive(game)) {
    const glow = 0.55 + Math.sin(game.elapsed * 10) * 0.3;
    ctx.strokeStyle = `rgba(232,78,134,${glow})`; ctx.lineWidth = 6;
    ctx.strokeRect(PANEL.leftX - 3, PANEL.y - 3, PANEL.w + 6, PANEL.h + 6);
    ctx.strokeRect(PANEL.rightX - 3, PANEL.y - 3, PANEL.w + 6, PANEL.h + 6);
    rrect(ctx, 458, 128, 364, 40, 20, COLORS.deepPink);
    text(ctx, 'SCENE REPLAY — HOLD TO BLINK', 640, 154, 18, '#ffffff', 'center');
  }
  drawChains(ctx, game);
  drawCrystal(ctx, game);
  drawBottom(ctx, game);
  drawMagnifier(ctx, game);
  if (game.showMap) drawAtlas(ctx, game);
  drawAccuse(ctx, game);
  drawEndCard(ctx, game);
}
