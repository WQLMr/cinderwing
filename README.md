# CINDERWING

**Ride the thermals. Scoop the sea. Drown the fire. — 15 firebreak runs · 6 thermal towers · 24 refits · combo scoops · graded strip landings**

[![make.fun bounty](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/WQLMr/cinderwing/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/WQLMr/cinderwing/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)

Entered in the [make.fun](https://make.fun) "Make the best flight game" bounty.

Dawn over a volcanic archipelago, and the pine shelves are already burning.
You are the Dawn Watch's only pilot: a solar firefighting glider with a
belly tank, six named thermal towers for free altitude, and fifteen
firebreak runs between first smoke and a saved hillside. Every system on
this page is real code — the crosswind that leans the smoke columns is the
same number that shoves your glider, the tank that fills while you skim
the lagoon is the weight that raises your stall speed, and the flight
recorder draws your whole run in the debrief before it pays you.

## Play

Serve `game/` with any static server and open it in a desktop browser:

```sh
node serve.ts          # http://localhost:8080
```

- **Arrows / WASD** bank and pitch · **Shift/Ctrl** or **R/F** throttle
- **Skim the lagoon low** (under 46 m) to scoop — the tank fills, drag bites
- **Space** drop the tank on a wildfire (lead the fire, mind the drift)
- **Mouse**: hold-drag to steer, wheel for throttle, click every screen
- **Enter** confirm/take off · **P** pause · **M** mute · **Esc** back
- **H** hangar from title/briefing/debrief · **←/→** choose an unlocked run

No network requests, no external assets, no downloads — all art is canvas,
all sound is procedural WebAudio (motor hum, wind rush, combo chimes that
climb a pentatonic ladder, scoop splash, steam hiss), muted until your
first key or click.

## The campaign

- **15 firebreak runs** across **3 dawn fronts** — Ember Dawn, Cinder Noon,
  Ashfall Dusk — each with its own palette, crosswind, gusts and fire
  strength. Runs unlock in order and can be re-flown for better grades.
- **Objectives in flight order**: combo ring gates, lagoon scoops, wildfire
  drops scored by how much of the curtain lands on the flames, thermal
  tower climbs, and the final home-strip landing.
- **Combo chains**: every ring threaded and every fire drowned adds a link
  (+25 per link) and restarts a 14-second chain timer. Miss a ring, waste
  a drop or let the chain go cold and the purse resets — the flame banner
  and timer bar are always on screen.
- **6 thermal towers** — Kettle, Chimney, Bellows, Forge, Vulcan, Crown —
  spiral ribbons of free lift from +260 to +650 m/min. A glider pilot's
  whole economy: thermals and diving are income, climbing and a full tank
  are spending, the solar wing trickle-charges the battery up high.
- **24 refits in 8 slots × 3 tiers** — solar wing, motor, water tank, hull,
  battery, instruments, controls, drop gear. Every refit is a real stat:
  lift and solar charge, thrust, tank size and scoop rate, heat resistance,
  battery capacity, agility and drop power, all shown on the hangar's
  as-fitted card.
- **Graded strip landings (S/A/B/C or crash)** judged on sink rate,
  touchdown speed, strip alignment and bank, with the grade stamped on
  the debrief.
- **Flight-recorder debriefs**: altitude/speed traces with ring and drop
  event ticks, an itemised pay slip (contract, rings, fires, best combo,
  landing, hull bonus), best-combo card and feats — Combo x8, Perfect ring
  chain, One-scoop fire, Thermal surfer, S-grade landing, No-damage run,
  Dawn saved.

## Screenshots

1. **Flight** — combo x8 lit, ring ahead, fire and thermal tower in frame,
   instruments, lagoon chart and tank gauge all live.
2. **Title** — the Cinderwing over the dawn lagoon, numeric hooks up front.
3. **Hangar** — 24 refits with tier pips, prices and the as-fitted card.
4. **Debrief** — recorder traces, pay slip, S-grade stamp, feats.

## Source layout

- `game/src/config.js` — 15 runs, 3 fronts, 6 thermals, 24 refits, feats
- `game/src/world.js` — seeded course generation: rings, fires, thermals, islands
- `game/src/flightModel.js` — energy flight model, stall, scoop, landing grade
- `game/src/renderWorld.js` — dawn sky, sun-glitter lagoon, islands, smoke, rings
- `game/src/renderPlane.js` — the solar glider, tank gauge, scoop/drop spray
- `game/src/hud.js` — dials, heading tape, combo flame, lagoon chart
- `game/src/screens.js` — title, briefing, hangar, debrief, pause
- `game/src/audio.js` — procedural WebAudio, no audio files
- `game/src/input.js` — keyboard + mouse-drag + wheel
- `game/src/career.js` — credits, refits, best grades, feats (localStorage)
- `main.ts` — hand-in program: copies game + screenshots, writes dossier

MIT licensed. Original art, names and sounds; no external assets.
