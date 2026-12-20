// Deterministic seeded RNG (mulberry32) so screenshot seeds and campaign
// layouts are identical on every machine, while free play can reseed.
export function makeRng(seed = 11) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const TAU = Math.PI * 2;
// Smooth value-noise ridge line used for island silhouettes.
export function ridge(rng, points, amp) {
  const raw = Array.from({ length: points }, () => rng());
  return raw.map((v, i) => {
    const p = raw[(i + points - 1) % points], n = raw[(i + 1) % points];
    return ((p + v * 2 + n) / 4) * amp;
  });
}
