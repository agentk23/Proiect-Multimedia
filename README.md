# 🚀 Asteroidoo

A browser take on the 1979 Atari *Asteroids*, written in vanilla JavaScript on a single `<canvas>`. No engine, no dependencies, no build step.

Built for the **Multimedia** course, Informatică Economică, ASE Bucharest.

<img width="400" height="253" alt="Screen Recording 2026-08-21 at 02 31 56-1" src="https://github.com/user-attachments/assets/19bb2ff4-c962-494b-8c98-571a7b4a2724" />

## Running it

Open `5_SUP_Dogaru_MihaiCostin.html` in a browser. That's the whole setup — no server, no install, no build step.


## Controls

| Key | Action |
| --- | --- |
| `Z` / `C` | Rotate left / right |
| `X` | Shoot |
| `↑` `↓` `←` `→` | Move |
| `R` | Restart (on the game over screen) |

Aiming and movement are separate: the arrow keys push the ship along the screen axes, while `Z`/`C` turn the nose independently. You can drift one way while shooting another. Velocity decays by a friction factor each frame, so the ship coasts to a stop instead of stopping dead.

## Rules

Asteroids spawn with 1–4 hit points. The HP is printed in the middle of the rock and encoded in its colour, and its radius is `hp * 15`, so a 4 HP asteroid is a large slow-to-kill target that shrinks with every hit rather than splitting apart. Destroying one is worth **100 points**.

You start with 3 lives and earn one back every **1000 points**, capped at 3. Getting hit respawns you in the centre with two seconds of flickering invincibility. At zero lives the run ends, the score goes into a top-5 leaderboard in `localStorage`, and `R` starts over.

There are no discrete waves. The field holds up to 20 asteroids, topped up in random batches every 1–3 seconds, and asteroid speed ramps linearly to 3× over the first 60 seconds of a run. Difficulty comes from the clock, not from clearing levels.

## Project structure

```
├── 5_SUP_Dogaru_MihaiCostin.html   # canvas element, loads every script in dependency order
├── 5_SUP_Dogaru_MihaiCostin.css    # canvas background
├── 5_SUP_Dogaru_MihaiCostin.js     # entry point: builds Game, runs the rAF loop
├── main.js                         # Game class: state, spawning, collisions, scoring
├── config.js                       # tunable constants
├── entities/
│   ├── player.js                   # ship: physics, firing, invincibility flicker
│   ├── controls.js                 # keyboard state, maps keys to player actions
│   ├── rocket.js                   # bullets: spawn at the nose, die off-screen
│   ├── asteroid.js                 # HP tiers, wall bouncing, asteroid-vs-asteroid physics
│   └── overlay.js                  # score, heart icons, game over screen
└── tasks.md                        # course requirements checklist
```

The three numbered files carry the naming convention required for submission; everything else is the split by responsibility.

Since these are classic scripts, each class and config value lives in the shared global scope rather than a module scope. Load order in the HTML matters in exactly one way: the entry point must come last, because the class declarations sit in the temporal dead zone until their own script has executed.

## How it works

`5_SUP_Dogaru_MihaiCostin.js` instantiates `Game` and starts a `requestAnimationFrame` loop that does nothing but call `game.update()`. Everything else lives in that method: read input, move entities, run the collision passes, filter out anything destroyed, redraw.

Collision detection is circle-to-circle throughout — centre distance via `Math.hypot` against the sum of the two radii. There are three passes per frame: asteroid against asteroid, player against asteroid (skipped while the invincibility timer runs), and each live bullet against each asteroid. The asteroid-asteroid pass is O(n²), but with a cap of 20 rocks that's 190 checks a frame and not worth optimising.

The asteroid-vs-asteroid response is the one piece of real physics in the project. `resolveCollision()` first separates the overlapping pair along the collision normal, splitting the correction in inverse proportion to size so a small rock gets pushed further than a large one. It then projects both velocities onto that normal and applies the 1D elastic collision formula, using radius as a stand-in for mass. Only the normal component changes; the tangential component passes through untouched, which is what makes glancing hits deflect instead of stopping.

Everything is drawn as canvas paths rather than sprites. The ship is a three-point triangle stroked inside a `translate`/`rotate` transform, the bullets are a four-point arrow built the same way, the hearts in the HUD are four bezier curves, and asteroid colour comes from an HSL string derived from HP so the tier is readable at a glance. The invincibility blink is a modulo on `Date.now()` that skips the ship's draw call every other 100ms.

Spawning avoids unfair placement: `spawnAsteroid()` rejection-samples up to 10 times for a position that doesn't overlap an existing asteroid and sits at least 100px clear of the player. After 10 attempts it places the rock anyway, so a crowded field can't stall the loop.

Bullets are capped at 3 on screen with a 200ms cooldown, so the fire rate is a real constraint rather than a formality. They inherit the ship's rotation at the moment of firing, spawn at the nose, and mark themselves for deletion once they cross a screen edge.

## Configuration

Gameplay constants live in `config.js` — rotation and acceleration rates, friction, bullet speed and size, asteroid cap, the speed ramp duration and ceiling, ship size and colour, the points-per-extra-life threshold, and the safe respawn radius. Tuning difficulty doesn't mean touching entity code.

## Known limitations

- **No sound.**
- **The ship doesn't wrap or bounce at the screen edges** — fly far enough and you're off-canvas with no way to see yourself. Asteroids bounce off the walls; the player doesn't.
- **The canvas is sized once on construction.** Resizing the window mid-game leaves the playfield at the old dimensions.
- **Desktop only.** No touch controls, and the layout assumes a keyboard.
- No saucers, no thrust-in-facing-direction movement, no asteroid splitting — this borrows the premise rather than reimplementing the original's mechanics.
