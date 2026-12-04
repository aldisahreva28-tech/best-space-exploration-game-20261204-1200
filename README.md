# Starlight Cartographer

[![Bounty](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/aldisahreva28-tech/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/aldisahreva28-tech/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

A complete 2D space exploration game for the [Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200) bounty. You are the pilot of the survey ship *Kestrel*, mapping a star system nobody has charted. Fly between seven named worlds, scan each one to log what you found, haul home 120 ore, and never let the tanks run dry — Haven Station is the only place to refuel.

## How to play

- **Fly:** WASD or arrow keys to thrust and steer, or click anywhere on the star map to set a course the ship steers itself toward.
- **Scan:** fly close to a planet (inside the gold dashed ring) and hold **E** until the scan ring completes. The planet is charted, its ore is collected, and the discovery is written into the log.
- **Refuel:** dock near Haven Station — fuel refills for free while you are close.
- **Win:** chart all 7 worlds and collect 120 ore. **Lose:** run out of fuel far from home and drift.
- **Pause:** Space. **Restart:** R. **Mute:** M. **Start:** Enter or click.

The HUD shows fuel, ore, credits, worlds charted and mission time. The discovery log (bottom left) records every planet you chart and what it holds. The minimap (bottom right) shows the whole system at a glance.

## The seven worlds

Aurelia (Solar Ore), Brine (Ice Water), Cinder (Magma Ore), Verdant (Bio Spores), Kessho (Shard Crystal), Dune Mar (Sand Glass) and Nyx (Dark Ice) — each with its own colour, rings or moons, and a survey note in the log.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests, no external files — everything is static files under `game/`. Screenshots are reproducible renders of the game itself: `?shot=start`, `?shot=play`, `?shot=scan`, `?shot=end` (see `shots.json`).

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

## License

MIT — see [LICENSE](LICENSE).
