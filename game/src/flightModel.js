// Flight model: a solar firefighting glider. Energy is the game —
// throttle and thermals add it, climbing and a full water tank spend it,
// diving trades altitude back into speed. Stall, sink and crosswind are
// all real numbers the HUD and debrief read back.
import { clamp } from './rng.js';
import { REFIT_SLOTS } from './config.js';

export function statsFor(owned) {
  const s = { lift: 1, thrust: 1, tank: 1, scoop: 1, hull: 1, battery: 1, hud: 0, agility: 1, drop: 1, solar: 1 };
  REFIT_SLOTS.forEach((slot, i) => {
    const tier = owned[i] || 0;
    if (tier > 0) Object.assign(s, slot.tiers[tier - 1].stat);
  });
  return s;
}

export function newPlane() {
  return {
    x: 0,            // lateral offset from course centre, metres
    z: 0,            // distance flown along the run, metres
    alt: 420,        // metres above the sea
    speed: 118,      // km/h
    heading: 42,     // degrees, dawn course
    bank: 0, pitch: 0,
    throttle: 0.55,
    vspeed: 0,       // m/min for the variometer
    water: 0,        // 0..1 tank fraction
    battery: 1,      // 0..1
    hull: 100,
    stalled: false,
    inThermal: 0,    // current thermal lift m/min
    scooping: false,
  };
}

export function stepPlane(p, dt, axes, stats, env) {
  // Controls: bank rolls into a turn, pitch trades speed for altitude.
  const agility = stats.agility;
  p.bank += ((axes.roll * 52) - p.bank) * Math.min(1, dt * 3.2 * agility);
  p.pitch += ((axes.pitch * 24) - p.pitch) * Math.min(1, dt * 2.6 * agility);
  p.heading = (p.heading + p.bank * dt * 0.55 + 360) % 360;
  p.x += Math.sin(p.bank * Math.PI / 180) * p.speed * dt * 0.62;
  p.x += env.wind * dt * 1.6;                       // crosswind shove
  p.x = clamp(p.x, -520, 520);

  // Energy: motor + solar charge vs climb, drag and tank weight.
  const tankWeight = 1 + p.water * 0.35 / stats.tank;
  const thrust = p.throttle * 46 * stats.thrust * (p.battery > 0.02 ? 1 : 0.25);
  const diveGain = -p.pitch * 1.55;
  const drag = (p.speed - 92) * 0.16 * tankWeight;
  p.speed = clamp(p.speed + (thrust + diveGain - drag - 14) * dt, 38, 265);

  const stallSpeed = 64 * tankWeight / stats.lift;
  p.stalled = p.speed < stallSpeed;
  const climb = p.pitch * 15 * stats.lift * clamp(p.speed / 120, 0.4, 1.5)
    - (p.stalled ? 620 : 95 * tankWeight)
    + env.thermalLift;
  p.vspeed += (climb - p.vspeed) * Math.min(1, dt * 2.2);
  p.alt += p.vspeed / 60 * dt;
  p.inThermal = env.thermalLift;

  // Battery: motor drains, dawn solar wing refills (faster up high).
  p.battery = clamp(p.battery
    + (0.010 * stats.solar * clamp(p.alt / 500, 0.3, 1.4) - p.throttle * 0.016 / stats.battery) * dt,
    0, 1);

  // Scooping: skimming the lagoon low and slow fills the tank, drags hard.
  p.scooping = env.overWater && p.alt < 46 && p.speed < 175 && p.water < 1;
  if (p.scooping) {
    p.water = clamp(p.water + dt * 0.34 * stats.scoop, 0, 1);
    p.speed = Math.max(52, p.speed - dt * 13);
    p.alt = Math.max(14, p.alt);
  }
  p.z += p.speed / 3.6 * dt * 3.1; // course metres (compressed geography)
  return p;
}

// Landing grade from sink, speed, alignment and bank at touchdown.
export function gradeLanding(p, stripX) {
  const sink = Math.abs(Math.min(0, p.vspeed));
  const align = Math.abs(p.x - stripX);
  let score = 100
    - Math.max(0, sink - 130) * 0.11
    - Math.max(0, p.speed - 105) * 0.45
    - align * 0.09
    - Math.abs(p.bank) * 0.8;
  score = clamp(Math.round(score), 0, 100);
  const grade = score >= 92 ? 'S' : score >= 80 ? 'A' : score >= 64 ? 'B' : score >= 45 ? 'C' : 'CRASH';
  return { score, grade, sink: Math.round(sink), align: Math.round(align) };
}
