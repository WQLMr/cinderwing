// CINDERWING campaign data: 15 firebreak runs over 3 dawn fronts,
// 6 named thermal towers, 24 refits in 8 slots x 3 tiers. Every number
// here is read by the flight model, the briefing and the pay slip alike.

export const FRONTS = [
  { name: 'Ember Dawn', sky: ['#ffd9a0', '#ff9e64', '#2e7f8c'], sea: '#14606e', wind: 3, gust: 2, fire: 0.7 },
  { name: 'Cinder Noon', sky: ['#ffeec2', '#ffb35c', '#3d9db0'], sea: '#17707e', wind: 6, gust: 5, fire: 1.0 },
  { name: 'Ashfall Dusk', sky: ['#ffc98a', '#f2704d', '#275b6e'], sea: '#0f4c5c', wind: 9, gust: 8, fire: 1.35 },
];

export const THERMALS = [
  { name: 'Kettle', lift: 260 }, { name: 'Chimney', lift: 320 },
  { name: 'Bellows', lift: 380 }, { name: 'Forge', lift: 450 },
  { name: 'Vulcan', lift: 540 }, { name: 'Crown', lift: 650 },
];

const RUN_NAMES = [
  'First Smoke', 'Scoop School', 'Ring Road', 'Pine Shelf', 'Two Fires',
  'Bellows Climb', 'Ash Corridor', 'The Long Scoop', 'Crown Draft', 'Firebreak',
  'Vulcan Gate', 'Smoke Blind', 'Last Water', 'Cinder Wall', 'Dawn Saved',
];

export const RUNS = RUN_NAMES.map((name, i) => {
  const front = Math.floor(i / 5);
  return {
    id: i + 1, name, front,
    rings: 5 + (i % 4),
    fires: 1 + Math.floor(i / 3),
    thermals: 1 + (i % 3),
    length: 5200 + i * 420,
    par: 150 + i * 18,
    pay: 90 + i * 22,
    wind: FRONTS[front].wind + (i % 3),
    briefing: [
      'Thread the dawn rings, scoop the lagoon, drown the pine fire.',
      'Thermals are free altitude. Diving is free speed. Spend both.',
      'Chain rings without a miss: every link fattens the combo purse.',
      'A full tank flies heavy. A dry tank cannot save a hillside.',
    ][i % 4],
  };
});

// 8 slots x 3 tiers = 24 refits. `stat` feeds flightModel.statsFor().
export const REFIT_SLOTS = [
  { slot: 'Solar Wing', tiers: [
    { name: 'Dawnfoil', cost: 120, stat: { lift: 1.08 } },
    { name: 'Sunspine', cost: 320, stat: { lift: 1.16, solar: 1.3 } },
    { name: 'Aurora Membrane', cost: 700, stat: { lift: 1.26, solar: 1.7 } }] },
  { slot: 'Motor', tiers: [
    { name: 'Kettle Motor', cost: 100, stat: { thrust: 1.1 } },
    { name: 'Forge Motor', cost: 300, stat: { thrust: 1.22 } },
    { name: 'Crown Motor', cost: 650, stat: { thrust: 1.38 } }] },
  { slot: 'Water Tank', tiers: [
    { name: 'Belly Scoop', cost: 90, stat: { tank: 1.25 } },
    { name: 'Twin Scoops', cost: 260, stat: { tank: 1.6, scoop: 1.4 } },
    { name: 'Lagoon Mouth', cost: 560, stat: { tank: 2.1, scoop: 1.9 } }] },
  { slot: 'Hull', tiers: [
    { name: 'Cedar Skin', cost: 80, stat: { hull: 1.2 } },
    { name: 'Basalt Weave', cost: 240, stat: { hull: 1.45 } },
    { name: 'Obsidian Shell', cost: 520, stat: { hull: 1.8 } }] },
  { slot: 'Battery', tiers: [
    { name: 'Ember Cells', cost: 110, stat: { battery: 1.3 } },
    { name: 'Dawn Bank', cost: 300, stat: { battery: 1.7 } },
    { name: 'Solar Vault', cost: 640, stat: { battery: 2.3 } }] },
  { slot: 'Instruments', tiers: [
    { name: 'Smoke Lens', cost: 70, stat: { hud: 1 } },
    { name: 'Thermal Scope', cost: 220, stat: { hud: 2 } },
    { name: 'Fire Oracle', cost: 500, stat: { hud: 3 } }] },
  { slot: 'Controls', tiers: [
    { name: 'Feather Rods', cost: 90, stat: { agility: 1.12 } },
    { name: 'Gull Linkage', cost: 250, stat: { agility: 1.25 } },
    { name: 'Thought Yoke', cost: 540, stat: { agility: 1.42 } }] },
  { slot: 'Drop Gear', tiers: [
    { name: 'Rain Bar', cost: 85, stat: { drop: 1.2 } },
    { name: 'Storm Bar', cost: 230, stat: { drop: 1.5 } },
    { name: 'Monsoon Gate', cost: 510, stat: { drop: 2.0 } }] },
];

export const FEATS = [
  'Combo x8', 'Dead-stick landing', 'One-scoop fire', 'Thermal surfer',
  'Perfect ring chain', 'S-grade strip landing', 'No-damage run', 'Dawn saved',
];
