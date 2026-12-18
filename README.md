[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Albertard/makefun-card-game-18des/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Albertard/makefun-card-game-18des/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# Aurora Tides — Three-Lane Card Duel

A turn-based card duel beneath the northern lights. You are the **Tidecaller**;
across the table sits **Nivara, Keeper of the Frozen Tide**. Play creatures into
three lanes — the **Coral Reef**, **the Abyss** and the **Aurora Spire** — while
a rotating **High Tide** empowers one lane each round. Win a lane's clash to
strike Nivara directly. First hero to 0 life falls.

![Aurora Tides title screen](screenshots/1-start.jpg)

## How to play

- **Click a card** (or press `1`–`7`) to select it, then **click a lane**
  (or press `Q` / `W` / `E`) to play it there. Spells resolve immediately.
- Card costs are **tide pearls** — the gem at each card's top left. Pearls
  refill and grow by 1 each round, up to 6.
- **Enter** or the **END TURN** button: Nivara plays her hand, then all three
  lanes clash at once.
- **Space / Enter** starts a duel and starts a new one after a win or a loss.
  **H** shows help, **P** pauses, **Esc** cancels a selection.
- `?seed=N` fixes the decks for a repeatable duel. `?autoplay=1` lets the
  autopilot play a whole duel on its own. `?shot=start|play|end|loss` stages
  a screenshot scene.

Serve it with `node serve.ts` and open http://localhost:8080 — no build step,
no network, everything is static files under `game/`.

## The board

| Lane | Colour | Character |
| --- | --- | --- |
| Coral Reef | teal | Cheap reef creatures, wards and healing |
| The Abyss | violet | Eels, ink, golems and the Ninth Leviathan |
| Aurora Spire | green | Moths, owls, foxes and the Aurora Guardian |

Each lane holds at most **3 creatures per side**. The clash disc between the
rows always shows both lane powers (`foe ⚔ you`), so every decision is readable
at a glance: contest a lane you are losing, press one you can flip, or let a
lane go and save pearls for the tide's next home.

## Rules

- Both heroes start at **30 life** with shuffled **24-card decks** and
  **5-card opening hands (you start with 4 shield — the tide is yours);
you draw 2 each round (hand cap 7).
- **High Tide** rotates Reef → Abyss → Spire every round and gives **your side
  of that lane +2 power** in the clash — plan plays around where it lands next.
- In a clash, the higher lane power wins and deals the **difference (max 6)**
  to the enemy hero. Creatures on the losing side take **1 damage**; tied
  lanes batter both sides. Creatures at 0 health leave the board.
- **Shield** absorbs hero damage before life. **Frozen** creatures add 0
  power for one clash. **Rally** permanently raises allies in a lane.
- Nivara reads the board: she contests lanes she is losing, flips lanes she
  can win, and favours the High Tide lane.
- After round 14 the healthier hero wins. **Score:** life left × 100, plus
  40 per clash won, plus 25 per round under 15.

## The cards

18 original cards in four families — **Tide ≈, Reef ❋, Abyss ◆, Aurora ✦** —
told apart by colour, glyph and painted silhouette: Glass Minnow and Kelp
Sprite open cheap; Moon Turtle, Spire Owl and Ink Squid control the middle;
Star Whale, Pale Kraken, Aurora Guardian and the Ninth Leviathan close games.
Effects include draw, heal, direct damage, pearl surge, shield ward, lane
rally, freeze, and the spell Siren's Refrain (draw 2, heal 2).

## Screenshots

| | |
| --- | --- |
| ![Title](screenshots/1-start.jpg) | ![Mid-game table](screenshots/2-play.jpg) |
| ![Victory](screenshots/3-end.jpg) | ![Defeat](screenshots/4-loss.jpg) |

Title, a mid-game table (both hands, all three lanes, life, shield, pearls and
the High Tide visible), victory and defeat — all real renders of the game
itself, staged with `?shot=…&seed=7`.

## Layout

- `game/index.html` — the page; `game/src/` — the game, one job per file:
  `cards.js` (lanes, families and the 18-card catalogue), `engine.js`
  (seeded decks, pearls, lane clashes, Nivara's AI — pure logic, testable in
  Node), `render.js` (canvas table, aurora, painted creature silhouettes),
  `sound.js` (WebAudio synth, no audio files), `main.js` (boot, mouse and
  keyboard input, screenshot staging, autopilot).
- `main.ts` — the entry program (Node 22, stdlib only): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json` with the vendored
  make.fun library in `vendor/makefun-game.ts`.
- `screenshots/` — the four screenshots above, 1280×800 JPEGs.
- `serve.ts` — a tiny static server for local play.
