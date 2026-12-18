# Lantern Duels

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/prisma-ui/card-game-dec18/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/prisma-ui/card-game-dec18/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A tiny original card game of ember, tide and leaf. You and the Keeper each hold
a hand of lantern spirits and a pool of embers. Commit spirits to the three
shrine lanes — a spirit on its own shrine glows +2 power — watch where the
Keeper's gaze rests, then every lane clashes: the brighter lane burns the
other side for the difference. First lantern to fall to 0 loses.

Spirits combine in more than one way: Spark deals damage on play, Bloom heals,
Echo draws, Guard blunts a losing lane, and Surge spirits flare up while you
trail on life. Saving a big spirit for a later round, baiting the Keeper into
a lane, and defending a narrow loss are all live decisions every round.

## Play

Static files, no build step, no network. Serve the folder and open it:

    node serve.ts        # then open http://localhost:8080

Click a card, then a shrine lane (or keys 1–7 to pick, Q/W/E to play,
Enter to end your turn, M to mute, R to restart). Sound is synthesized
with WebAudio; all art is drawn in canvas code.

## Layout

- `game/index.html` — the page
- `game/src/cards.js` — suits and the eighteen spirits
- `game/src/rules.js` — duel rules and the Keeper's brain
- `game/src/render.js` — table, cards, title and end screens
- `game/src/audio.js` — synthesized sound effects
- `game/src/main.js` — input and turn sequence
- `game/src/shots.js` — screenshot scenes (`?shot=title|table|win|loss`)
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes the dossier)
- `screenshots/` — four real renders of the game

MIT licensed.
