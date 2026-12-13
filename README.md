# MOONWAKE — night-tide angler

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200) [![rank](https://make.fun/badge/best-fishing-game-20261213-1200/alie121/moonwake/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200) [![reward](https://make.fun/badge/best-fishing-game-20261213-1200/alie121/moonwake/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

An original night-tide fishing game built for the [make.fun Best Fishing Game bounty](https://make.fun/bounty/best-fishing-game-20261213-1200). You fish a bioluminescent lagoon by lantern-light. The tide clock and the moon phase decide what bites — and every fish must be **read** before it is landed: shadow shape, bite rhythm, pull pattern — then won through a line-tension duel, not mashing.

## The twist

- **Read before you land:** a fish arrives as a shadow under the surface, circles the lure, and telegraphs its behavior — a darter's quick double-nibble, a sulker's long pause and single dip, a diver's deep pull, a thrasher's erratic bursts. Hook on the deep dip or lose it.
- **Tide + moon:** a visible tide clock (rising/falling, low/mid/high) and a moon phase that advances each night gate the three zones — Lantern Shallows, Coral Drop, Deep Channel — and raise the price of some fish on their favored moon.
- **The duel:** stamina, a line-tension gauge (white → amber → red), and rod angle from the mouse. Reel on slack to tire the fish; ease off when it runs. Let tension spike and the line snaps.
- **The ledger:** every catch is counted — species, weight, price — and the day's total is summed in the ledger panel. The tackle stall sells 12 upgrades (4 rods, 3 lines, 5 lures) from the day's earnings, and each one changes the next cast.
- **28 species, 8 families**, each with its own silhouette, size, colors, weight range, price and behavior — including storm-only rays and four legendaries that rise only when tide and moon agree.
- **Runs end at dawn:** a day summary (total value, best catch, species seen, missed legendary) that invites one more night.

## Play

- **Cast:** click the water (your rod's range limits how far).
- **Hook:** click or press Space on the deep dip — never on a nibble.
- **Duel:** hold the mouse to reel; move the mouse up for a high rod, down to ease off.
- **Zones:** 1 / 2 / 3 to switch water. **B** shop, **M** mute, **R** restart the day, **Enter** start / next night.

## Run it locally

Serve `game/` with any static file server and open it in desktop Chrome, for example:

```sh
node serve.ts
```

No network requests, no libraries, no audio files — all art is drawn on a vanilla canvas and all sound is synthesized with the Web Audio API.

## Entry

- Competition: `best-fishing-game-20261213-1200` — Make the best fishing game ($100, 50 paid places).
- `main.ts` (Node 22) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` via `buildDossier` from `vendor/makefun-game.ts`.
- Screenshots in `screenshots/` are real renders of the game's own code: a mid-duel cover, the reading moment, the gear shop, and a storm-tide legendary landing.
