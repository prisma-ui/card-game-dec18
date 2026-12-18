// Card definitions for Lantern Duels: three suits, eighteen little lantern spirits.
// Ember burns Leaf, Leaf drinks Tide, Tide douses Ember — and a spirit played to its
// own shrine lane glows two power brighter.

export const SUITS = {
  ember: { name: 'Ember', color: '#ff7a3c', deep: '#b83a12', soft: '#ffd9b8', icon: 'flame' },
  tide: { name: 'Tide', color: '#35b6e8', deep: '#146a9e', soft: '#c4ecff', icon: 'drop' },
  leaf: { name: 'Leaf', color: '#58c96b', deep: '#24763a', soft: '#d2f4d2', icon: 'leaf' },
};

export const LANE_ORDER = ['ember', 'tide', 'leaf'];

// ability: spark = 1 damage to the foe when played, bloom = heal 2, echo = draw a card,
// guard = this lane's losing damage is cut by 2, surge = +3 power while you trail on life.
export const CARD_TYPES = [
  { name: 'Cinder Fox', suit: 'ember', cost: 1, power: 2, ability: 'none', text: 'Quick and warm.' },
  { name: 'Spark Imp', suit: 'ember', cost: 1, power: 1, ability: 'spark', text: 'Spark: deal 1.' },
  { name: 'Coal Badger', suit: 'ember', cost: 2, power: 3, ability: 'guard', text: 'Guard: lane -2 dmg.' },
  { name: 'Ember Stag', suit: 'ember', cost: 3, power: 5, ability: 'none', text: 'Antlers of dawn.' },
  { name: 'Ash Phoenix', suit: 'ember', cost: 4, power: 4, ability: 'surge', text: 'Surge: +3 if behind.' },
  { name: 'Kiln Dragon', suit: 'ember', cost: 5, power: 8, ability: 'spark', text: 'Spark: deal 1.' },
  { name: 'Puddle Pup', suit: 'tide', cost: 1, power: 2, ability: 'none', text: 'Splashes happily.' },
  { name: 'Mist Heron', suit: 'tide', cost: 2, power: 2, ability: 'echo', text: 'Echo: draw a card.' },
  { name: 'Shell Knight', suit: 'tide', cost: 2, power: 3, ability: 'guard', text: 'Guard: lane -2 dmg.' },
  { name: 'River Otter', suit: 'tide', cost: 3, power: 5, ability: 'none', text: 'Never loses a race.' },
  { name: 'Moon Jelly', suit: 'tide', cost: 4, power: 4, ability: 'bloom', text: 'Bloom: heal 2.' },
  { name: 'Tide Leviathan', suit: 'tide', cost: 5, power: 8, ability: 'echo', text: 'Echo: draw a card.' },
  { name: 'Sprout Mouse', suit: 'leaf', cost: 1, power: 2, ability: 'none', text: 'Brave for its size.' },
  { name: 'Dew Sprite', suit: 'leaf', cost: 1, power: 1, ability: 'bloom', text: 'Bloom: heal 2.' },
  { name: 'Bark Bear', suit: 'leaf', cost: 3, power: 4, ability: 'guard', text: 'Guard: lane -2 dmg.' },
  { name: 'Fern Owl', suit: 'leaf', cost: 3, power: 5, ability: 'none', text: 'Sees every trick.' },
  { name: 'Thorn Lynx', suit: 'leaf', cost: 4, power: 4, ability: 'surge', text: 'Surge: +3 if behind.' },
  { name: 'Old Groveheart', suit: 'leaf', cost: 5, power: 8, ability: 'bloom', text: 'Bloom: heal 2.' },
];

/** Small deterministic generator so a seed always deals the same duel. */
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

let nextCardId = 1;

/** A fresh 27-card deck: every spirit once, plus a second copy of the cheap ones. */
export function buildDeck(rng) {
  const deck = [];
  for (const type of CARD_TYPES) deck.push({ ...type, id: nextCardId++ });
  for (const type of CARD_TYPES) {
    if (type.cost <= 2) deck.push({ ...type, id: nextCardId++ });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck;
}

export function suitBeats(a, b) {
  return (a === 'ember' && b === 'leaf') || (a === 'leaf' && b === 'tide') || (a === 'tide' && b === 'ember');
}
