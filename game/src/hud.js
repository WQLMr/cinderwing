// Instruments-lit HUD: airspeed / altimeter / variometer dials, heading
// tape, tank + battery + hull bars, objective banner, combo chain flame,
// and a lagoon minimap with rings, fires, thermals and the home strip.
import { clamp, TAU } from './rng.js';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = 'rgba(7,32,38,.78)';
  ctx.strokeStyle = 'rgba(255,196,110,.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.stroke();
}
function dial(ctx, x, y, r, value, min, max, label, unit, danger) {
  ctx.fillStyle = 'rgba(6,28,34,.88)';
  ctx.strokeStyle = 'rgba(255,210,140,.75)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    const inner = i % 5 === 0 ? r * 0.72 : r * 0.82;
    ctx.strokeStyle = danger && i <= 2 ? '#ff6b4a' : '#ffe9c9';
    ctx.lineWidth = i % 5 === 0 ? 3 : 1.6;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * inner, y + Math.sin(a) * inner);
    ctx.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92);
    ctx.stroke();
  }
  const f = clamp((value - min) / (max - min), 0, 1);
  const a = Math.PI * 0.75 + f * Math.PI * 1.5;
  ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); ctx.stroke();
  ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff6d8'; ctx.textAlign = 'center';
  ctx.font = '800 21px system-ui';
  ctx.fillText(`${Math.round(value)}`, x, y + r * 0.52);
  ctx.font = '700 10px system-ui'; ctx.fillStyle = '#bfe8e2';
  ctx.fillText(`${label} ${unit}`, x, y + r * 0.52 + 14);
}
function bar(ctx, x, y, w, frac, color, label, text) {
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 13, 6); ctx.fill();
  ctx.fillStyle = color;
  if (frac > 0.01) { ctx.beginPath(); ctx.roundRect(x, y, w * clamp(frac, 0, 1), 13, 6); ctx.fill(); }
  ctx.fillStyle = '#fff6d8'; ctx.font = '700 11px system-ui'; ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 4);
  ctx.textAlign = 'right'; ctx.fillText(text, x + w, y - 4);
}

export function drawHud(ctx, p, game, t) {
  // Heading tape across the top.
  panel(ctx, 440, 14, 400, 46, 12);
  ctx.save(); ctx.beginPath(); ctx.rect(452, 18, 376, 38); ctx.clip();
  ctx.fillStyle = '#fff6d8'; ctx.font = '800 16px system-ui'; ctx.textAlign = 'center';
  const names = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
  for (let d = -60; d <= 60; d += 15) {
    const hdg = ((Math.round(p.heading / 15) * 15 + d) % 360 + 360) % 360;
    const x = 640 + (d - (p.heading % 15)) * 3.1;
    ctx.fillText(names[hdg] || String(hdg).padStart(3, '0'), x, 42);
    ctx.fillRect(x - 1, 47, 2, 7);
  }
  ctx.restore();
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.moveTo(640, 58); ctx.lineTo(632, 46); ctx.lineTo(648, 46); ctx.closePath(); ctx.fill();
  ctx.font = '800 13px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9c9';
  ctx.fillText(`${String(Math.round(p.heading)).padStart(3, '0')}°`, 640, 76);

  // Objective banner, top-left.
  panel(ctx, 18, 14, 392, 74);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffb84d'; ctx.font = '800 12px system-ui';
  ctx.fillText(`RUN ${game.run.id} · ${game.run.name.toUpperCase()}`, 36, 38);
  ctx.fillStyle = '#fff6d8'; ctx.font = '800 21px system-ui';
  ctx.fillText(game.objectiveText, 36, 66);
  ctx.fillStyle = '#bfe8e2'; ctx.font = '700 12px system-ui';
  ctx.fillText(game.objectiveSub, 36, 82);

  // Score + combo purse, top-right.
  panel(ctx, 980, 14, 282, 74);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffb84d'; ctx.font = '800 12px system-ui';
  ctx.fillText('SCORE', 1244, 38);
  ctx.fillStyle = '#fff6d8'; ctx.font = '900 30px system-ui';
  ctx.fillText(`${game.score}`, 1244, 70);

  // Combo chain flame under the score — the chain is the purse.
  if (game.combo >= 2) {
    const pulse = 1 + Math.sin(t * 8) * 0.05;
    ctx.save(); ctx.translate(1121, 126); ctx.scale(pulse, pulse);
    const g = ctx.createLinearGradient(-140, 0, 140, 0);
    g.addColorStop(0, '#ff5a26'); g.addColorStop(0.55, '#ffb84d'); g.addColorStop(1, '#ffe08a');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(-141, -26, 282, 52, 26); ctx.fill();
    ctx.fillStyle = '#3a1608'; ctx.textAlign = 'center';
    ctx.font = '900 27px system-ui';
    ctx.fillText(`🔥 COMBO x${game.combo}  +${game.combo * 25}`, 0, 10);
    ctx.restore();
    // Chain timer bar: miss the window, lose the chain.
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    ctx.beginPath(); ctx.roundRect(1000, 158, 242, 8, 4); ctx.fill();
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath(); ctx.roundRect(1000, 158, 242 * clamp(game.comboTimer / 14, 0, 1), 8, 4); ctx.fill();
  }

  // Dials bottom-left, bars bottom-right.
  dial(ctx, 92, 682, 66, p.speed, 0, 260, 'SPEED', 'km/h', true);
  dial(ctx, 232, 682, 66, p.alt, 0, 1200, 'ALT', 'm', false);
  dial(ctx, 368, 682, 56, p.vspeed, -900, 900, 'VARIO', 'm/min', false);
  panel(ctx, 952, 618, 310, 164);
  bar(ctx, 976, 656, 262, p.water, '#39b6d9', '💧 WATER TANK', `${Math.round(p.water * 100)}%`);
  bar(ctx, 976, 700, 262, p.battery, '#ffd27a', '☀ BATTERY', `${Math.round(p.battery * 100)}%`);
  bar(ctx, 976, 744, 262, p.hull / 100, p.hull > 45 ? '#69d98a' : '#ff6b4a', 'HULL', `${Math.round(p.hull)}%`);
  ctx.fillStyle = '#bfe8e2'; ctx.font = '700 12px system-ui'; ctx.textAlign = 'left';
  ctx.fillText(`THROTTLE ${Math.round(p.throttle * 100)}%   WIND ${game.wind} kt`, 976, 640);

  // Warnings centre-screen, impossible to miss in a screenshot.
  ctx.textAlign = 'center';
  if (p.stalled) {
    ctx.fillStyle = 'rgba(160,30,10,.85)';
    ctx.beginPath(); ctx.roundRect(540, 104, 200, 40, 10); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 22px system-ui';
    ctx.fillText('⚠ STALL', 640, 132);
  } else if (p.inThermal > 60) {
    ctx.fillStyle = 'rgba(20,90,70,.8)';
    ctx.beginPath(); ctx.roundRect(492, 104, 296, 40, 10); ctx.fill();
    ctx.fillStyle = '#d8ffe9'; ctx.font = '900 20px system-ui';
    ctx.fillText(`▲ THERMAL +${p.inThermal} m/min`, 640, 132);
  } else if (p.scooping) {
    ctx.fillStyle = 'rgba(10,80,110,.82)';
    ctx.beginPath(); ctx.roundRect(512, 104, 256, 40, 10); ctx.fill();
    ctx.fillStyle = '#dff6ff'; ctx.font = '900 20px system-ui';
    ctx.fillText('💧 SCOOPING…', 640, 132);
  }

  drawMinimap(ctx, p, game);
  // Controls hint, quiet at the bottom centre.
  ctx.fillStyle = 'rgba(255,246,216,.72)'; ctx.font = '600 13px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('←→ bank · ↑↓ pitch · Shift/Ctrl throttle · SPACE drop · skim water to scoop · P pause', 640, 786);
}

function drawMinimap(ctx, p, game) {
  const x = 18, y = 104, w = 190, h = 250;
  panel(ctx, x, y, w, h, 12);
  ctx.fillStyle = '#0d4250';
  ctx.beginPath(); ctx.roundRect(x + 8, y + 26, w - 16, h - 36, 8); ctx.fill();
  ctx.fillStyle = '#ffb84d'; ctx.font = '800 11px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('LAGOON CHART', x + 14, y + 19);
  const mx = (wx) => x + w / 2 + clamp(wx, -560, 560) / 560 * (w / 2 - 16);
  const my = (wz) => y + h - 18 - clamp(wz / game.world.run.length, 0, 1) * (h - 56);
  for (const isl of game.world.islands) {
    if (isl.z < 0 || isl.z > game.world.run.length) continue;
    ctx.fillStyle = 'rgba(46,140,110,.8)';
    ctx.beginPath(); ctx.ellipse(mx(isl.x), my(isl.z), 13, 7, 0, 0, TAU); ctx.fill();
  }
  for (const th of game.world.thermals) {
    ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(mx(th.x), my(th.z), 7, 0, TAU); ctx.stroke();
  }
  for (const r of game.world.rings) {
    ctx.fillStyle = r.done ? '#7dffb0' : r.missed ? '#5a6a6e' : '#5fe3d8';
    ctx.beginPath(); ctx.arc(mx(r.x), my(r.z), 4, 0, TAU); ctx.fill();
  }
  for (const f of game.world.fires) {
    ctx.fillStyle = f.done ? '#69d98a' : '#ff6b3d';
    ctx.font = '13px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(f.done ? '✓' : '🔥', mx(f.x), my(f.z) + 4);
  }
  ctx.fillStyle = '#ffe9b0'; ctx.fillRect(mx(0) - 9, my(game.world.strip.z) - 3, 18, 6);
  // Own ship: amber dart pointing up-course.
  ctx.save(); ctx.translate(mx(p.x), my(p.z)); ctx.rotate(p.bank * 0.01);
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6, 7); ctx.lineTo(0, 3); ctx.lineTo(-6, 7);
  ctx.closePath(); ctx.fill(); ctx.restore();
}
