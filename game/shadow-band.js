// The shadow band: one great aqueduct shadow sweeping the yard.
// Inside it you are unseen even inside a vision cone, but the
// band moves and its edge leaves you on a visible countdown.
export class ShadowBand {
  constructor(level) {
    this.angle = level.shadowAngle;
    this.width = level.shadowWidth;
    this.sweepSeconds = level.sunHour.shadowSweep;
    this.phase = 0.42; // starts covering the bell approach
  }
  // Band centre offset along its normal, sweeping wall to wall.
  centreAt(t) {
    const span = 1150;
    const cycle = (t / this.sweepSeconds + this.phase) % 2;
    const tri = cycle < 1 ? cycle : 2 - cycle;
    return -span / 2 + tri * span;
  }
  distanceToBand(x, y, t) {
    const nx = Math.cos(this.angle), ny = Math.sin(this.angle);
    const d = (x - 512) * nx + (y - 320) * ny;
    return Math.abs(d - this.centreAt(t));
  }
  contains(x, y, t) {
    return this.distanceToBand(x, y, t) <= this.width / 2;
  }
  // Seconds until the edge leaves a still player at (x, y).
  // Concrete feedback: "shadow leaves you in 6.0s", never abstract.
  leavesIn(x, y, t) {
    if (!this.contains(x, y, t)) return 0;
    const speed = 1150 / this.sweepSeconds;
    const margin = this.width / 2 - this.distanceToBand(x, y, t);
    return margin / speed;
  }
  // The two long edges, for drawing the band as a polygon.
  polygon(t, w = 1024, h = 640) {
    const nx = Math.cos(this.angle), ny = Math.sin(this.angle);
    const px = -ny, py = nx, c = this.centreAt(t), half = this.width / 2;
    const corners = [];
    for (const s of [-half, half]) {
      for (const along of [-900, 900]) {
        corners.push([
          512 + nx * (c + s) + px * along,
          320 + ny * (c + s) + py * along,
        ]);
      }
    }
    return [corners[0], corners[1], corners[3], corners[2]];
  }
}
