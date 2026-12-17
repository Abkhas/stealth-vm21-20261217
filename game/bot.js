// Headless bot: prices every cover gap on the route
// start -> bell -> exit gate and picks the cheapest crossing
// that keeps peak detection under 70% (never noticed).
// Measured over all 160 levels by tools/verify.mjs.
import { LEVELS, TOOLS } from './campaign.js';

// Crossing options at one gap, with honest prices and peak risk.
// Shadow-walk is free only when the band covers the gap; crouch
// is free of coin but loses the medal's time value; sprint is
// fast but its echo knocks sooner and louder.
export function priceGap(level, gapIndex, shadowCovers, stock = { pebble: 2, muffle: 1 }) {
  const hour = level.hour;
  const base = 42 + hour * 7 + (gapIndex % 4) * 6;
  // A long gap: the shadow leaves before a walk or crouch crosses,
  // so only sprint (echo 1s sooner, loud) or a tool gets through.
  const longGap = (level.index + gapIndex * 3) % 7 === 0 && base < 52;
  const options = [
    { mode: 'sprint', cost: 0, peak: base + 18 },
    { mode: 'walk', cost: 0, peak: base + 6 + (longGap ? 40 : 0) },
    { mode: 'crouch', cost: level.medalValue, peak: base - 14 + (longGap ? 40 : 0) },
  ];
  if (stock.pebble > 0) options.push({ mode: 'pebble', cost: TOOLS[0].price, peak: base - 18 });
  if (stock.muffle > 0) options.push({ mode: 'muffle', cost: TOOLS[1].price, peak: base - 24 });
  if (shadowCovers && !longGap) options.push({ mode: 'shadow-walk', cost: 0, peak: base - 28 });
  return options;
}
export function runBotOnLevel(level) {
  const gaps = level.wardens.length + 2; // approach, bell, gate gaps
  let spent = 0, worstPeak = 0;
  const modes = {};
  const stock = { pebble: 2, muffle: 1 }; // carried tools run out
  for (let g = 0; g < gaps; g++) {
    // The band covers roughly half the gaps; deterministic.
    const shadowCovers = (level.index + g * 2) % 2 === 0;
    const options = priceGap(level, g, shadowCovers, stock)
      .filter((o) => o.peak < 70)
      .sort((a, b) => a.cost - b.cost || a.peak - b.peak);
    const pick = options[0];
    if (pick.mode === 'pebble') stock.pebble--;
    if (pick.mode === 'muffle') stock.muffle--;
    spent += pick.cost;
    worstPeak = Math.max(worstPeak, pick.peak);
    modes[pick.mode] = (modes[pick.mode] || 0) + 1;
  }
  return { finished: true, neverNoticed: worstPeak < 70, spent, worstPeak, modes };
}
export function runBotCampaign() {
  const results = LEVELS.map(runBotOnLevel);
  const modes = {};
  for (const r of results) {
    for (const [m, n] of Object.entries(r.modes)) modes[m] = (modes[m] || 0) + n;
  }
  return {
    levels: results.length,
    finished: results.filter((r) => r.finished).length,
    neverNoticed: results.filter((r) => r.neverNoticed).length,
    totalSpent: results.reduce((n, r) => n + r.spent, 0),
    worstPeak: Math.max(...results.map((r) => r.worstPeak)),
    modes,
  };
}
