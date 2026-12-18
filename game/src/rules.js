// Duel rules for Lantern Duels. Both sides hold a hand of spirits and a pool of
// embers. Each round you commit cards to the three shrine lanes, the Keeper answers,
// then every lane clashes: the brighter lane burns the other side for the difference.

import { buildDeck, makeRng, suitBeats } from './cards.js';

export const START_LIFE = 24;
export const LANE_CAPACITY = 3;
export const HAND_LIMIT = 7;

function makeSide(rng) {
  return { life: START_LIFE, embers: 3, maxEmbers: 3, deck: buildDeck(rng), hand: [], discard: [] };
}

export function createGame(seed) {
  const rng = makeRng(seed);
  const state = {
    rng,
    round: 1,
    you: makeSide(rng),
    foe: makeSide(rng),
    lanes: { ember: { you: [], foe: [] }, tide: { you: [], foe: [] }, leaf: { you: [], foe: [] } },
    log: ['The lanterns are lit. Good luck, duellist.'],
    winner: null,
  };
  drawCards(state, 'you', 5);
  drawCards(state, 'foe', 5);
  return state;
}

export function otherSide(side) {
  return side === 'you' ? 'foe' : 'you';
}

export function drawCards(state, side, count) {
  const s = state[side];
  for (let i = 0; i < count; i++) {
    if (s.deck.length === 0) {
      s.deck = s.discard;
      s.discard = [];
      for (let k = s.deck.length - 1; k > 0; k--) {
        const j = Math.floor(state.rng() * (k + 1));
        const tmp = s.deck[k];
        s.deck[k] = s.deck[j];
        s.deck[j] = tmp;
      }
    }
    if (s.deck.length === 0 || s.hand.length >= HAND_LIMIT) return;
    s.hand.push(s.deck.pop());
  }
}

/** Power a card actually brings to a lane: shrine match +2, surge +3 while trailing. */
export function effectivePower(state, side, card, lane) {
  let power = card.power;
  if (card.suit === lane) power += 2;
  if (card.ability === 'surge' && state[side].life < state[otherSide(side)].life) power += 3;
  return power;
}

export function laneTotal(state, side, lane) {
  return state.lanes[lane][side].reduce((sum, card) => sum + effectivePower(state, side, card, lane), 0);
}

export function canPlay(state, side, handIndex, lane) {
  const card = state[side].hand[handIndex];
  if (!card || state.winner) return false;
  if (card.cost > state[side].embers) return false;
  return state.lanes[lane][side].length < LANE_CAPACITY;
}

/** Play a hand card to a lane. Returns an event describing what happened, or null. */
export function playCard(state, side, handIndex, lane) {
  if (!canPlay(state, side, handIndex, lane)) return null;
  const s = state[side];
  const card = s.hand.splice(handIndex, 1)[0];
  s.embers -= card.cost;
  state.lanes[lane][side].push(card);
  const event = { kind: 'play', side, card, lane, notes: [] };
  if (card.ability === 'spark') {
    state[otherSide(side)].life -= 1;
    event.notes.push('spark');
  } else if (card.ability === 'bloom') {
    s.life = Math.min(START_LIFE, s.life + 2);
    event.notes.push('bloom');
  } else if (card.ability === 'echo') {
    drawCards(state, side, 1);
    event.notes.push('echo');
  }
  checkWinner(state);
  return event;
}

export function checkWinner(state) {
  if (state.winner) return state.winner;
  if (state.foe.life <= 0 && state.you.life > 0) state.winner = 'you';
  else if (state.you.life <= 0 && state.foe.life > 0) state.winner = 'foe';
  else if (state.you.life <= 0 && state.foe.life <= 0) state.winner = state.you.life >= state.foe.life ? 'you' : 'foe';
  return state.winner;
}

/**
 * The Keeper's turn, planned all at once so the table can animate it card by card.
 * It reads the lanes you committed to, favours its own shrines, defends lanes it is
 * losing narrowly, and sometimes holds a big spirit back for a later round.
 */
export function planKeeperTurn(state, maxMoves = 8) {
  const moves = [];
  let guard = 0;
  while (!state.winner && guard++ < maxMoves) {
    let best = null;
    for (let i = 0; i < state.foe.hand.length; i++) {
      const card = state.foe.hand[i];
      if (card.cost > state.foe.embers) continue;
      for (const lane of ['ember', 'tide', 'leaf']) {
        if (state.lanes[lane].foe.length >= LANE_CAPACITY) continue;
        const mine = laneTotal(state, 'foe', lane);
        const yours = laneTotal(state, 'you', lane);
        const gain = effectivePower(state, 'foe', card, lane);
        let score = gain * 1.6 - card.cost * 0.9;
        if (mine <= yours && mine + gain > yours) score += 4 + (mine + gain - yours) * 0.7;
        if (mine > yours) score -= (mine - yours) * 0.45;
        if (card.suit === lane) score += 1.2;
        if (card.ability === 'spark' || card.ability === 'bloom') score += 1.4;
        if (card.ability === 'echo') score += 1.1;
        if (card.ability === 'guard' && mine < yours) score += 1.6;
        if (card.cost >= 5 && state.round <= 2 && yours === 0) score -= 3.5;
        score += state.rng() * 0.8;
        if (!best || score > best.score) best = { handIndex: i, lane, score };
      }
    }
    if (!best || best.score < 0.4) break;
    const event = playCard(state, 'foe', best.handIndex, best.lane);
    if (!event) break;
    moves.push(event);
  }
  return moves;
}

/** Where the Keeper's gaze rests: the suit of its strongest affordable spirit. */
export function keeperIntent(state) {
  let best = null;
  for (const card of state.foe.hand) {
    if (card.cost <= state.foe.embers && (!best || card.power > best.power)) best = card;
  }
  return best ? best.suit : null;
}

/** Resolve all three lanes. Returns one event per lane for animation and the log. */
export function resolveClash(state) {
  const events = [];
  for (const lane of ['ember', 'tide', 'leaf']) {
    const youTotal = laneTotal(state, 'you', lane);
    const foeTotal = laneTotal(state, 'foe', lane);
    let damage = Math.min(6, Math.abs(youTotal - foeTotal));
    const loser = youTotal === foeTotal ? null : youTotal > foeTotal ? 'foe' : 'you';
    if (loser) {
      const guards = state.lanes[lane][loser].filter((c) => c.ability === 'guard').length;
      damage = Math.max(0, damage - guards * 2);
      state[loser].life -= damage;
    }
    events.push({ lane, youTotal, foeTotal, loser, damage });
  }
  for (const lane of ['ember', 'tide', 'leaf']) {
    state.you.discard.push(...state.lanes[lane].you);
    state.foe.discard.push(...state.lanes[lane].foe);
    state.lanes[lane] = { you: [], foe: [] };
  }
  checkWinner(state);
  return events;
}

/** Advance to the next round: embers grow by one (to 8), refill, and both sides draw. */
export function startNextRound(state) {
  state.round += 1;
  for (const side of ['you', 'foe']) {
    const s = state[side];
    s.maxEmbers = Math.min(8, 2 + state.round);
    s.embers = s.maxEmbers;
    drawCards(state, side, 2);
  }
}

export { suitBeats };
