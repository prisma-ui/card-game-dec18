// Lantern Duels entry point: canvas setup, mouse and keyboard input, and the
// turn sequence — your move, the Keeper's answer, then the lanes clash.

import { SUITS, LANE_ORDER } from './cards.js';
import { createGame, playCard, planKeeperTurn, resolveClash, startNextRound, keeperIntent, canPlay } from './rules.js';
import { drawScene, drawTitle, drawEnd, handCardRect, laneRect, END_BUTTON, W, H } from './render.js';
import { playSound, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

let state;
let screen = 'title';
let ui = freshUi();
let phaseTimer = 0;
let seed = 20261218;

function freshUi() {
  return { selected: null, hover: null, phase: 'player', intent: null, message: null, floaters: [], particles: [] };
}

function newGame() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  state = createGame(seed);
  ui = freshUi();
  ui.intent = keeperIntent(state);
  screen = 'table';
  announce('A new duel. Pick a card, then a shrine lane.');
}

function announce(msg) {
  status.textContent = msg;
}

function log(line) {
  state.log.push(line.length > 31 ? line.slice(0, 31) : line);
}

function burst(x, y, color, count = 16) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    ui.particles.push({
      x, y, vx: Math.cos(a) * (40 + (i % 5) * 22), vy: Math.sin(a) * 60 - 50,
      r: 2.5 + (i % 3), color, t: 0, life: 0.9,
    });
  }
}

function floater(str, x, y, color) {
  ui.floaters.push({ str, x, y, color, t: 0 });
}

function noteEvents(event, side) {
  const laneName = SUITS[event.lane].name;
  log(`${side === 'you' ? 'You' : 'Keeper'}: ${event.card.name} → ${laneName}.`);
  const cx = { ember: 395, tide: 640, leaf: 885 }[event.lane];
  burst(cx, side === 'you' ? 430 : 215, SUITS[event.card.suit].color, 14);
  for (const note of event.notes) {
    if (note === 'spark') { floater('-1', side === 'you' ? 134 : 134, side === 'you' ? 130 : 505, '#ff8fa3'); playSound('hurt'); }
    if (note === 'bloom') { floater('+2', 134, side === 'you' ? 505 : 130, '#7ee787'); playSound('heal'); }
    if (note === 'echo') floater('draw', cx, side === 'you' ? 520 : 140, '#b9c4e8');
  }
}

function tryPlay(handIndex, lane) {
  if (ui.phase !== 'player' || state.winner) return;
  const card = state.you.hand[handIndex];
  if (!card) return;
  if (!canPlay(state, 'you', handIndex, lane)) {
    ui.message = card.cost > state.you.embers ? `Not enough embers for ${card.name}.` : 'That shrine is full.';
    playSound('hurt');
    return;
  }
  const event = playCard(state, 'you', handIndex, lane);
  ui.selected = null;
  ui.message = null;
  playSound('play');
  noteEvents(event, 'you');
  announce(`Played ${card.name} to the ${SUITS[lane].name} shrine.`);
  if (state.winner) finishGame();
}

function endTurn() {
  if (ui.phase !== 'player' || state.winner) return;
  ui.selected = null;
  ui.phase = 'keeper';
  ui.message = 'The Keeper answers…';
  phaseTimer = 0.55;
  playSound('turn');
}

function keeperStep() {
  const moves = planKeeperTurn(state, 1);
  if (moves.length === 0) {
    beginClash();
    return;
  }
  playSound('foe');
  noteEvents(moves[0], 'foe');
  phaseTimer = 0.7;
  if (state.winner) finishGame();
}

function beginClash() {
  ui.phase = 'clash';
  ui.message = 'The lanterns flare — lanes clash!';
  const events = resolveClash(state);
  playSound('clash');
  const parts = [];
  for (const e of events) {
    const cx = { ember: 395, tide: 640, leaf: 885 }[e.lane];
    burst(cx, 338, SUITS[e.lane].color, 22);
    if (e.loser && e.damage > 0) {
      floater(`-${e.damage}`, cx, e.loser === 'you' ? 470 : 205, e.loser === 'you' ? '#ff8fa3' : '#ffd84d');
      parts.push(`${SUITS[e.lane].name} burns ${e.loser === 'you' ? 'you' : 'Keeper'} -${e.damage}`);
    } else {
      parts.push(`${SUITS[e.lane].name} holds even`);
    }
  }
  log(parts.join(' · ').slice(0, 31));
  announce(parts.join('. '));
  phaseTimer = 1.7;
}

function afterClash() {
  if (state.winner) {
    finishGame();
    return;
  }
  startNextRound(state);
  ui.phase = 'player';
  ui.intent = keeperIntent(state);
  ui.message = `Round ${state.round} — embers rise to ${state.you.maxEmbers}.`;
  log(`Round ${state.round} — embers rise.`);
  playSound('turn');
}

function finishGame() {
  screen = state.winner === 'you' ? 'win' : 'loss';
  playSound(state.winner === 'you' ? 'win' : 'lose');
  announce(state.winner === 'you' ? 'Victory! Your lantern outshines the Keeper.' : 'Your lantern falls. Press R to duel again.');
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2;
  const oy = (rect.height - H * scale) / 2;
  return { x: (event.clientX - rect.left - ox) / scale, y: (event.clientY - rect.top - oy) / scale };
}

function inside(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

canvas.addEventListener('pointermove', (event) => {
  if (screen !== 'table' || ui.phase !== 'player') return;
  const p = toLogical(event);
  ui.hover = null;
  state.you.hand.forEach((card, i) => {
    if (inside(p, handCardRect(i, state.you.hand.length))) ui.hover = i;
  });
});

canvas.addEventListener('pointerdown', (event) => {
  if (shotName) return;
  if (screen === 'title' || screen === 'win' || screen === 'loss') {
    newGame();
    playSound('turn');
    return;
  }
  const p = toLogical(event);
  if (ui.phase !== 'player') return;
  if (inside(p, END_BUTTON)) {
    endTurn();
    return;
  }
  for (const lane of LANE_ORDER) {
    if (ui.selected !== null && inside(p, laneRect(lane))) {
      tryPlay(ui.selected, lane);
      return;
    }
  }
  let picked = null;
  state.you.hand.forEach((card, i) => {
    if (inside(p, handCardRect(i, state.you.hand.length))) picked = i;
  });
  if (picked !== null) {
    ui.selected = ui.selected === picked ? null : picked;
    if (ui.selected !== null) {
      const card = state.you.hand[picked];
      ui.message = `${card.name} (${card.cost}◆, ${card.power} power) — choose a shrine!`;
      playSound('pick');
    } else {
      ui.message = null;
    }
  }
});

window.addEventListener('keydown', (event) => {
  if (shotName) return;
  const key = event.key.toLowerCase();
  if (key === 'm') {
    ui.message = toggleMute() ? 'Sound off.' : 'Sound on.';
    return;
  }
  if (screen !== 'table') {
    if (key === 'enter' || key === 'r' || key === ' ') newGame();
    return;
  }
  if (key === 'r') { newGame(); return; }
  if (ui.phase !== 'player') return;
  if (key >= '1' && key <= '7') {
    const i = Number(key) - 1;
    if (state.you.hand[i]) {
      ui.selected = i;
      ui.message = `${state.you.hand[i].name} — Q Ember, W Tide, E Leaf.`;
      playSound('pick');
    }
  } else if (key === 'q' || key === 'w' || key === 'e') {
    if (ui.selected !== null) tryPlay(ui.selected, { q: 'ember', w: 'tide', e: 'leaf' }[key]);
  } else if (key === 'enter' || key === ' ') {
    endTurn();
  }
});

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

if (shotName) {
  const staged = stageShot(shotName);
  state = staged.state;
  screen = staged.screen;
  ui = freshUi();
  ui.selected = staged.selected;
  ui.intent = staged.intent;
  ui.message = staged.message;
  if (screen === 'win' || screen === 'loss') ui.phase = 'clash';
} else {
  state = createGame(seed);
  ui.intent = keeperIntent(state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = shotName ? 2.0 : now / 1000;
  if (!shotName && screen === 'table') {
    for (const f of ui.floaters) f.t += dt;
    for (const p of ui.particles) p.t += dt;
    ui.floaters = ui.floaters.filter((f) => f.t < 1.4);
    ui.particles = ui.particles.filter((p) => p.t < p.life);
    if (ui.phase === 'keeper' || ui.phase === 'clash') {
      phaseTimer -= dt;
      if (phaseTimer <= 0) {
        if (ui.phase === 'keeper') keeperStep();
        else afterClash();
      }
    }
  }
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b1026';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  if (screen === 'title') drawTitle(ctx, state, time);
  else if (screen === 'win' || screen === 'loss') drawEnd(ctx, state, time);
  else drawScene(ctx, state, ui, time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
