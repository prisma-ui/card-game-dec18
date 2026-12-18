// Screenshot scenes behind ?shot=title|table|win|loss. Each stages a real duel
// state through the same rules the game uses, so the frame is the game's own render.

import { CARD_TYPES } from './cards.js';
import { createGame } from './rules.js';

function pick(name) {
  const type = CARD_TYPES.find((c) => c.name === name);
  return { ...type, id: 900 + CARD_TYPES.indexOf(type) };
}

function stageTable() {
  const state = createGame(7);
  state.round = 4;
  state.you.life = 14;
  state.foe.life = 11;
  state.you.embers = 6;
  state.you.maxEmbers = 6;
  state.foe.embers = 5;
  state.foe.maxEmbers = 6;
  state.you.hand = [pick('Kiln Dragon'), pick('Mist Heron'), pick('Fern Owl'), pick('Spark Imp'), pick('Moon Jelly')];
  state.foe.hand = [pick('Ember Stag'), pick('Shell Knight'), pick('Thorn Lynx'), pick('Dew Sprite')];
  state.lanes.ember.you = [pick('Cinder Fox'), pick('Coal Badger')];
  state.lanes.ember.foe = [pick('Ash Phoenix')];
  state.lanes.tide.you = [pick('River Otter')];
  state.lanes.tide.foe = [pick('Puddle Pup'), pick('Shell Knight')];
  state.lanes.leaf.you = [pick('Sprout Mouse')];
  state.lanes.leaf.foe = [pick('Bark Bear')];
  state.log = [
    'Round 4 — embers rise.',
    'You: River Otter → Tide.',
    'Keeper: Bark Bear → Leaf.',
    'Ember lane burns Keeper -3.',
    'Keeper eyes the Tide shrine…',
  ];
  return { state, screen: 'table', selected: 0, intent: 'tide', message: 'Kiln Dragon selected — choose a shrine!' };
}

export function stageShot(name) {
  if (name === 'title') {
    const state = createGame(3);
    state.you.embers = 8;
    state.you.maxEmbers = 8;
    state.you.hand = [pick('Kiln Dragon'), pick('Tide Leviathan'), pick('Old Groveheart')];
    return { state, screen: 'title', selected: null, intent: null, message: null };
  }
  if (name === 'win' || name === 'loss') {
    const staged = stageTable();
    staged.screen = name;
    staged.selected = null;
    staged.message = null;
    staged.state.round = 6;
    if (name === 'win') {
      staged.state.you.life = 9;
      staged.state.foe.life = 0;
      staged.state.winner = 'you';
    } else {
      staged.state.you.life = 0;
      staged.state.foe.life = 7;
      staged.state.winner = 'foe';
    }
    return staged;
  }
  return stageTable();
}
