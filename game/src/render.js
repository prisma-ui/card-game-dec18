// All drawing for Lantern Duels: the night-market table, the three shrine lanes,
// hand-painted style cards, and the title / victory / defeat screens.

import { SUITS, LANE_ORDER } from './cards.js';
import { effectivePower, laneTotal, START_LIFE } from './rules.js';

export const W = 1280;
export const H = 720;
export const LANE_X = { ember: 395, tide: 640, leaf: 885 };
export const LANE_W = 228;
export const FOE_CARD_Y = 158;
export const YOU_CARD_Y = 372;
export const HAND_Y = 548;
export const CARD_W = 112;
export const CARD_H = 158;
export const END_BUTTON = { x: 1052, y: 470, w: 196, h: 62 };

export function handCardRect(index, count) {
  const spacing = Math.min(122, 760 / Math.max(1, count));
  const total = spacing * (count - 1);
  return { x: 640 - total / 2 - CARD_W / 2 + index * spacing, y: HAND_Y, w: CARD_W, h: CARD_H };
}

export function laneRect(lane) {
  return { x: LANE_X[lane] - LANE_W / 2, y: 140, w: LANE_W, h: 392 };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawSuitIcon(ctx, suit, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  if (suit === 'ember') {
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.8, -size * 0.2, size * 0.7, size * 0.6, 0, size);
    ctx.bezierCurveTo(-size * 0.7, size * 0.6, -size * 0.8, -size * 0.2, 0, -size);
  } else if (suit === 'tide') {
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.75, size * 0.1, size * 0.8, size * 0.45, size * 0.45, size * 0.8);
    ctx.bezierCurveTo(size * 0.15, size * 1.05, -size * 0.15, size * 1.05, -size * 0.45, size * 0.8);
    ctx.bezierCurveTo(-size * 0.8, size * 0.45, -size * 0.75, size * 0.1, 0, -size);
  } else {
    ctx.moveTo(-size * 0.7, size * 0.8);
    ctx.bezierCurveTo(-size * 0.7, -size * 0.5, size * 0.2, -size, size * 0.85, -size * 0.85);
    ctx.bezierCurveTo(size * 0.8, size * 0.3, size * 0.1, size * 0.85, -size * 0.7, size * 0.8);
  }
  ctx.fill();
  if (suit === 'leaf') {
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = Math.max(1.5, size * 0.12);
    ctx.beginPath();
    ctx.moveTo(-size * 0.55, size * 0.65);
    ctx.quadraticCurveTo(0, 0, size * 0.65, -size * 0.65);
    ctx.stroke();
  }
  ctx.restore();
}

/** A cute lantern-spirit critter, varied by suit and a per-card seed. */
function drawCritter(ctx, card, cx, cy, scale) {
  const suit = SUITS[card.suit];
  const v = card.id % 3;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath(); ctx.ellipse(0, 34, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  // ears / horns / fins
  ctx.fillStyle = suit.deep;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    if (card.suit === 'tide') {
      ctx.ellipse(s * 30, 2, 13, 7, s * 0.6, 0, Math.PI * 2);
    } else {
      ctx.moveTo(s * 14, -22);
      ctx.lineTo(s * (26 + v * 3), -44 - v * 3);
      ctx.lineTo(s * 30, -14);
      ctx.closePath();
    }
    ctx.fill();
  }
  // body
  const grad = ctx.createRadialGradient(-8, -14, 6, 0, 4, 44);
  grad.addColorStop(0, '#fff6e0');
  grad.addColorStop(0.55, suit.soft);
  grad.addColorStop(1, suit.color);
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.ellipse(0, 4, 31, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = suit.deep;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // belly lantern glow
  ctx.fillStyle = 'rgba(255,214,120,0.9)';
  ctx.beginPath(); ctx.ellipse(0, 18, 13, 15, 0, 0, Math.PI * 2); ctx.fill();
  drawSuitIcon(ctx, card.suit, 0, 17, 8, suit.deep);
  // eyes and smile
  ctx.fillStyle = '#2b2030';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(s * 12, -8, 4.2, 5.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(s * 12 + 1.4, -10, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b2030';
  }
  ctx.strokeStyle = '#2b2030';
  ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(0, -1, 7, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = 'rgba(255,120,130,0.55)';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 21, 1, 6, 3.6, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  const scale = w / CARD_W;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (opts.tilt) ctx.rotate(opts.tilt);
  if (opts.flip !== undefined) ctx.scale(Math.max(0.05, Math.abs(Math.cos(opts.flip * Math.PI))), 1);
  ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = opts.raised ? 22 : 10;
  ctx.shadowOffsetY = opts.raised ? 12 : 5;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#fffaf0');
  grad.addColorStop(1, suit.soft);
  ctx.fillStyle = grad;
  rr(ctx, 0, 0, w, h, 12 * scale);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.selected ? '#ffd84d' : suit.deep;
  ctx.lineWidth = opts.selected ? 4.5 : 2.5;
  rr(ctx, 1.5, 1.5, w - 3, h - 3, 11 * scale);
  ctx.stroke();
  // header band
  ctx.fillStyle = suit.color;
  rr(ctx, 5 * scale, 5 * scale, w - 10 * scale, 26 * scale, 8 * scale);
  ctx.fill();
  text(ctx, card.name, w / 2 + 10 * scale, 18 * scale, Math.max(9, 12 * scale), '#ffffff');
  // cost gem
  ctx.fillStyle = '#3a2b6b';
  ctx.beginPath(); ctx.arc(17 * scale, 18 * scale, 12.5 * scale, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd84d';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, String(card.cost), 17 * scale, 18.5 * scale, 15 * scale, '#ffe98a');
  drawCritter(ctx, card, w / 2, h * 0.47, scale * 0.92);
  // power badge
  ctx.fillStyle = suit.deep;
  ctx.beginPath(); ctx.arc(w - 19 * scale, h - 21 * scale, 16 * scale, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
  const shownPower = opts.shownPower !== undefined ? opts.shownPower : card.power;
  text(ctx, String(shownPower), w - 19 * scale, h - 20 * scale, 19 * scale, '#ffffff');
  drawSuitIcon(ctx, card.suit, 20 * scale, h - 21 * scale, 10 * scale, suit.deep);
  text(ctx, card.text, w / 2 - 4 * scale, h - 46 * scale, Math.max(8.5, 10.5 * scale), '#5a4632', 'center', 'normal');
  if (opts.dim) {
    ctx.fillStyle = 'rgba(20,16,40,0.45)';
    rr(ctx, 0, 0, w, h, 12 * scale);
    ctx.fill();
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, tilt = 0) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(tilt);
  ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#4b2e83');
  grad.addColorStop(1, '#1d1440');
  ctx.fillStyle = grad;
  rr(ctx, 0, 0, w, h, 10);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 2;
  rr(ctx, 4, 4, w - 8, h - 8, 8);
  ctx.stroke();
  // lantern motif
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.ellipse(w / 2, h / 2, w * 0.2, h * 0.24, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a12';
  ctx.lineWidth = 1.6;
  for (const f of [-0.12, 0, 0.12]) {
    ctx.beginPath(); ctx.ellipse(w / 2 + f * w, h / 2, w * 0.07, h * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#c9a44a';
  ctx.fillRect(w / 2 - w * 0.13, h / 2 - h * 0.31, w * 0.26, 5);
  ctx.fillRect(w / 2 - w * 0.13, h / 2 + h * 0.27, w * 0.26, 5);
  ctx.restore();
}

function drawBackground(ctx, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#141b3d');
  grad.addColorStop(0.55, '#1b2450');
  grad.addColorStop(1, '#0d1230');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // stars
  ctx.fillStyle = 'rgba(255,246,214,0.8)';
  for (let i = 0; i < 90; i++) {
    const sx = (i * 173) % W;
    const sy = (i * 97) % 300;
    const tw = 0.5 + 0.5 * Math.sin(time * 1.7 + i * 1.3);
    ctx.globalAlpha = 0.25 + tw * 0.6;
    ctx.beginPath(); ctx.arc(sx, sy, i % 5 === 0 ? 2 : 1.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // moon
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath(); ctx.arc(1186, 62, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#141b3d';
  ctx.beginPath(); ctx.arc(1200, 52, 26, 0, Math.PI * 2); ctx.fill();
  // hanging lanterns
  for (let i = 0; i < 7; i++) {
    const lx = 90 + i * 185;
    const sway = Math.sin(time * 0.9 + i * 1.7) * 5;
    const colors = ['#ff7a3c', '#35b6e8', '#58c96b'];
    ctx.strokeStyle = 'rgba(220,190,130,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx + sway, 34); ctx.stroke();
    ctx.fillStyle = colors[i % 3];
    ctx.globalAlpha = 0.92;
    ctx.beginPath(); ctx.ellipse(lx + sway, 48, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.22;
    ctx.beginPath(); ctx.ellipse(lx + sway, 48, 22, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // table
  const table = ctx.createRadialGradient(640, 380, 120, 640, 380, 620);
  table.addColorStop(0, '#16697a');
  table.addColorStop(0.75, '#0e4a5c');
  table.addColorStop(1, '#09303e');
  ctx.fillStyle = table;
  ctx.beginPath(); ctx.ellipse(640, 392, 520, 300, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(640, 392, 520, 300, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,150,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(640, 392, 498, 282, 0, 0, Math.PI * 2); ctx.stroke();
}

function drawLifePanel(ctx, x, y, label, life, embers, maxEmbers, color, flip) {
  ctx.fillStyle = 'rgba(10,14,38,0.82)';
  rr(ctx, x, y, 232, 86, 14);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  rr(ctx, x, y, 232, 86, 14);
  ctx.stroke();
  text(ctx, label, x + 16, y + 22, 19, '#ffe9b8', 'left');
  text(ctx, `${Math.max(0, life)}`, x + 216, y + 24, 30, '#ffffff', 'right');
  drawSuitIcon(ctx, 'ember', x + 176, y + 24, 10, '#ffb347');
  // life bar
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  rr(ctx, x + 16, y + 40, 200, 13, 6);
  ctx.fill();
  const frac = Math.max(0, Math.min(1, life / START_LIFE));
  ctx.fillStyle = frac > 0.35 ? '#7ee787' : '#ff6b6b';
  if (frac > 0) { rr(ctx, x + 16, y + 40, 200 * frac, 13, 6); ctx.fill(); }
  // embers
  for (let i = 0; i < maxEmbers; i++) {
    const ex = x + 26 + i * 24;
    ctx.fillStyle = i < embers ? '#ffb347' : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(ex, y + 60);
    ctx.lineTo(ex + 8, y + 70);
    ctx.lineTo(ex, y + 80);
    ctx.lineTo(ex - 8, y + 70);
    ctx.closePath();
    ctx.fill();
  }
  text(ctx, flip ? 'embers' : 'your embers', x + 216, y + 70, 12, '#b9c4e8', 'right', 'normal');
}

function drawLane(ctx, state, lane, ui, time) {
  const suit = SUITS[lane];
  const r = laneRect(lane);
  const highlight = ui.selected !== null && ui.phase === 'player';
  ctx.fillStyle = highlight ? 'rgba(255,216,77,0.13)' : 'rgba(255,255,255,0.05)';
  rr(ctx, r.x, r.y, r.w, r.h, 18);
  ctx.fill();
  ctx.strokeStyle = highlight ? '#ffd84d' : suit.color;
  ctx.lineWidth = highlight ? 3 : 2;
  ctx.setLineDash(highlight ? [8, 6] : []);
  rr(ctx, r.x, r.y, r.w, r.h, 18);
  ctx.stroke();
  ctx.setLineDash([]);
  // shrine in the middle
  const cx = LANE_X[lane];
  const pulse = 1 + Math.sin(time * 2.4 + cx) * 0.06;
  ctx.fillStyle = suit.color;
  ctx.globalAlpha = 0.3;
  ctx.beginPath(); ctx.arc(cx, 338, 34 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(10,14,38,0.85)';
  ctx.beginPath(); ctx.arc(cx, 338, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = suit.color;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  drawSuitIcon(ctx, lane, cx, 338, 15, suit.color);
  text(ctx, `${suit.name.toUpperCase()} SHRINE`, cx, 518, 13, suit.soft);
  // totals flanking the shrine: Keeper on the left, you on the right
  const foeTotal = laneTotal(state, 'foe', lane);
  const youTotal = laneTotal(state, 'you', lane);
  for (const [total, tx, mine, label] of [[foeTotal, cx - 58, false, 'KEEPER'], [youTotal, cx + 58, true, 'YOU']]) {
    const winning = total > (mine ? foeTotal : youTotal);
    ctx.fillStyle = winning ? '#ffd84d' : 'rgba(10,14,38,0.88)';
    ctx.beginPath(); ctx.arc(tx, 338, 19, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = suit.color;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, String(total), tx, 339, 20, winning ? '#3a2b00' : '#ffffff');
    text(ctx, label, tx, 368, 10.5, winning ? '#ffd84d' : '#b9c4e8');
  }
  // committed cards, small
  for (const side of ['foe', 'you']) {
    const cards = state.lanes[lane][side];
    cards.forEach((card, i) => {
      const cw = 80;
      const ch = 112;
      const x = cx + (i - (cards.length - 1) / 2) * 70 - cw / 2;
      const y = side === 'foe' ? FOE_CARD_Y : YOU_CARD_Y - 2;
      drawCard(ctx, card, x, y, cw, ch, { shownPower: effectivePower(state, side, card, lane) });
    });
  }
}

export function drawScene(ctx, state, ui, time) {
  drawBackground(ctx, time);
  drawLifePanel(ctx, 18, 96, 'THE KEEPER', state.foe.life, state.foe.embers, state.foe.maxEmbers, '#b388ff', true);
  drawLifePanel(ctx, 18, 470, 'YOU', state.you.life, state.you.embers, state.you.maxEmbers, '#ffd84d', false);
  // round banner
  ctx.fillStyle = 'rgba(10,14,38,0.82)';
  rr(ctx, 1030, 96, 232, 86, 14);
  ctx.fill();
  ctx.strokeStyle = '#c9a44a';
  ctx.lineWidth = 2;
  rr(ctx, 1030, 96, 232, 86, 14);
  ctx.stroke();
  text(ctx, `ROUND ${state.round}`, 1146, 122, 24, '#ffe9b8');
  text(ctx, ui.phase === 'player' ? 'Your move' : ui.phase === 'keeper' ? 'Keeper plays…' : 'The lanes clash!', 1146, 152, 16, '#b9c4e8', 'center', 'normal');
  if (ui.intent && ui.phase === 'player') {
    text(ctx, `Keeper eyes the ${SUITS[ui.intent].name} shrine`, 1146, 202, 14.5, SUITS[ui.intent].soft, 'center', 'italic');
  }
  // opponent hand (backs) across the top
  const foeCount = state.foe.hand.length;
  for (let i = 0; i < foeCount; i++) {
    const spacing = Math.min(74, 480 / Math.max(1, foeCount));
    const x = 640 - (spacing * (foeCount - 1)) / 2 - 34 + i * spacing;
    drawCardBack(ctx, x, 58 + Math.abs(i - (foeCount - 1) / 2) * 5, 68, 96, (i - (foeCount - 1) / 2) * 0.07);
  }
  text(ctx, `Keeper's hand · deck ${state.foe.deck.length}`, 640, 44, 14, '#b9c4e8', 'center', 'normal');
  for (const lane of LANE_ORDER) drawLane(ctx, state, lane, ui, time);
  // log, right side
  ctx.fillStyle = 'rgba(10,14,38,0.72)';
  rr(ctx, 1030, 226, 232, 218, 14);
  ctx.fill();
  text(ctx, 'DUEL LOG', 1146, 248, 14, '#c9a44a');
  state.log.slice(-7).forEach((line, i) => {
    text(ctx, line, 1046, 276 + i * 24, 13.5, '#e8ecff', 'left', 'normal');
  });
  // help, left side
  ctx.fillStyle = 'rgba(10,14,38,0.72)';
  rr(ctx, 18, 226, 232, 218, 14);
  ctx.fill();
  text(ctx, 'HOW TO DUEL', 134, 248, 14, '#c9a44a');
  const help = [
    'Click a card, then a shrine.',
    'Keys 1–7 pick, Q/W/E play.',
    'Own shrine: +2 power.',
    'Brighter lane burns the',
    'other side for the gap.',
    'Ember > Leaf > Tide >',
    'Ember in spirit, but the',
    'lanes decide. Enter ends',
    'your turn. M mutes.',
  ];
  help.forEach((line, i) => text(ctx, line, 34, 276 + i * 21, 13.5, '#e8ecff', 'left', 'normal'));
  // end turn button
  const b = END_BUTTON;
  const active = ui.phase === 'player';
  ctx.fillStyle = active ? '#e8871e' : 'rgba(90,90,110,0.7)';
  rr(ctx, b.x, b.y, b.w, b.h, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffe9b8';
  ctx.lineWidth = 2.5;
  rr(ctx, b.x, b.y, b.w, b.h, 16);
  ctx.stroke();
  text(ctx, active ? 'END TURN ▸' : 'WAIT…', b.x + b.w / 2, b.y + b.h / 2 + 1, 24, '#ffffff');
  text(ctx, `your deck ${state.you.deck.length} · discard ${state.you.discard.length}`, 1146, 556, 13, '#b9c4e8', 'center', 'normal');
  // player hand
  state.you.hand.forEach((card, i) => {
    const r = handCardRect(i, state.you.hand.length);
    const selected = ui.selected === i;
    const lift = selected ? -34 : ui.hover === i ? -14 : 0;
    drawCard(ctx, card, r.x, r.y + lift, r.w, r.h, {
      selected,
      raised: selected || ui.hover === i,
      dim: card.cost > state.you.embers && ui.phase === 'player',
      tilt: (i - (state.you.hand.length - 1) / 2) * 0.02,
    });
    text(ctx, String(i + 1), r.x + r.w / 2, r.y + lift - 12, 13, 'rgba(255,233,184,0.85)');
  });
  if (ui.message) {
    ctx.fillStyle = 'rgba(10,14,38,0.88)';
    const w = Math.max(340, ui.message.length * 11);
    rr(ctx, 640 - w / 2, 492, w, 44, 22);
    ctx.fill();
    ctx.strokeStyle = '#ffd84d';
    ctx.lineWidth = 2;
    rr(ctx, 640 - w / 2, 492, w, 44, 22);
    ctx.stroke();
    text(ctx, ui.message, 640, 515, 20, '#ffe9b8');
  }
  // floating damage / heal numbers
  for (const f of ui.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.4);
    text(ctx, f.str, f.x, f.y - f.t * 46, 30, f.color);
  }
  ctx.globalAlpha = 1;
  for (const p of ui.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x + p.vx * p.t, p.y + p.vy * p.t + 60 * p.t * p.t, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawTitle(ctx, state, time) {
  drawScene(ctx, state, { selected: null, hover: null, phase: 'player', intent: null, message: null, floaters: [], particles: [] }, time);
  ctx.fillStyle = 'rgba(8,10,30,0.62)';
  ctx.fillRect(0, 0, W, H);
  // big lantern crest
  const bob = Math.sin(time * 1.6) * 6;
  ctx.fillStyle = 'rgba(255,179,71,0.25)';
  ctx.beginPath(); ctx.arc(640, 196 + bob, 104, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.ellipse(640, 196 + bob, 62, 76, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a12';
  ctx.lineWidth = 3;
  for (const f of [-38, -19, 0, 19, 38]) {
    ctx.beginPath(); ctx.ellipse(640 + f, 196 + bob, 20, 76, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#c9a44a';
  ctx.fillRect(596, 104 + bob, 88, 14);
  ctx.fillRect(596, 274 + bob, 88, 14);
  drawSuitIcon(ctx, 'ember', 640, 196 + bob, 30, '#7a2d08');
  text(ctx, 'LANTERN DUELS', 640, 356, 76, '#ffe9b8');
  text(ctx, 'A tiny card game of ember, tide and leaf', 640, 404, 24, '#b9c4e8', 'center', 'italic');
  const lines = [
    'Commit spirits to the three shrine lanes. A spirit on its own shrine glows +2.',
    'The Keeper answers — watch where its gaze rests — then every lane clashes:',
    'the brighter lane burns the other side for the difference. First lantern to 0 falls.',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 446 + i * 29, 19, '#e8ecff', 'center', 'normal'));
  // the three big spirits in hand below are the title's sample cards
  text(ctx, 'CLICK OR PRESS ENTER TO DUEL', 640, 532, 21, '#ffd84d');
}

export function drawEnd(ctx, state, time) {
  drawScene(ctx, state, { selected: null, hover: null, phase: 'clash', intent: null, message: null, floaters: [], particles: [] }, time);
  ctx.fillStyle = state.winner === 'you' ? 'rgba(20,30,10,0.55)' : 'rgba(30,8,16,0.62)';
  ctx.fillRect(0, 0, W, H);
  if (state.winner === 'you') {
    for (let i = 0; i < 26; i++) {
      const lx = 60 + (i * 197) % 1160;
      const rise = ((time * 34 + i * 83) % 640);
      const colors = ['#ff7a3c', '#35b6e8', '#58c96b', '#ffd84d'];
      ctx.fillStyle = colors[i % 4];
      ctx.globalAlpha = 0.92;
      ctx.beginPath(); ctx.ellipse(lx, 700 - rise, 12, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(90,50,10,0.8)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.beginPath(); ctx.ellipse(lx, 700 - rise, 5, 15, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    text(ctx, '★ VICTORY ★', 640, 250, 84, '#ffd84d');
    text(ctx, 'Your lantern outshines the Keeper. The night market cheers!', 640, 322, 25, '#ffffff', 'center', 'italic');
  } else {
    text(ctx, 'YOUR LANTERN FALLS', 640, 250, 72, '#ff8fa3');
    text(ctx, 'The Keeper bows, and relights your wick for another try.', 640, 322, 25, '#ffffff', 'center', 'italic');
  }
  text(ctx, `Final lanterns — You ${Math.max(0, state.you.life)} · Keeper ${Math.max(0, state.foe.life)} · ${state.round} rounds`, 640, 378, 24, '#ffe9b8');
  text(ctx, 'CLICK OR PRESS R TO DUEL AGAIN', 640, 448, 22, '#ffd84d');
}
