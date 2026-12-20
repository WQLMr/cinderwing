// Title, briefing, hangar (24 refits) and flight-recorder debrief screens.
// All canvas, all readable at thumbnail size: big type, numeric hooks first.
import { RUNS, REFIT_SLOTS, FRONTS, THERMALS } from './config.js';
import { drawPlane } from './renderPlane.js';
import { clamp } from './rng.js';

function shade(ctx, a = 0.42) {
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, `rgba(4,24,30,${a})`);
  g.addColorStop(0.6, `rgba(4,24,30,${a * 0.35})`);
  g.addColorStop(1, `rgba(4,24,30,${a + 0.18})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 800);
}
function chip(ctx, x, y, text, fill = '#ffb84d', ink = '#3a1608') {
  ctx.font = '900 19px system-ui';
  const w = ctx.measureText(text).width + 34;
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, 40, 20); ctx.fill();
  ctx.fillStyle = ink; ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 27);
  return w;
}
function button(ctx, x, y, w, label, primary = false) {
  ctx.fillStyle = primary ? '#ff7a3d' : 'rgba(7,38,46,.85)';
  ctx.strokeStyle = 'rgba(255,210,140,.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, 54, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = primary ? '#fff6d8' : '#ffe9c9';
  ctx.font = '900 21px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + 36);
}

export function drawTitle(ctx, game, t) {
  shade(ctx, 0.3);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,233,201,.92)'; ctx.font = '800 19px system-ui';
  ctx.fillText('T H E   D A W N   W A T C H   F I R E   S E R V I C E', 640, 92);
  const title = ctx.createLinearGradient(240, 0, 1040, 0);
  title.addColorStop(0, '#ffe08a'); title.addColorStop(0.55, '#ffb84d'); title.addColorStop(1, '#ff7a3d');
  ctx.fillStyle = title; ctx.font = '900 118px system-ui';
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.fillText('CINDERWING', 640, 208);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#fff6d8'; ctx.font = '800 27px system-ui';
  ctx.fillText('Ride the thermals. Scoop the sea. Drown the fire.', 640, 254);
  // Numeric selling points as chips — the whole game in one glance.
  const chips = ['15 firebreak runs', '6 thermal towers', '24 refits', '🔥 combo scoops'];
  let total = 0;
  ctx.font = '900 19px system-ui';
  const widths = chips.map((c) => ctx.measureText(c).width + 34);
  total = widths.reduce((a, b) => a + b, 0) + 42;
  let x = 640 - total / 2;
  chips.forEach((c, i) => { x += chip(ctx, x, 282, c, i === 3 ? '#ff7a3d' : '#ffb84d', i === 3 ? '#fff6d8' : '#3a1608') + 14; });

  drawPlane(ctx, { ...game.plane, bank: Math.sin(t * 0.7) * 9, pitch: 4, water: 0.72, scooping: false },
    t, { x: 640, y: 512, scale: 1.06 });

  button(ctx, 430, 648, 200, '▶  FLY  (Enter)', true);
  button(ctx, 650, 648, 200, 'HANGAR  (H)');
  ctx.fillStyle = 'rgba(255,246,216,.88)'; ctx.font = '700 16px system-ui';
  ctx.fillText(`Credits ${game.career.credits} · Runs unlocked ${game.unlocked}/15 · ←→ choose run in briefing`, 640, 742);
  // Best-grade ribbon.
  const grades = RUNS.map((r) => game.career.best[r.id] || '·').join(' ');
  ctx.font = '800 15px system-ui'; ctx.fillStyle = '#ffd27a';
  ctx.fillText(`GRADES  ${grades}`, 640, 770);
}

export function drawBriefing(ctx, game, t) {
  shade(ctx, 0.55);
  const run = game.run, front = FRONTS[run.front];
  ctx.fillStyle = 'rgba(6,34,42,.92)';
  ctx.strokeStyle = 'rgba(255,196,110,.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(190, 70, 900, 620, 22); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb84d'; ctx.font = '900 17px system-ui';
  ctx.fillText(`RUN ${run.id} / 15 · ${front.name.toUpperCase()} FRONT`, 250, 128);
  ctx.fillStyle = '#fff6d8'; ctx.font = '900 54px system-ui';
  ctx.fillText(run.name, 250, 186);
  ctx.font = '700 21px system-ui'; ctx.fillStyle = '#d9f2ec';
  ctx.fillText(run.briefing, 250, 228);
  const rows = [
    ['⭕ Combo rings', `${run.rings} gates — chain them, +25 per link`],
    ['🔥 Wildfires', `${run.fires} to drown — scoop low over the lagoon`],
    ['▲ Thermal towers', `${run.thermals} (${THERMALS[(run.id) % 6].name} and friends) — free altitude`],
    ['🌬 Crosswind', `${run.wind} kt, gusting — the smoke tells you which way`],
    ['💰 Contract pay', `${run.pay} credits + combo purse + landing bonus`],
    ['▼ Home strip', 'Land slow, flat and centred for the S stamp'],
  ];
  rows.forEach(([k, v], i) => {
    const y = 286 + i * 52;
    ctx.fillStyle = 'rgba(255,255,255,.06)';
    ctx.beginPath(); ctx.roundRect(250, y - 32, 780, 44, 10); ctx.fill();
    ctx.fillStyle = '#ffd27a'; ctx.font = '900 20px system-ui';
    ctx.fillText(k, 272, y);
    ctx.fillStyle = '#fff6d8'; ctx.font = '700 19px system-ui';
    ctx.fillText(v, 520, y);
  });
  drawPlane(ctx, { ...game.plane, bank: -8, water: 0.4, scooping: false }, t, { x: 930, y: 168, scale: 0.42 });
  button(ctx, 430, 612, 200, 'TAKE OFF  (Enter)', true);
  button(ctx, 650, 612, 200, 'HANGAR  (H)');
  ctx.fillStyle = 'rgba(255,246,216,.8)'; ctx.font = '700 15px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('←→ pick another unlocked run · Esc title', 640, 722);
}

export function drawHangar(ctx, game, t) {
  shade(ctx, 0.62);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb84d'; ctx.font = '900 17px system-ui';
  ctx.fillText('DAWN WATCH HANGAR', 56, 58);
  ctx.fillStyle = '#fff6d8'; ctx.font = '900 46px system-ui';
  ctx.fillText('24 refits · 8 slots', 56, 106);
  ctx.textAlign = 'right'; ctx.font = '900 26px system-ui'; ctx.fillStyle = '#ffd27a';
  ctx.fillText(`💰 ${game.career.credits} credits`, 1224, 74);
  ctx.font = '700 15px system-ui'; ctx.fillStyle = '#d9f2ec';
  ctx.fillText('↑↓ slot · Enter buy next tier · Esc back', 1224, 102);
  drawPlane(ctx, { ...game.plane, bank: 0, water: 0.85, scooping: false }, t, { x: 1005, y: 238, scale: 0.62 });

  REFIT_SLOTS.forEach((slot, i) => {
    const y = 140 + i * 76;
    const owned = game.career.owned[i] || 0;
    const sel = game.hangarSel === i;
    ctx.fillStyle = sel ? 'rgba(255,150,70,.22)' : 'rgba(6,34,42,.88)';
    ctx.strokeStyle = sel ? '#ffb84d' : 'rgba(255,196,110,.35)';
    ctx.lineWidth = sel ? 3 : 1.6;
    ctx.beginPath(); ctx.roundRect(56, y, 700, 64, 14); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd27a'; ctx.font = '900 20px system-ui';
    ctx.fillText(slot.slot, 82, y + 28);
    ctx.fillStyle = '#d9f2ec'; ctx.font = '700 15px system-ui';
    const statText = Object.entries(slot.tiers[Math.min(2, owned)].stat)
      .map(([k, v]) => `${k} ${v}`).join(' · ');
    ctx.fillText(owned >= 3 ? `MAX — ${slot.tiers[2].name}` : `Next: ${slot.tiers[owned].name} — ${statText}`, 82, y + 52);
    // Tier pips + price.
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = k < owned ? '#69d98a' : 'rgba(255,255,255,.18)';
      ctx.beginPath(); ctx.roundRect(520 + k * 34, y + 18, 26, 12, 6); ctx.fill();
    }
    ctx.textAlign = 'right'; ctx.font = '900 20px system-ui';
    ctx.fillStyle = owned >= 3 ? '#69d98a' : '#ffd27a';
    ctx.fillText(owned >= 3 ? 'FITTED' : `${slot.tiers[owned].cost} cr`, 730, y + 42);
  });
  // Stat summary card under the plane.
  const s = game.stats;
  ctx.fillStyle = 'rgba(6,34,42,.92)';
  ctx.strokeStyle = 'rgba(255,196,110,.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(790, 392, 434, 356, 18); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffb84d'; ctx.font = '900 17px system-ui';
  ctx.fillText('AS FITTED TODAY', 824, 434);
  const lines = [
    ['Lift', s.lift], ['Thrust', s.thrust], ['Tank', s.tank], ['Scoop rate', s.scoop],
    ['Hull', s.hull], ['Battery', s.battery], ['Agility', s.agility], ['Drop power', s.drop],
  ];
  lines.forEach(([k, v], i) => {
    const y = 472 + i * 34;
    ctx.fillStyle = '#d9f2ec'; ctx.font = '700 17px system-ui';
    ctx.fillText(k, 824, y);
    ctx.fillStyle = 'rgba(255,255,255,.14)';
    ctx.beginPath(); ctx.roundRect(960, y - 13, 170, 12, 6); ctx.fill();
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath(); ctx.roundRect(960, y - 13, 170 * clamp((v - 0.8) / 1.6, 0.04, 1), 12, 6); ctx.fill();
    ctx.fillStyle = '#fff6d8'; ctx.font = '900 16px system-ui'; ctx.textAlign = 'right';
    ctx.fillText(`x${v.toFixed(2)}`, 1190, y); ctx.textAlign = 'left';
  });
}

export function drawDebrief(ctx, game, t) {
  shade(ctx, 0.58);
  const r = game.result;
  ctx.fillStyle = 'rgba(6,34,42,.94)';
  ctx.strokeStyle = 'rgba(255,196,110,.65)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(150, 56, 980, 688, 22); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb84d'; ctx.font = '900 17px system-ui';
  ctx.fillText(`FLIGHT-RECORDER DEBRIEF · RUN ${game.run.id} ${game.run.name.toUpperCase()}`, 210, 112);
  ctx.fillStyle = '#fff6d8'; ctx.font = '900 40px system-ui';
  ctx.fillText(r.headline, 210, 164);

  // Grade stamp, rotated like ink on paper.
  ctx.save(); ctx.translate(985, 168); ctx.rotate(-0.14);
  ctx.strokeStyle = r.grade === 'CRASH' ? '#ff6b4a' : '#69d98a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(-92, -62, 184, 124, 16); ctx.stroke();
  ctx.fillStyle = r.grade === 'CRASH' ? '#ff6b4a' : '#69d98a';
  ctx.textAlign = 'center'; ctx.font = '900 64px system-ui';
  ctx.fillText(r.grade, 0, 16);
  ctx.font = '900 16px system-ui';
  ctx.fillText(`LANDING ${r.landingScore}/100`, 0, 44);
  ctx.restore();

  // Recorder traces: altitude amber, speed teal, fire events as ticks.
  ctx.fillStyle = 'rgba(255,255,255,.05)';
  ctx.beginPath(); ctx.roundRect(210, 196, 660, 188, 14); ctx.fill();
  ctx.fillStyle = '#d9f2ec'; ctx.font = '800 13px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('— ALTITUDE m', 232, 224);
  ctx.fillStyle = '#5fe3d8'; ctx.fillText('— SPEED km/h', 360, 224);
  const trace = (data, max, color) => {
    if (data.length < 2) return;
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.beginPath();
    data.forEach((v, i) => {
      const x = 232 + (i / (data.length - 1)) * 616;
      const y = 368 - clamp(v / max, 0, 1) * 124;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.stroke();
  };
  trace(game.recorder.alt, 1200, '#ffb84d');
  trace(game.recorder.speed, 260, '#5fe3d8');
  ctx.fillStyle = '#ff8a5c';
  for (const e of game.recorder.events) {
    const x = 232 + e.f * 616;
    ctx.fillRect(x - 1.5, 236, 3, 132);
    ctx.font = '15px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(e.icon, x, 232);
  }

  // Pay slip.
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffb84d'; ctx.font = '900 17px system-ui';
  ctx.fillText('PAY SLIP', 210, 424);
  r.lines.forEach(([k, v], i) => {
    const y = 456 + i * 33;
    ctx.fillStyle = '#d9f2ec'; ctx.font = '700 19px system-ui';
    ctx.fillText(k, 210, y);
    ctx.fillStyle = '#fff6d8'; ctx.font = '900 19px system-ui'; ctx.textAlign = 'right';
    ctx.fillText(`${v}`, 640, y); ctx.textAlign = 'left';
  });
  ctx.strokeStyle = 'rgba(255,210,140,.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(210, 456 + r.lines.length * 33 - 22); ctx.lineTo(640, 456 + r.lines.length * 33 - 22); ctx.stroke();
  ctx.fillStyle = '#ffd27a'; ctx.font = '900 26px system-ui';
  ctx.fillText('TOTAL', 210, 456 + r.lines.length * 33 + 10);
  ctx.textAlign = 'right'; ctx.fillText(`${r.pay} credits`, 640, 456 + r.lines.length * 33 + 10);

  // Feats + best combo card.
  ctx.fillStyle = 'rgba(255,150,70,.14)';
  ctx.beginPath(); ctx.roundRect(700, 408, 370, 230, 16); ctx.fill();
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffb84d'; ctx.font = '900 17px system-ui';
  ctx.fillText(`🔥 BEST COMBO x${r.bestCombo}`, 730, 452);
  ctx.fillStyle = '#fff6d8'; ctx.font = '700 18px system-ui';
  (r.feats.length ? r.feats : ['No feats this run — chain more rings']).forEach((f, i) => {
    ctx.fillText(`★ ${f}`, 730, 490 + i * 32);
  });
  button(ctx, 430, 668, 200, 'NEXT RUN  (Enter)', true);
  button(ctx, 650, 668, 200, 'HANGAR  (H)');
}

export function drawPause(ctx) {
  shade(ctx, 0.55);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6d8'; ctx.font = '900 64px system-ui';
  ctx.fillText('PAUSED', 640, 360);
  ctx.font = '700 21px system-ui'; ctx.fillStyle = '#d9f2ec';
  ctx.fillText('P resume · Esc abandon run · M mute', 640, 410);
  ctx.fillText('←→ bank · ↑↓ pitch · Shift/Ctrl throttle · SPACE drop · skim the lagoon to scoop', 640, 452);
}
