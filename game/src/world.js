// World generation: one run = a dawn course over a volcanic archipelago.
// Objectives are laid out in flight order — combo rings, a lagoon scoop,
// wildfires to drown, thermal towers to climb, then the home strip.
// Everything is seeded, so a run briefed is the run flown.
import { makeRng, ridge, clamp } from './rng.js';
import { THERMALS, FRONTS } from './config.js';

export function buildRun(run, seed = 11) {
  const rng = makeRng(seed * 7919 + run.id * 104729);
  const rings = [], fires = [], thermals = [], islands = [], clouds = [];
  const L = run.length;

  for (let i = 0; i < run.rings; i++) {
    rings.push({
      kind: 'ring', id: i,
      z: 700 + (L - 1900) * (i / Math.max(1, run.rings - 1)) + rng() * 160,
      x: (rng() - 0.5) * 460,
      alt: 240 + rng() * 420,
      r: 62, done: false, missed: false,
    });
  }
  for (let i = 0; i < run.fires; i++) {
    fires.push({
      kind: 'fire', id: i,
      z: 1500 + (L - 2600) * ((i + 0.5) / run.fires) + rng() * 200,
      x: (rng() - 0.5) * 380,
      hp: 100 * FRONTS[run.front].fire, maxHp: 100 * FRONTS[run.front].fire,
      done: false, seed: rng() * 100,
    });
  }
  for (let i = 0; i < run.thermals; i++) {
    const t = THERMALS[(run.id + i) % THERMALS.length];
    thermals.push({
      kind: 'thermal', id: i, name: t.name, lift: t.lift,
      z: 900 + (L - 2000) * ((i + 0.35) / run.thermals),
      x: (rng() - 0.5) * 420, r: 150,
    });
  }
  for (let z = -400; z < L + 1600; z += 520 + rng() * 380) {
    const side = rng() < 0.5 ? -1 : 1;
    islands.push({
      z, x: side * (260 + rng() * 620), w: 420 + rng() * 560,
      h: 90 + rng() * 210, ridge: ridge(rng, 14, 1),
      volcano: rng() < 0.16, pines: 6 + Math.floor(rng() * 14), seed: rng() * 100,
    });
  }
  for (let i = 0; i < 26; i++) {
    clouds.push({ z: rng() * (L + 1200), x: (rng() - 0.5) * 1500, alt: 620 + rng() * 520, s: 0.6 + rng() * 1.3 });
  }
  return {
    run, rings, fires, thermals, islands, clouds,
    strip: { z: L, x: 0 },
    lagoon: { z0: 1050, z1: L - 700 }, // scoopable water between the islands
  };
}

// Objective list in the order the pilot meets them, for HUD + debrief.
export function objectives(world) {
  const list = [
    ...world.rings.map((r) => ({ ...r, label: 'Ring' })),
    ...world.fires.map((f) => ({ ...f, label: 'Fire' })),
    { kind: 'strip', z: world.strip.z, x: 0, label: 'Land' },
  ].sort((a, b) => a.z - b.z);
  return list;
}

export function thermalLiftAt(world, p) {
  let lift = 0;
  for (const t of world.thermals) {
    const dz = Math.abs(t.z - p.z), dx = Math.abs(t.x - p.x);
    if (dz < 260 && dx < t.r) lift = Math.max(lift, t.lift * (1 - dx / t.r) * (1 - dz / 320));
  }
  return Math.round(lift);
}

export function overWater(world, p) {
  // The lagoon channel is water; island shelves near fires are not.
  if (p.z < world.lagoon.z0 || p.z > world.lagoon.z1) return false;
  return Math.abs(p.x) < 330;
}

export const fireAlive = (f) => f.hp > 0;
export function douse(f, amount) {
  f.hp = clamp(f.hp - amount, 0, f.maxHp);
  if (f.hp <= 0) f.done = true;
  return f.done;
}
