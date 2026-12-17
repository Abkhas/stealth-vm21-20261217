// Cover props: crates, hedges, alcoves, barrels and arches.
// They block vision cones (line of sight) and movement, and the
// player can read at a glance which ground is safe behind them.
export function blocksSight(hide, x1, y1, x2, y2) {
  // Segment vs axis-aligned box, slab method.
  const dx = x2 - x1, dy = y2 - y1;
  let t0 = 0, t1 = 1;
  const slabs = [
    [x1, dx, hide.x - hide.w / 2, hide.x + hide.w / 2],
    [y1, dy, hide.y - hide.h / 2, hide.y + hide.h / 2],
  ];
  for (const [p, d, lo, hi] of slabs) {
    if (Math.abs(d) < 1e-9) {
      if (p < lo || p > hi) return false;
    } else {
      let a = (lo - p) / d, b = (hi - p) / d;
      if (a > b) [a, b] = [b, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, b);
      if (t0 > t1) return false;
    }
  }
  return t1 > 0.02 && t0 < 0.98;
}
export function lineOfSightClear(hides, x1, y1, x2, y2) {
  return !hides.some((h) => blocksSight(h, x1, y1, x2, y2));
}
export function collides(hides, x, y, r = 13) {
  return hides.some((h) =>
    Math.abs(x - h.x) < h.w / 2 + r && Math.abs(y - h.y) < h.h / 2 + r);
}
// Is the player in a warden's cone, with cover taken into account?
export function inCone(warden, x, y, hides) {
  const dx = x - warden.x, dy = y - warden.y;
  const dist = Math.hypot(dx, dy);
  if (dist > warden.coneReach) return 0;
  let diff = Math.atan2(dy, dx) - warden.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (Math.abs(diff) > warden.coneHalf) return 0;
  if (!lineOfSightClear(hides, warden.x, warden.y, x, y)) return 0;
  // Closer and more central = seen faster. 0..1 exposure.
  return (1 - dist / warden.coneReach) * (1 - Math.abs(diff) / warden.coneHalf * 0.5);
}
