// The Cinderwing herself: a long solar wing over a cedar hull, belly water
// tank, twin tail booms and a pusher prop. Drawn rear-three-quarter so the
// wing, tank gauge and spray all read in one screenshot. Banks with the
// flight model; scoop and drop spray are part of the sprite.
import { TAU, clamp } from './rng.js';

export function drawPlane(ctx, p, t, opts = {}) {
  const scale = opts.scale || 1;
  const cx = opts.x ?? 640, cy = opts.y ?? 585;
  ctx.save();
  ctx.translate(cx, cy + Math.sin(t * 2.1) * 3);
  ctx.rotate(p.bank * Math.PI / 180 * 0.82);
  ctx.scale(scale, scale * (1 - Math.abs(p.pitch) * 0.004));

  // Drop curtain / scoop rooster-tail behind the tank.
  if (opts.dropping) {
    const g = ctx.createLinearGradient(0, 30, 0, 230);
    g.addColorStop(0, 'rgba(170,230,255,.85)'); g.addColorStop(1, 'rgba(120,200,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-58, 34); ctx.lineTo(58, 34); ctx.lineTo(150, 235); ctx.lineTo(-150, 235);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(235,250,255,.8)';
    for (let i = 0; i < 36; i++) {
      const x = Math.sin(i * 47.3) * (50 + (i % 7) * 15);
      const y = 50 + ((i * 37 + t * 340) % 180);
      ctx.beginPath(); ctx.arc(x, y, 3 + (i % 4), 0, TAU); ctx.fill();
    }
  }
  if (p.scooping) {
    ctx.strokeStyle = 'rgba(220,250,255,.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 26, 52);
      ctx.quadraticCurveTo(side * 120, 96, side * 215, 150 + Math.sin(t * 18 + side) * 9);
      ctx.stroke();
    }
  }

  // Solar wing: amber cells with dawn sheen, ember tips.
  const wing = ctx.createLinearGradient(-330, 0, 330, 0);
  wing.addColorStop(0, '#7a3b1e'); wing.addColorStop(0.18, '#e07b39');
  wing.addColorStop(0.5, '#ffc46b'); wing.addColorStop(0.82, '#e07b39'); wing.addColorStop(1, '#7a3b1e');
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-338, -34); ctx.quadraticCurveTo(-180, -62, -52, -44);
  ctx.lineTo(52, -44); ctx.quadraticCurveTo(180, -62, 338, -34);
  ctx.quadraticCurveTo(330, -8, 250, -2); ctx.lineTo(60, -14); ctx.lineTo(-60, -14);
  ctx.lineTo(-250, -2); ctx.quadraticCurveTo(-330, -8, -338, -34);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,16,.55)'; ctx.lineWidth = 2;
  for (let i = -7; i <= 7; i++) {
    if (!i) continue;
    ctx.beginPath(); ctx.moveTo(i * 44, -52 + Math.abs(i) * 2.2); ctx.lineTo(i * 42, -8); ctx.stroke();
  }
  ctx.fillStyle = '#ff5a26';
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(side * 330, -28, 17, 10, side * 0.3, 0, TAU); ctx.fill();
    // Navigation lanterns: port ember, starboard lagoon-teal.
    ctx.fillStyle = side < 0 ? '#ff6b4a' : '#4dffd2';
    ctx.beginPath(); ctx.arc(side * 322, -18, 6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ff5a26';
  }

  // Twin tail booms + high tailplane with the dawn-watch roundel.
  ctx.strokeStyle = '#5d3520'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 66, -18); ctx.lineTo(side * 92, 86); ctx.stroke();
  }
  const tail = ctx.createLinearGradient(-150, 0, 150, 0);
  tail.addColorStop(0, '#b45a2c'); tail.addColorStop(0.5, '#ffb35c'); tail.addColorStop(1, '#b45a2c');
  ctx.fillStyle = tail;
  ctx.beginPath();
  ctx.moveTo(-152, 78); ctx.quadraticCurveTo(0, 58, 152, 78);
  ctx.quadraticCurveTo(146, 104, 90, 102); ctx.lineTo(-90, 102);
  ctx.quadraticCurveTo(-146, 104, -152, 78); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0f4c5c';
  ctx.beginPath(); ctx.arc(0, 84, 17, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath(); ctx.arc(0, 84, 10, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ff7a3d';
  ctx.beginPath(); ctx.arc(0, 84, 5, 0, TAU); ctx.fill();

  // Cedar hull, glass canopy with pilot silhouette, belly tank + gauge.
  const hull = ctx.createLinearGradient(0, -95, 0, 78);
  hull.addColorStop(0, '#f2a65a'); hull.addColorStop(0.45, '#c96a33'); hull.addColorStop(1, '#7c3f1f');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.bezierCurveTo(42, -104, 52, -48, 44, 8);
  ctx.bezierCurveTo(38, 52, 22, 78, 0, 82);
  ctx.bezierCurveTo(-22, 78, -38, 52, -44, 8);
  ctx.bezierCurveTo(-52, -48, -42, -104, 0, -118);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(70,32,12,.5)'; ctx.lineWidth = 2;
  for (const y of [-58, -22, 14, 46]) {
    ctx.beginPath(); ctx.moveTo(-44 + Math.abs(y) * 0.12, y);
    ctx.quadraticCurveTo(0, y + 9, 44 - Math.abs(y) * 0.12, y); ctx.stroke();
  }
  const glass = ctx.createLinearGradient(-30, -112, 30, -40);
  glass.addColorStop(0, '#c8f4ff'); glass.addColorStop(0.5, '#4fb3c9'); glass.addColorStop(1, '#14586e');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.ellipse(0, -76, 27, 40, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  ctx.beginPath(); ctx.ellipse(-10, -94, 8, 20, -0.35, 0, TAU); ctx.fill();
  ctx.fillStyle = '#233038'; // pilot head + scarf
  ctx.beginPath(); ctx.arc(0, -70, 11, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#ff5a26'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(4, -60);
  ctx.quadraticCurveTo(30, -48 + Math.sin(t * 9) * 5, 52, -34 + Math.sin(t * 11) * 7); ctx.stroke();

  // Water tank slung under the hull; fill level is the real tank state.
  ctx.fillStyle = '#274b52';
  ctx.beginPath(); ctx.ellipse(0, 44, 34, 30, 0, 0, TAU); ctx.fill();
  if (p.water > 0.02) {
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 44, 30, 26, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = '#39b6d9';
    const top = 70 - p.water * 52;
    ctx.fillRect(-32, top, 64, 76 - top);
    ctx.fillStyle = 'rgba(220,250,255,.8)';
    ctx.fillRect(-32, top, 64, 3);
    ctx.restore();
  }
  ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(0, 44, 34, 30, 0, 0, TAU); ctx.stroke();

  // Pusher prop blur behind the canopy.
  const blur = clamp(p.throttle, 0.08, 1);
  ctx.strokeStyle = `rgba(40,30,24,${0.25 + blur * 0.4})`;
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.ellipse(0, -6, 66, 13, t * (4 + blur * 22) % Math.PI, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#33241a';
  ctx.beginPath(); ctx.arc(0, -6, 8, 0, TAU); ctx.fill();

  // Wingtip vapour when pulling hard in a bank.
  if (Math.abs(p.bank) > 30) {
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 4;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(side * 326, -16);
      ctx.quadraticCurveTo(side * 350, 42, side * 338, 112); ctx.stroke();
    }
  }
  ctx.restore();
}
