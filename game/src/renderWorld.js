// Dawn archipelago renderer: gradient sky, sun glitter on the lagoon,
// layered volcanic islands with pine shelves, smoke columns over wildfires,
// glowing combo rings, spiral thermal towers and the home strip.
// Pseudo-3D projection: objects scale and sink as the glider closes on them.
import { clamp, TAU } from './rng.js';
import { FRONTS } from './config.js';

export const W = 1280, H = 800;
export const horizonY = (p) => 356 + clamp((p.alt - 420) * 0.05, -46, 60) + p.pitch * 1.6;

export function project(p, x, alt, z) {
  const dz = z - p.z;
  const s = 980 / (Math.max(24, dz) + 230);
  return {
    x: W / 2 + (x - p.x) * s,
    y: horizonY(p) - (alt - p.alt) * s * 0.92,
    s, dz,
  };
}

function sky(ctx, p, front, t) {
  const g = ctx.createLinearGradient(0, 0, 0, horizonY(p) + 60);
  g.addColorStop(0, front.sky[2]); g.addColorStop(0.55, front.sky[1]); g.addColorStop(1, front.sky[0]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Sun low over the lagoon, with a halo the smoke drifts across.
  const sx = W * 0.68 - p.x * 0.05, sy = horizonY(p) - 118;
  const halo = ctx.createRadialGradient(sx, sy, 8, sx, sy, 300);
  halo.addColorStop(0, 'rgba(255,244,200,.95)');
  halo.addColorStop(0.18, 'rgba(255,196,110,.55)');
  halo.addColorStop(1, 'rgba(255,150,80,0)');
  ctx.fillStyle = halo; ctx.fillRect(sx - 300, sy - 300, 600, 600);
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath(); ctx.arc(sx, sy, 44, 0, TAU); ctx.fill();
  // Dawn birds: two-stroke silhouettes riding the thermals.
  ctx.strokeStyle = 'rgba(40,30,40,.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const bx = ((i * 197 + t * (14 + i * 3)) % (W + 120)) - 60;
    const by = 120 + i * 26 + Math.sin(t * 1.3 + i * 2.1) * 9;
    const flap = Math.sin(t * 7 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 4, bx + 11, by + flap); ctx.stroke();
  }
}

function sea(ctx, p, front, t) {
  const hy = horizonY(p);
  const g = ctx.createLinearGradient(0, hy, 0, H);
  g.addColorStop(0, front.sea); g.addColorStop(1, '#07272e');
  ctx.fillStyle = g; ctx.fillRect(0, hy, W, H - hy);
  // Sun glitter lane + scrolling wave dashes give speed over water.
  const sx = W * 0.68 - p.x * 0.05;
  for (let i = 0; i < 90; i++) {
    const row = ((i * 53 + p.z * 0.9) % 460);
    const y = hy + 8 + row;
    const spread = 30 + row * 0.75;
    const x = sx + Math.sin(i * 12.9898) * spread + Math.sin(t * 2 + i) * 6;
    ctx.strokeStyle = `rgba(255,205,130,${0.5 - row / 1100})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 9 - row * 0.03, y); ctx.lineTo(x + 9 + row * 0.03, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(190,240,240,.16)';
  for (let i = 0; i < 46; i++) {
    const row = ((i * 97 + p.z * 1.35) % 470);
    const y = hy + 12 + row;
    const x = (Math.sin(i * 78.233) * 0.5 + 0.5) * W;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26 + row * 0.12, y); ctx.stroke();
  }
}

function island(ctx, p, isl, t) {
  const base = project(p, isl.x, 0, isl.z);
  if (base.dz < -260 || base.dz > 3400) return;
  const w = isl.w * base.s, h = isl.h * base.s * 1.55;
  if (w < 8) return;
  const x0 = base.x - w / 2, y0 = base.y;
  const layers = [
    ['rgba(38,92,96,.55)', 1.0, 0.72], ['#1d5a52', 0.86, 0.88], ['#123f3a', 0.7, 1],
  ];
  layers.forEach(([color, wf, hf], li) => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x0 + w * (1 - wf) / 2, y0);
    isl.ridge.forEach((r, i) => {
      const x = x0 + w * (1 - wf) / 2 + (w * wf) * (i / (isl.ridge.length - 1));
      const peak = Math.sin((i / (isl.ridge.length - 1)) * Math.PI);
      ctx.lineTo(x, y0 - h * hf * (0.25 + r * 0.75) * peak - li * 2);
    });
    ctx.lineTo(x0 + w * (1 + wf) / 2, y0); ctx.closePath(); ctx.fill();
  });
  // Pine shelf silhouettes + a lit keeper hut on the near shore.
  ctx.fillStyle = '#0b2f2c';
  for (let i = 0; i < isl.pines; i++) {
    const fx = x0 + w * (0.18 + 0.64 * ((i * 37 + isl.seed) % 100) / 100);
    const fy = y0 - h * 0.34 * Math.sin(((fx - x0) / w) * Math.PI);
    const ph = Math.max(3, 26 * base.s);
    ctx.beginPath();
    ctx.moveTo(fx, fy - ph); ctx.lineTo(fx - ph * 0.32, fy); ctx.lineTo(fx + ph * 0.32, fy);
    ctx.closePath(); ctx.fill();
  }
  if (isl.volcano) { // ember crater glow
    const cx = base.x, cy = y0 - h * 0.96;
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 90 * base.s + 12);
    glow.addColorStop(0, 'rgba(255,140,60,.85)'); glow.addColorStop(1, 'rgba(255,90,40,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, 90 * base.s + 12, 0, TAU); ctx.fill();
  }
  // Foam collar where island meets lagoon.
  ctx.strokeStyle = 'rgba(220,250,245,.35)'; ctx.lineWidth = Math.max(1, 3 * base.s);
  ctx.beginPath(); ctx.ellipse(base.x, y0 + 3, w * 0.52, Math.max(2, w * 0.045), 0, 0, TAU); ctx.stroke();
}

function ring(ctx, p, r, t, isNext) {
  const c = project(p, r.x, r.alt, r.z);
  if (c.dz < -40 || c.dz > 3000) return;
  const rad = Math.max(6, r.r * c.s * 1.35);
  const pulse = 1 + Math.sin(t * 4 + r.id) * 0.03;
  ctx.save(); ctx.translate(c.x, c.y); ctx.scale(pulse, pulse * 0.94);
  const glow = ctx.createRadialGradient(0, 0, rad * 0.4, 0, 0, rad * 1.7);
  glow.addColorStop(0, 'rgba(255,190,90,0)');
  glow.addColorStop(0.75, isNext ? 'rgba(255,170,70,.38)' : 'rgba(120,230,220,.20)');
  glow.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, rad * 1.7, 0, TAU); ctx.fill();
  ctx.lineWidth = Math.max(3, rad * 0.13);
  ctx.strokeStyle = r.done ? '#7dffb0' : isNext ? '#ffb84d' : '#5fe3d8';
  ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.stroke();
  ctx.lineWidth = Math.max(1.5, rad * 0.045);
  ctx.strokeStyle = 'rgba(255,246,220,.95)';
  ctx.beginPath(); ctx.arc(0, 0, rad * 0.9, 0, TAU); ctx.stroke();
  // Lantern beads around the hoop so the gate reads at a glance.
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + t * 0.7;
    ctx.fillStyle = i % 2 ? '#ffe9b0' : '#ff9e57';
    ctx.beginPath(); ctx.arc(Math.cos(a) * rad, Math.sin(a) * rad, Math.max(2, rad * 0.055), 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function thermal(ctx, p, th, t) {
  const base = project(p, th.x, 0, th.z);
  if (base.dz < -80 || base.dz > 3200) return;
  const top = project(p, th.x, 980, th.z);
  const w = Math.min(82, Math.max(10, th.r * base.s * 0.62));
  // Spiral ribbons climbing the tower — visible free altitude.
  for (let k = 0; k < 3; k++) {
    ctx.strokeStyle = `rgba(255,236,190,${0.34 - k * 0.09})`;
    ctx.lineWidth = Math.max(1.6, 4.5 * base.s);
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const f = i / 40;
      const y = base.y + (top.y - base.y) * f;
      const x = base.x + Math.sin(f * TAU * 2.4 + t * 2.6 + k * 2.1) * w * (1 - f * 0.35);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,240,205,.9)';
  ctx.font = `700 ${Math.max(11, 17 * base.s)}px system-ui`;
  ctx.textAlign = 'center';
  ctx.fillText(`▲ ${th.name} +${th.lift}`, base.x, top.y - 10);
}

function fire(ctx, p, f, t) {
  const base = project(p, f.x, 60, f.z);
  if (base.dz < -120 || base.dz > 3400) return;
  const s = base.s;
  const alive = f.hp > 0;
  const strength = alive ? clamp(f.hp / f.maxHp, 0.15, 1) : 0;
  // Smoke column leaning with the crosswind.
  for (let i = 0; i < 16; i++) {
    const f2 = i / 16;
    const y = base.y - f2 * 430 * s - Math.sin(t + i) * 4;
    const x = base.x + f2 * f2 * 190 * s + Math.sin(t * 0.8 + i * 1.3 + f.seed) * 16 * s;
    const r = (26 + f2 * 95) * s * (alive ? 1 : 0.55);
    ctx.fillStyle = alive ? `rgba(52,44,48,${0.34 - f2 * 0.2})` : `rgba(210,225,225,${0.3 - f2 * 0.18})`;
    ctx.beginPath(); ctx.arc(x, y, Math.max(3, r), 0, TAU); ctx.fill();
  }
  if (!alive) { // steam + green shoots: a saved hillside
    ctx.fillStyle = '#69d98a';
    ctx.font = `800 ${Math.max(12, 20 * s)}px system-ui`; ctx.textAlign = 'center';
    ctx.fillText('✓ SAVED', base.x, base.y - 40 * s);
    return;
  }
  // Flame front: layered tongues over a scorched shelf.
  ctx.fillStyle = '#2a1c16';
  ctx.beginPath(); ctx.ellipse(base.x, base.y + 8 * s, 190 * s, 34 * s, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 26; i++) {
    const fx = base.x + (Math.sin(i * 39.7 + f.seed) * 150) * s;
    const fh = (46 + ((i * 53) % 70)) * s * strength * (1 + Math.sin(t * 9 + i * 2.4) * 0.22);
    const fw = 17 * s;
    const grad = ctx.createLinearGradient(0, base.y, 0, base.y - fh);
    grad.addColorStop(0, '#ff5a26'); grad.addColorStop(0.55, '#ff9a3d'); grad.addColorStop(1, '#ffe08a');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(fx - fw, base.y);
    ctx.quadraticCurveTo(fx - fw * 0.4, base.y - fh * 0.6, fx + Math.sin(t * 7 + i) * 6 * s, base.y - fh);
    ctx.quadraticCurveTo(fx + fw * 0.5, base.y - fh * 0.55, fx + fw, base.y);
    ctx.closePath(); ctx.fill();
  }
  // Ember sparks.
  ctx.fillStyle = '#ffd27a';
  for (let i = 0; i < 22; i++) {
    const ex = base.x + Math.sin(i * 91.7 + t * (1 + (i % 5) * 0.3)) * 150 * s;
    const ey = base.y - ((i * 67 + t * 90) % 260) * s;
    ctx.fillRect(ex, ey, Math.max(1.5, 3 * s), Math.max(1.5, 3 * s));
  }
  ctx.fillStyle = '#fff1d6';
  ctx.font = `800 ${Math.max(11, 17 * s)}px system-ui`; ctx.textAlign = 'center';
  ctx.fillText(`🔥 ${Math.ceil(f.hp)}`, base.x, base.y - 150 * s * strength - 26);
}

function strip(ctx, p, world) {
  const a = project(p, world.strip.x - 95, 0, world.strip.z);
  const b = project(p, world.strip.x + 95, 0, world.strip.z);
  const c = project(p, world.strip.x + 95, 0, world.strip.z + 620);
  const d = project(p, world.strip.x - 95, 0, world.strip.z + 620);
  if (a.dz < -700 || a.dz > 3400) return;
  ctx.fillStyle = '#33413f';
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = Math.max(1.5, 4 * a.s);
  ctx.beginPath();
  const m1 = project(p, 0, 0, world.strip.z + 40), m2 = project(p, 0, 0, world.strip.z + 580);
  ctx.moveTo(m1.x, m1.y); ctx.lineTo(m2.x, m2.y); ctx.stroke();
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
    const lamp = project(p, side * 95, 0, world.strip.z + i * 120);
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath(); ctx.arc(lamp.x, lamp.y, Math.max(2, 6 * lamp.s), 0, TAU); ctx.fill();
  }
  const label = project(p, 0, 130, world.strip.z + 200);
  ctx.fillStyle = '#fff6d8'; ctx.font = `800 ${Math.max(12, 20 * a.s)}px system-ui`; ctx.textAlign = 'center';
  ctx.fillText('▼ HOME STRIP', label.x, label.y);
}

function clouds(ctx, p, world) {
  for (const cl of world.clouds) {
    const c = project(p, cl.x, cl.alt, cl.z);
    if (c.dz < 60 || c.dz > 3400) continue;
    const w = 175 * c.s * cl.s;
    ctx.fillStyle = 'rgba(255,238,214,.58)';
    for (const [dx, dy, r] of [[-0.35, 0.08, 0.34], [0, -0.1, 0.46], [0.36, 0.06, 0.36], [0.1, 0.14, 0.4]]) {
      ctx.beginPath(); ctx.ellipse(c.x + dx * w, c.y + dy * w * 0.4, r * w, r * w * 0.42, 0, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,170,110,.35)';
    ctx.beginPath(); ctx.ellipse(c.x, c.y + w * 0.13, w * 0.52, w * 0.1, 0, 0, TAU); ctx.fill();
  }
}

export function drawWorld(ctx, p, world, t, nextRingId) {
  const front = FRONTS[world.run.front];
  sky(ctx, p, front, t);
  sea(ctx, p, front, t);
  const far = [...world.islands].sort((a, b) => b.z - a.z);
  for (const isl of far) island(ctx, p, isl, t);
  strip(ctx, p, world);
  for (const th of world.thermals) thermal(ctx, p, th, t);
  for (const f of world.fires) fire(ctx, p, f, t);
  for (const r of world.rings) if (!r.missed) ring(ctx, p, r, t, r.id === nextRingId);
  clouds(ctx, p, world);
  // Low-altitude speed streaks sell velocity near the water.
  if (p.alt < 130 && p.speed > 105) {
    ctx.strokeStyle = 'rgba(230,255,250,.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      const y = 470 + ((i * 61 + t * 620) % 310);
      const x = (i * 173) % W;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 46, y + 7); ctx.stroke();
    }
  }
}
