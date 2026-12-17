// The echo: every loud step knocks where you stood, seconds late.
// Wardens answer the knock, not you. Crouching leaves no echo.
export class EchoQueue {
  constructor(delaySeconds) {
    this.delay = delaySeconds;
    this.pending = []; // {x, y, loud, at}
    this.knocks = [];  // {x, y, loud, age} rings the player can see
  }
  // mode: 'walk' delay as set, 'sprint' 1s sooner and louder,
  // 'crouch' silent. Returns the knock time or null.
  step(x, y, mode, now) {
    if (mode === 'crouch') return null;
    const sooner = mode === 'sprint' ? 1.0 : 0;
    const at = now + Math.max(0.6, this.delay - sooner);
    this.pending.push({ x, y, loud: mode === 'sprint' ? 2 : 1, at });
    return at;
  }
  // Advance time; returns knocks that landed this tick.
  update(now, dt) {
    const landed = [];
    this.pending = this.pending.filter((p) => {
      if (p.at <= now) { landed.push(p); this.knocks.push({ ...p, age: 0 }); return false; }
      return true;
    });
    for (const k of this.knocks) k.age += dt;
    this.knocks = this.knocks.filter((k) => k.age < 1.6);
    return landed;
  }
  // Seconds until the next knock, for the HUD countdown.
  nextKnockIn(now) {
    if (!this.pending.length) return null;
    return Math.max(0, Math.min(...this.pending.map((p) => p.at)) - now);
  }
}
export function echoDelayForHour(hour) {
  return [3.5, 3.0, 2.6, 2.2][hour];
}
