// Campaign data: 40 bell-yards x 4 sun-hours = 160 levels, summed
// by tools/verify.mjs from these tables, never typed twice.
export const SUN_HOURS = [
  { name: 'First Light', echoDelay: 3.5, coneScale: 1.0, pace: 1.0, shadowSweep: 26 },
  { name: 'High Bell', echoDelay: 3.0, coneScale: 1.08, pace: 1.12, shadowSweep: 22 },
  { name: 'Long Shadow', echoDelay: 2.6, coneScale: 1.16, pace: 1.24, shadowSweep: 18 },
  { name: 'Last Bell', echoDelay: 2.2, coneScale: 1.25, pace: 1.38, shadowSweep: 14 },
];
export const DISTRICTS = [
  'Sluice Gardens', 'Canal Steps', 'Hedge Rows', 'Crate Yards',
  'Alcove Courts', 'Bell Foundry', 'Aqueduct Shade', 'Market Roofs',
  'Floodgate Walks', 'The Long Gate',
];
const YARD_WORDS = [
  'First Sluice', 'Canal Bend', 'Hedge Gate', 'Crate Alley',
  'Alcove Row', 'Foundry Yard', 'Aqueduct Arch', 'Roof Market',
  'Floodgate Walk', 'Long Gate Yard',
];
// Eleven warden kinds, each with one rule the player can learn.
export const WARDEN_KINDS = [
  { kind: 'Patroller', rule: 'loops a fixed route, turns on a countdown' },
  { kind: 'Listener', rule: 'hears echoes twice as far as she sees' },
  { kind: 'Lantern', rule: 'sweeps a wide bright cone, slow to turn' },
  { kind: 'Sweeper', rule: 'turns fast, cone short and narrow' },
  { kind: 'Bellkeeper', rule: 'reaches an echo before it fades' },
  { kind: 'Dozer', rule: 'dozes; only a loud echo wakes him' },
  { kind: 'Watcher', rule: 'never moves her cone; time her blink' },
  { kind: 'Searcher', rule: 'search interest decays slowest of all' },
  { kind: 'Shadowreader', rule: 'watches the shadow edge, not the yard' },
  { kind: 'Gatewarden', rule: 'guards the exit gate itself, faces inward' },
  { kind: 'Captain', rule: 'hears farthest, searches longest, turns first' },
];
export const WARDEN_NAMES = [
  'Sorrel Vane', 'Bram Holt', 'Tove Lind', 'Ansel Marr', 'Mireille Quist',
  'Pell Audo', 'Runa Skar', 'Osric Fen', 'Vale Corin', 'Ines Dauro',
  'Hollis Brandt', 'Sef Arlo', 'Maren Ilk', 'Tomas Rey', 'Odile Vask',
];
// Six priced tools; every one carries a named loss, not just a cost.
export const TOOLS = [
  { key: '1', name: 'Pebble', price: 18, loss: 'search +2s where it lands' },
  { key: '2', name: 'Muffle wraps', price: 26, loss: '8s silent, but crouch speed' },
  { key: '3', name: 'Wind chime', price: 34, loss: 'three echoes; ring 3 heard by all' },
  { key: '4', name: 'Dust veil', price: 41, loss: 'breaks a cone 2s; glitter echo at 1s' },
  { key: '5', name: 'Borrowed sandals', price: 52, loss: '5s silent sprint, then one loud squeak' },
  { key: '6', name: 'Meridian key', price: 63, loss: 'opens side gate; its bell tolls once' },
];
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
// One yard at one sun-hour. Deterministic: same level, same yard,
// every run, so the bot and the player face the identical board.
export function buildLevel(index) {
  const yard = Math.floor(index / 4), hour = index % 4;
  const rnd = seeded(9100 + yard * 131 + hour * 17);
  const district = DISTRICTS[Math.floor(yard / 4)];
  const wardenCount = 3 + Math.floor(yard / 8) + (hour === 3 ? 1 : 0);
  const wardens = [];
  for (let i = 0; i < wardenCount; i++) {
    const kind = WARDEN_KINDS[(yard + i * 3 + hour) % WARDEN_KINDS.length];
    wardens.push({
      name: WARDEN_NAMES[(yard * 2 + i * 3) % WARDEN_NAMES.length],
      kind: kind.kind, rule: kind.rule,
      x: 180 + rnd() * 640, y: 150 + rnd() * 300,
      angle: rnd() * Math.PI * 2,
      turnEvery: 2.4 + rnd() * 3.2,
      coneReach: (150 + rnd() * 70) * SUN_HOURS[hour].coneScale,
      coneHalf: 0.42 + rnd() * 0.22,
      hearRadius: kind.kind === 'Listener' || kind.kind === 'Captain' ? 260 : 150,
      searchDecay: kind.kind === 'Searcher' || kind.kind === 'Captain' ? 4.5 : 8,
    });
  }
  const hides = [];
  const hideKinds = ['crate', 'hedge', 'alcove', 'barrel', 'arch'];
  const hideCount = 7 + Math.floor(rnd() * 5);
  for (let i = 0; i < hideCount; i++) {
    hides.push({
      kind: hideKinds[i % hideKinds.length],
      x: 90 + rnd() * 760, y: 130 + rnd() * 330,
      w: 46 + rnd() * 40, h: 34 + rnd() * 30,
    });
  }
  return {
    index, number: index + 1, yard, hour,
    name: `${YARD_WORDS[yard % 10]} ${Math.floor(yard / 10) + 1}`,
    district, sunHour: SUN_HOURS[hour],
    bellValue: 320 + yard * 14 + hour * 45,
    purse: 96 + Math.floor(rnd() * 60),
    medalValue: 45 + hour * 15,
    wardens, hides,
    bell: { x: 512, y: 168 },
    start: { x: 96, y: 452 },
    exitGate: { x: 928, y: 300 },
    shadowAngle: -0.62 + hour * 0.18,
    shadowWidth: 150 - hour * 14,
  };
}
export const LEVELS = Array.from({ length: 160 }, (_, i) => buildLevel(i));
export function campaignTotals() {
  return {
    yards: 40, hours: 4, levels: LEVELS.length,
    medals: LEVELS.length * 3, districts: DISTRICTS.length,
    kinds: WARDEN_KINDS.length, tools: TOOLS.length,
    shifts: LEVELS.reduce((n, l) => n + l.wardens.length, 0),
    hides: LEVELS.reduce((n, l) => n + l.hides.length, 0),
    bellTotal: LEVELS.reduce((n, l) => n + l.bellValue, 0),
  };
}
