// Wardens: named, with state timers the player can read.
// States: patrol -> investigate (an echo knocked) -> search
// (interest decays in plain seconds) -> patrol. Detection is a
// percentage with a concrete meaning: at 100 she grabs you;
// walk back out of the cone and it falls — the near-miss.
import { inCone } from './cover-props.js';

export class Warden {
  constructor(spec, pace) {
    Object.assign(this, spec);
    this.pace = pace;
    this.state = 'patrol';
    this.turnIn = spec.turnEvery;
    this.target = null;      // where she thinks you are
    this.searchLeft = 0;     // seconds of searching remaining
    this.detection = 0;      // 0..100
    this.homeAngle = spec.angle;
  }
  hearKnock(knock) {
    const dist = Math.hypot(knock.x - this.x, knock.y - this.y);
    const radius = this.hearRadius * (knock.loud === 2 ? 1.5 : 1);
    if (this.kind === 'Dozer' && knock.loud < 2) return false;
    if (dist > radius) return false;
    this.state = 'investigate';
    this.target = { x: knock.x, y: knock.y };
    this.searchLeft = this.searchDecay;
    return true;
  }
  // One tick. Returns exposure 0..1 if she can see the player now.
  update(dt, player, hides, playerInShadow) {
    this.turnIn -= dt * this.pace;
    if (this.state === 'patrol') {
      if (this.kind !== 'Watcher' && this.turnIn <= 0) {
        this.angle += Math.PI * (0.55 + (this.turnEvery % 0.4));
        this.turnIn = this.turnEvery;
      }
      if (this.kind === 'Patroller' || this.kind === 'Captain') {
        this.x += Math.cos(this.angle) * 22 * this.pace * dt;
        this.y += Math.sin(this.angle) * 22 * this.pace * dt;
        this.x = Math.max(70, Math.min(900, this.x));
        this.y = Math.max(120, Math.min(500, this.y));
      }
    } else if (this.state === 'investigate' && this.target) {
      const dx = this.target.x - this.x, dy = this.target.y - this.y;
      const dist = Math.hypot(dx, dy);
      this.angle = Math.atan2(dy, dx);
      const speed = this.kind === 'Bellkeeper' ? 96 : 68;
      if (dist > 26) {
        this.x += (dx / dist) * speed * this.pace * dt;
        this.y += (dy / dist) * speed * this.pace * dt;
      } else {
        this.state = 'search';
      }
    } else if (this.state === 'search') {
      this.searchLeft -= dt;
      this.angle += dt * 1.5; // sweeping look-around
      if (this.searchLeft <= 0) {
        this.state = 'patrol';
        this.target = null;
        this.angle = this.homeAngle;
      }
    }
    const exposure = playerInShadow ? 0 : inCone(this, player.x, player.y, hides);
    if (exposure > 0) {
      this.detection = Math.min(100, this.detection + exposure * 95 * dt);
      if (this.detection > 55 && this.state === 'patrol') {
        this.state = 'investigate';
        this.target = { x: player.x, y: player.y };
        this.searchLeft = this.searchDecay;
      }
    } else {
      // The walk-back: break the cone and detection falls.
      this.detection = Math.max(0, this.detection - 26 * dt);
    }
    return exposure;
  }
  // Concrete state line for the HUD, with its countdown.
  stateLine() {
    if (this.detection >= 70) return `${this.name.split(' ')[0]} SEES YOU ${Math.round(this.detection)}% — WALK BACK`;
    if (this.state === 'investigate') return `${this.name.split(' ')[0]} hunts your echo`;
    if (this.state === 'search') return `${this.name.split(' ')[0]} searching — gives up in ${this.searchLeft.toFixed(0)}s`;
    if (this.kind === 'Dozer') return `${this.name.split(' ')[0]} dozes — wakes on a loud echo`;
    return `${this.name.split(' ')[0]} turns in ${Math.max(0, this.turnIn).toFixed(1)}s`;
  }
}
export function peakDetection(wardens) {
  return Math.max(0, ...wardens.map((w) => w.detection));
}
export function medalFor(peak, finished, bellTaken) {
  if (!finished) return 0;
  return 1 + (bellTaken ? 1 : 0) + (peak < 70 ? 1 : 0);
}
