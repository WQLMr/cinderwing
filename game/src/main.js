// CINDERWING main loop: title -> briefing -> flight -> debrief, hangar
// between runs. Combo rings, lagoon scoops, wildfire drops, thermal
// towers, graded strip landings — every system named in the dossier is
// simulated here, and ?shot= modes pose deterministic screenshot scenes.
import { Input } from './input.js';
import { AudioEngine } from './audio.js';
import { RUNS, REFIT_SLOTS } from './config.js';
import { buildRun, thermalLiftAt, overWater, douse } from './world.js';
import { newPlane, stepPlane, statsFor, gradeLanding } from './flightModel.js';
import { drawWorld } from './renderWorld.js';
import { drawPlane } from './renderPlane.js';
import { drawHud } from './hud.js';
import { drawTitle, drawBriefing, drawHangar, drawDebrief, drawPause } from './screens.js';
import { loadCareer, saveCareer, unlockedRuns, recordResult } from './career.js';
import { clamp } from './rng.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
if (!ctx) document.getElementById('fallback').hidden = false;
const input = new Input(canvas);
const audio = new AudioEngine();
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 11);
const shot = params.get('shot');

const game = {
  screen: 'title',
  career: loadCareer(),
  runIndex: 0,
  run: RUNS[0],
  world: null,
  plane: newPlane(),
  stats: null,
  score: 0, combo: 0, bestCombo: 0, comboTimer: 0,
  objectiveText: '', objectiveSub: '', wind: 0,
  hangarSel: 0, paused: false, dropping: 0, time: 0, runTime: 0,
  recorder: { alt: [], speed: [], events: [] },
  result: null, message: '', messageUntil: 0,
  ringsHit: 0, firesOut: 0, scoops: 0, drops: 0, thermalTime: 0,
};
game.stats = statsFor(game.career.owned);
game.unlocked = unlockedRuns(game.career);

function setupRun(index, pose) {
  game.runIndex = clamp(index, 0, RUNS.length - 1);
  game.run = RUNS[game.runIndex];
  game.world = buildRun(game.run, seed);
  game.plane = newPlane();
  game.stats = statsFor(game.career.owned);
  game.score = 0; game.combo = 0; game.bestCombo = 0; game.comboTimer = 0;
  game.ringsHit = 0; game.firesOut = 0; game.scoops = 0; game.drops = 0;
  game.thermalTime = 0; game.runTime = 0; game.dropping = 0;
  game.recorder = { alt: [], speed: [], events: [] };
  game.wind = game.run.wind;
  if (pose) pose();
  updateObjective();
}

function nextObjective() {
  const p = game.plane;
  const cands = [
    ...game.world.rings.filter((r) => !r.done && !r.missed && r.z > p.z - 60)
      .map((r) => ({ kind: 'ring', z: r.z, x: r.x, alt: r.alt, ref: r })),
    ...game.world.fires.filter((f) => !f.done && f.z > p.z - 400)
      .map((f) => ({ kind: 'fire', z: f.z, x: f.x, alt: 120, ref: f })),
    { kind: 'strip', z: game.world.strip.z, x: 0, alt: 0 },
  ].sort((a, b) => a.z - b.z);
  return cands[0];
}

function updateObjective() {
  const o = nextObjective();
  const p = game.plane;
  if (!o) { game.objectiveText = 'Course complete'; game.objectiveSub = ''; return; }
  const dist = Math.max(0, Math.round(o.z - p.z));
  if (o.kind === 'ring') {
    game.objectiveText = `⭕ Thread the ring · ${dist} m`;
    game.objectiveSub = `Ring ${game.ringsHit + 1}/${game.run.rings} · chain it for combo x${game.combo + 1}`;
  } else if (o.kind === 'fire') {
    game.objectiveText = p.water > 0.25
      ? `🔥 Drop on the fire · ${dist} m`
      : `💧 Scoop the lagoon, then the fire · ${dist} m`;
    game.objectiveSub = `Fires out ${game.firesOut}/${game.run.fires} · tank ${Math.round(p.water * 100)}% · SPACE drops`;
  } else {
    game.objectiveText = `▼ Land on the home strip · ${dist} m`;
    game.objectiveSub = 'Slow, flat, centred — sink under 130 m/min for the S stamp';
  }
}

function say(text, seconds = 2.4) {
  game.message = text;
  game.messageUntil = game.time + seconds;
}

function addCombo(base, label) {
  game.combo += 1;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  game.comboTimer = 14;
  const gain = base + game.combo * 25;
  game.score += gain;
  say(`${label}  +${gain}${game.combo >= 2 ? `  ·  COMBO x${game.combo}` : ''}`);
  audio.ring(game.combo);
}

function breakCombo(why) {
  if (game.combo >= 3) say(`Combo lost — ${why}`, 2);
  game.combo = 0; game.comboTimer = 0;
}

function startFlight() {
  setupRun(game.runIndex);
  game.screen = 'flight';
  game.paused = false;
  say(`Run ${game.run.id}: ${game.run.name} — thread the first ring`, 3);
}

function finishRun(crashed) {
  const p = game.plane;
  const landing = crashed
    ? { score: 0, grade: 'CRASH', sink: Math.round(Math.abs(p.vspeed)), align: Math.round(Math.abs(p.x)) }
    : gradeLanding(p, game.world.strip.x);
  const ringPay = game.ringsHit * 18;
  const firePay = game.firesOut * 55;
  const comboPay = game.bestCombo * 22;
  const landingPay = landing.grade === 'CRASH' ? 0 : Math.round(landing.score * 0.9);
  const hullPay = Math.round(Math.max(0, p.hull) * 0.4);
  const pay = crashed ? Math.round((ringPay + firePay) * 0.4)
    : game.run.pay + ringPay + firePay + comboPay + landingPay + hullPay;
  const feats = [];
  if (game.bestCombo >= 8) feats.push('Combo x8');
  if (game.ringsHit === game.run.rings) feats.push('Perfect ring chain');
  if (game.firesOut === game.run.fires && game.drops <= game.run.fires) feats.push('One-scoop fire');
  if (game.thermalTime > 9) feats.push('Thermal surfer');
  if (landing.grade === 'S') feats.push('S-grade strip landing');
  if (p.hull >= 99 && !crashed) feats.push('No-damage run');
  if (game.run.id === 15 && !crashed) feats.push('Dawn saved');
  game.result = {
    grade: landing.grade, landingScore: landing.score, pay,
    bestCombo: game.bestCombo, feats,
    headline: crashed ? 'Down in the lagoon — the watch fishes you out'
      : game.firesOut === game.run.fires ? 'The hillside is saved. Dawn holds.'
      : 'Home again — smoke still on the shelf',
    lines: [
      [`Contract (run ${game.run.id})`, crashed ? 0 : game.run.pay],
      [`Rings ${game.ringsHit}/${game.run.rings}`, ringPay],
      [`Fires out ${game.firesOut}/${game.run.fires}`, firePay],
      [`Best combo x${game.bestCombo}`, comboPay],
      [`Landing ${landing.grade} (${landing.score}/100)`, landingPay],
      [`Hull ${Math.round(p.hull)}% bonus`, hullPay],
    ],
  };
  if (!shot) recordResult(game.career, game.run.id, landing.grade, pay, feats);
  game.unlocked = unlockedRuns(game.career);
  game.screen = 'debrief';
  audio.flight(0, 0, false);
  if (!crashed) audio.fanfare(); else audio.thump(true);
}

function dropWater() {
  const p = game.plane;
  if (p.water < 0.08) { say('Tank is dry — skim the lagoon low to scoop', 2); return; }
  game.drops += 1;
  game.dropping = 1.15;
  audio.drop();
  // The curtain lands ahead and below; fires inside it take the douse.
  const landZ = p.z + 260 + p.speed * 1.15;
  let hit = false;
  for (const f of game.world.fires) {
    if (f.done) continue;
    const dz = Math.abs(f.z - landZ), dx = Math.abs(f.x - p.x);
    if (dz < 430 && dx < 300) {
      const amount = p.water * 118 * game.stats.drop * (1 - dz / 620) * (1 - dx / 520);
      const out = douse(f, amount);
      hit = true;
      game.recorder.events.push({ f: clamp(p.z / game.run.length, 0, 1), icon: '💧' });
      if (out) {
        game.firesOut += 1;
        addCombo(160, '🔥 Fire out');
        audio.steam();
      } else {
        game.score += 45;
        say(`Steam! Fire at ${Math.ceil(f.hp)} — one more pass`);
        audio.steam();
      }
    }
  }
  if (!hit) { say('Water wasted on the lagoon — lead the fire less'); breakCombo('wasted drop'); }
  p.water = 0;
}

function stepFlight(dt) {
  const p = game.plane;
  const axes = input.axes();
  if (input.down('ShiftLeft', 'ShiftRight', 'KeyR')) p.throttle = clamp(p.throttle + dt * 0.55, 0, 1);
  if (input.down('ControlLeft', 'ControlRight', 'KeyF')) p.throttle = clamp(p.throttle - dt * 0.55, 0, 1);
  if (input.wheel) { p.throttle = clamp(p.throttle - input.wheel * 0.06, 0, 1); input.wheel = 0; }

  const lift = thermalLiftAt(game.world, p);
  const wasScooping = p.scooping;
  const prevZ = p.z, prevAlt = p.alt;
  stepPlane(p, dt, axes, game.stats, {
    wind: game.wind + Math.sin(game.time * 0.7) * game.run.front * 1.6,
    thermalLift: lift,
    overWater: overWater(game.world, p),
  });
  if (lift > 60) game.thermalTime += dt;
  if (p.scooping && !wasScooping) { game.scoops += 1; audio.scoop(); say('Scooping — tank filling, mind the drag', 1.6); }
  if (game.dropping > 0) game.dropping -= dt;
  game.runTime += dt;

  // Combo chain timer.
  if (game.combo > 0) {
    game.comboTimer -= dt;
    if (game.comboTimer <= 0) breakCombo('chain went cold');
  }

  // Rings: crossing the hoop plane near its centre threads it.
  for (const r of game.world.rings) {
    if (r.done || r.missed) continue;
    if (prevZ < r.z && p.z >= r.z) {
      const dx = Math.abs(p.x - r.x), da = Math.abs(p.alt - r.alt);
      if (dx < r.r + 26 && da < r.r + 30) {
        r.done = true; game.ringsHit += 1;
        const centred = dx < 30 && da < 34;
        addCombo(centred ? 130 : 85, centred ? '⭕ Dead-centre ring' : '⭕ Ring threaded');
        game.recorder.events.push({ f: clamp(p.z / game.run.length, 0, 1), icon: '⭕' });
      } else {
        r.missed = true;
        breakCombo('ring missed');
        say('Ring missed — the chain cools', 1.8);
      }
    }
  }

  // Fire heat + smoke damage when loitering inside a column.
  for (const f of game.world.fires) {
    if (f.done) continue;
    if (Math.abs(f.z - p.z) < 190 && Math.abs(f.x - p.x) < 170 && p.alt < 330) {
      p.hull -= dt * 7 / game.stats.hull;
      if (Math.random() < dt * 2) audio.alarm();
    }
  }
  // Terrain / sea strike outside a scoop, and the strip arrival.
  const atStrip = p.z >= game.world.strip.z - 60 && p.z <= game.world.strip.z + 700;
  if (p.alt <= 8) {
    if (atStrip && Math.abs(p.x) < 130) finishRun(false);
    else if (overWater(game.world, p) && p.speed < 175) { p.alt = 14; p.hull -= dt * 3; }
    else finishRun(true);
    return;
  }
  if (p.z > game.world.strip.z + 720) { // overshot: turn her around in the story, grade the pass
    p.alt = Math.max(p.alt, 30);
    finishRun(Math.abs(p.x) > 220);
    return;
  }
  if (p.hull <= 0) { finishRun(true); return; }

  // Recorder sampling for the debrief traces.
  if (game.recorder.alt.length === 0 || game.runTime % 0.5 < dt) {
    game.recorder.alt.push(Math.round(p.alt));
    game.recorder.speed.push(Math.round(p.speed));
    if (game.recorder.alt.length > 220) { game.recorder.alt.shift(); game.recorder.speed.shift(); }
  }
  void prevAlt;
  updateObjective();
  audio.flight(p.speed, p.throttle, true);
}

function handleActions() {
  for (const a of input.drain()) {
    audio.wake();
    if (a === 'KeyM') { say(audio.toggleMute() ? 'Muted' : 'Sound on', 1.2); continue; }
    if (game.screen === 'title') {
      if (a === 'Enter' || a === 'Click') game.screen = 'briefing';
      if (a === 'KeyH') game.screen = 'hangar';
    } else if (game.screen === 'briefing') {
      if (a === 'Enter' || a === 'Click') startFlight();
      if (a === 'KeyH') game.screen = 'hangar';
      if (a === 'Escape') game.screen = 'title';
      if (a === 'ArrowRight' && game.runIndex + 1 < game.unlocked) setupRun(game.runIndex + 1);
      if (a === 'ArrowLeft' && game.runIndex > 0) setupRun(game.runIndex - 1);
    } else if (game.screen === 'hangar') {
      if (a === 'Escape' || a === 'KeyH') game.screen = 'briefing';
      if (a === 'ArrowDown' || a === 'KeyS') game.hangarSel = (game.hangarSel + 1) % 8;
      if (a === 'ArrowUp' || a === 'KeyW') game.hangarSel = (game.hangarSel + 7) % 8;
      if (a === 'Enter' || a === 'Click') {
        const slot = REFIT_SLOTS[game.hangarSel];
        const owned = game.career.owned[game.hangarSel] || 0;
        if (owned < 3 && game.career.credits >= slot.tiers[owned].cost) {
          game.career.credits -= slot.tiers[owned].cost;
          game.career.owned[game.hangarSel] = owned + 1;
          game.stats = statsFor(game.career.owned);
          saveCareer(game.career);
          audio.ring(4);
        } else if (owned < 3) say('Not enough credits — fly a run first', 2);
      }
    } else if (game.screen === 'flight') {
      if (a === 'KeyP') game.paused = !game.paused;
      if (a === 'Space' && !game.paused) dropWater();
      if (a === 'Escape') { game.screen = 'briefing'; audio.flight(0, 0, false); }
    } else if (game.screen === 'debrief') {
      if (a === 'Enter' || a === 'Click') {
        setupRun(Math.min(game.runIndex + 1, game.unlocked - 1));
        game.screen = 'briefing';
      }
      if (a === 'KeyH') game.screen = 'hangar';
      if (a === 'Escape') game.screen = 'title';
    }
  }
}

// Deterministic screenshot poses: the real renderer, staged at the
// moment that tells the story (combo lit, fire ahead, tank half full).
function poseShot(name) {
  setupRun(4);
  const p = game.plane;
  if (name === 'flight') {
    const ring = game.world.rings[2];
    p.z = ring.z - 620; p.x = ring.x - 40; p.alt = ring.alt + 26;
    p.speed = 168; p.bank = -17; p.pitch = 7; p.throttle = 0.72;
    p.water = 0.78; p.battery = 0.86; p.hull = 94; p.heading = 48;
    game.world.rings[0].done = true; game.world.rings[1].done = true;
    game.ringsHit = 2; game.combo = 8; game.bestCombo = 8; game.comboTimer = 10.5;
    game.score = 1840; game.firesOut = 1;
    if (game.world.fires[0]) { game.world.fires[0].z = p.z + 1850; game.world.fires[0].x = p.x + 340; }
    if (game.world.thermals[0]) { game.world.thermals[0].z = p.z + 1300; game.world.thermals[0].x = p.x - 380; }
    game.screen = 'flight';
    updateObjective();
    say('⭕ Dead-centre ring  +330  ·  COMBO x8', 99);
  } else if (name === 'title') {
    p.z = 900; p.alt = 460; p.water = 0.72;
    game.screen = 'title';
  } else if (name === 'hangar') {
    game.career.credits = 1480;
    game.career.owned = [2, 2, 3, 1, 2, 1, 2, 1];
    game.stats = statsFor(game.career.owned);
    game.hangarSel = 2;
    p.z = 700; p.alt = 430;
    game.screen = 'hangar';
  } else if (name === 'debrief') {
    p.z = game.world.strip.z; p.alt = 120; p.water = 0.2;
    game.ringsHit = game.run.rings; game.firesOut = game.run.fires;
    game.bestCombo = 9; game.drops = game.run.fires; game.thermalTime = 14;
    p.hull = 96; p.vspeed = -96; p.speed = 98; p.bank = 2; p.x = 12;
    for (let i = 0; i < 90; i++) {
      const f = i / 89;
      game.recorder.alt.push(420 + Math.sin(f * 9) * 260 + f * 120 - f * f * 620);
      game.recorder.speed.push(118 + Math.sin(f * 7 + 1) * 42 + f * 18);
    }
    game.recorder.events = [
      { f: 0.18, icon: '⭕' }, { f: 0.38, icon: '💧' },
      { f: 0.57, icon: '⭕' }, { f: 0.76, icon: '💧' },
    ];
    finishRun(false);
  } else {
    game.screen = 'title';
  }
}

setupRun(0);
if (shot) poseShot(shot);

let last = performance.now();
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  game.time += dt;
  if (!shot) handleActions();
  if (game.screen === 'flight' && !game.paused && !shot) stepFlight(dt);
  if (game.screen !== 'flight') audio.flight(0, 0, false);

  const p = game.plane;
  const next = game.world ? nextObjective() : null;
  drawWorld(ctx, p, game.world, game.time, next && next.kind === 'ring' ? next.ref.id : -1);
  if (game.screen === 'flight') {
    drawPlane(ctx, p, game.time, { dropping: game.dropping > 0 });
    drawHud(ctx, p, game, game.time);
    if (game.message && game.time < game.messageUntil) {
      ctx.font = '900 23px system-ui';
      const w = ctx.measureText(game.message).width + 44;
      ctx.fillStyle = 'rgba(7,32,38,.86)';
      ctx.strokeStyle = 'rgba(255,196,110,.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(640 - w / 2, 706, w, 46, 23); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff6d8'; ctx.textAlign = 'center';
      ctx.fillText(game.message, 640, 737);
    }
    if (game.paused) drawPause(ctx);
  } else if (game.screen === 'title') drawTitle(ctx, game, game.time);
  else if (game.screen === 'briefing') drawBriefing(ctx, game, game.time);
  else if (game.screen === 'hangar') drawHangar(ctx, game, game.time);
  else if (game.screen === 'debrief') drawDebrief(ctx, game, game.time);

  // Machine-readable state for automated play-tests.
  window.__game = {
    screen: game.screen, paused: game.paused, score: game.score,
    combo: game.combo, objective: game.objectiveText,
    plane: {
      x: Math.round(p.x), z: Math.round(p.z), alt: Math.round(p.alt),
      speed: Math.round(p.speed), bank: Math.round(p.bank),
      water: Number(p.water.toFixed(2)), hull: Math.round(p.hull),
      throttle: Number(p.throttle.toFixed(2)),
    },
  };
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
