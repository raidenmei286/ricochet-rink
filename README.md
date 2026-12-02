# Ricochet Rink

[![make.fun bounty](https://img.shields.io/badge/make.fun-Best%20Arcade%20Game-E2452B)](https://make.fun/bounty/best-arcade-game-20261201-2000)

A single-screen dash-pool arcade game on bone paper: you are Pip, a little
ultramarine skater in a walled rink, and the only way to score is to start
a riot.

**The one rule:** dash into a foe to knock it flying — a flying foe kills
every foe it touches, chaining. Chain kills raise your combo multiplier,
and the risk meter drains in about three seconds without a kill, so safe
play scores a fraction of aggressive play. A near miss pays a +25 graze
bonus.

## How to play

- **Move:** WASD or arrow keys (snappy acceleration, real friction)
- **Dash:** Space, Shift, or mouse click — toward your movement, or toward
  the mouse when standing still. While dashing you are lethal; while not
  dashing, one touch from a live foe costs a life.
- **Lives:** 3, shown as Pip-head icons top-left. Score is top-centre, the
  wave number top-right, combo multiplier and risk meter under the score.
- **Waves:** clear the rink to advance. A new threat arrives every few
  waves with a banner: **GNASH** the horned brute waddles straight at you,
  **BORIS** the boar paws the ice, flashes a telegraph, then charges,
  **OCULO** the one-eyed watcher curves around you with his imp
  satellites, and **TIZZY** the spiky gremlin is simply fast — and spins.
- **Game over** shows your final score, best score, the wave you reached,
  and exactly which threat killed you. Press Space to retry — instantly.

## Two ways to play

- **CLASSIC** — the pure arcade game above: three lives, escalating waves,
  no help coming.
- **ROGUELIKE** — pick it on the title screen (◀ ▶ or click). Same rink,
  but every cleared wave opens a **draft**: choose 1 of 3 upgrade cards
  (keys 1–3 or click) and the perk stacks for the whole run — longer
  dashes, heavier knockbacks, a slower-burning combo, wider grazes, an
  AEGIS shield that refuses one death, chain surges, extra lives. Death
  is permanent: the game-over card prints your full run summary — score,
  wave reached, killer, and every perk you collected.

Entry for the make.fun bounty
[Best Arcade Game](https://make.fun/bounty/best-arcade-game-20261201-2000).
The game is plain static files under `game/` (open `game/index.html` in
desktop Chrome, no network needed); `main.ts` hands it in by copying
`game/` and `screenshots/` to the output directory and writing
`dossier.json` with the vendored `buildDossier`.

## License

MIT — see `LICENSE`.
