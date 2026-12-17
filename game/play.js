// Play loop: WASD/arrows move, Shift sprint (echo sooner+loud),
// C crouch (silent, slow), 1-6 priced tools, Space pause,
// G almanac, T next level, R retry. Steal the bell, leave by
// the exit gate unseen; caught at 100% loses the bell.
import { LEVELS, TOOLS, campaignTotals } from './campaign.js';
import { EchoQueue } from './echo.js';
import { ShadowBand } from './shadow-band.js';
import { Warden, peakDetection, medalFor } from './wardens.js';
import { collides } from './cover-props.js';
import { drawYard, pill, INK, PAPER, TEAL, RED, GOLD } from './scene.js';
import { runBotCampaign } from './bot.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let levelIndex = 86; // level 87, the cover yard
let state = null;
const keys = new Set();
addEventListener('keydown', (e) => {
  keys.add(e.key.toLowerCase());
  if (e.key === ' ') { state.paused = !state.paused; e.preventDefault(); }
  if (e.key.toLowerCase() === 'r') startLevel(levelIndex);
  if (e.key.toLowerCase() === 't') startLevel((levelIndex + 1) % 160);
  if (e.key.toLowerCase() === 'g') state.showAlmanac = !state.showAlmanac;
  const tool = TOOLS.find((t) => t.key === e.key);
  if (tool) useTool(tool);
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

function startLevel(i) {
  levelIndex = i;
  const level = LEVELS[i];
  state = {
    level, t: 0, paused: false, showAlmanac: false, over: null,
    player: { ...level.start }, bellTaken: false,
    purse: level.purse, spent: 0, peak: 0, stepTimer: 0,
    wardens: level.wardens.map((w) => new Warden(w, level.sunHour.pace)),
    echo: new EchoQueue(level.sunHour.echoDelay),
    shadow: new ShadowBand(level),
    silentUntil: 0, veilUntil: 0, trail: [{ ...level.start }],
    message: `Steal the $${level.bellValue} bell, leave by the exit gate unseen.`,
  };
}
function useTool(tool) {
  if (!state || state.over || state.purse < tool.price) return;
  state.purse -= tool.price; state.spent += tool.price;
  const p = state.player, now = state.t;
  if (tool.name === 'Pebble') {
    const knock = { x: p.x + 190, y: 590, loud: 2 };
    state.wardens.forEach((w) => w.hearKnock(knock));
    state.message = 'Pebble in the canal — she hunts the wrong bank (+2s search there).';
  } else if (tool.name === 'Muffle wraps') {
    state.silentUntil = now + 8;
    state.message = 'Muffle wraps: 8s silent, but crouch speed.';
  } else if (tool.name === 'Wind chime') {
    for (let i = 0; i < 3; i++) {
      state.echo.pending.push({ x: p.x - 140 + i * 60, y: p.y - 90, loud: 2, at: now + i });
    }
    state.message = 'Wind chime: three echoes — ring 3 is heard by everyone.';
  } else if (tool.name === 'Dust veil') {
    state.veilUntil = now + 2;
    state.echo.pending.push({ x: p.x, y: p.y, loud: 1, at: now + 1 });
    state.message = 'Dust veil breaks the cone for 2s; glitter echo at 1s.';
  } else if (tool.name === 'Borrowed sandals') {
    state.silentUntil = now + 5; state.squeakAt = now + 5;
    state.message = 'Borrowed sandals: 5s silent sprint, then one loud squeak.';
  } else if (tool.name === 'Meridian key') {
    state.bellTaken = state.bellTaken || false;
    state.message = 'Meridian key: side gate open — but its bell tolls once.';
    state.wardens.forEach((w) => w.hearKnock({ x: state.level.exitGate.x, y: state.level.exitGate.y, loud: 2 }));
  }
}
function tick(dt) {
  const s = state, level = s.level;
  if (s.paused || s.over) return;
  s.t += dt;
  const sprint = keys.has('shift'), crouch = keys.has('c');
  const speed = crouch ? 62 : sprint ? 235 : 142;
  let dx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  let dy = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
  const len = Math.hypot(dx, dy) || 1;
  if (dx || dy) {
    const nx = s.player.x + (dx / len) * speed * dt;
    const ny = s.player.y + (dy / len) * speed * dt;
    if (!collides(level.hides, nx, ny)) { s.player.x = nx; s.player.y = ny; }
    s.player.x = Math.max(34, Math.min(990, s.player.x));
    s.player.y = Math.max(96, Math.min(548, s.player.y));
    s.stepTimer -= dt;
    if (s.stepTimer <= 0) {
      s.stepTimer = crouch ? 0.7 : sprint ? 0.3 : 0.45;
      if (s.t > s.silentUntil) {
        s.echo.step(s.player.x, s.player.y, crouch ? 'crouch' : sprint ? 'sprint' : 'walk', s.t);
      }
      s.trail.push({ ...s.player });
    }
  }
  if (s.squeakAt && s.t >= s.squeakAt) {
    s.echo.step(s.player.x, s.player.y, 'sprint', s.t - level.sunHour.echoDelay + 0.6);
    s.squeakAt = null;
    s.message = 'The sandals squeak — loud echo, right here.';
  }
  for (const knock of s.echo.update(s.t, dt)) {
    s.wardens.forEach((w) => w.hearKnock(knock));
  }
  const inShadow = s.shadow.contains(s.player.x, s.player.y, s.t);
  for (const w of s.wardens) {
    w.update(dt, s.player, level.hides, inShadow || s.t < s.veilUntil);
  }
  s.peak = Math.max(s.peak, peakDetection(s.wardens));
  if (peakDetection(s.wardens) >= 100) {
    s.over = `CAUGHT — the $${level.bellValue} bell is hers. Walk back sooner; peak was the warning.`;
  }
  if (!s.bellTaken && Math.hypot(s.player.x - level.bell.x, s.player.y - level.bell.y) < 52) {
    s.bellTaken = true;
    s.message = `Bell in hand ($${level.bellValue}). Now the exit gate, unseen.`;
  }
  if (s.bellTaken && Math.hypot(s.player.x - level.exitGate.x, s.player.y - level.exitGate.y) < 58) {
    const medals = medalFor(s.peak, true, true);
    s.over = s.peak < 70
      ? `UNSEEN — never noticed, peak ${Math.round(s.peak)}%. ${medals} medals. T for next yard.`
      : `OUT — but noticed, peak ${Math.round(s.peak)}%. ${medals} medals. Under 70% earns the third.`;
  }
}
function drawHud() {
  const s = state, level = s.level, totals = campaignTotals();
  ctx.fillStyle = INK; ctx.fillRect(0, 0, 1024, 64);
  ctx.fillStyle = PAPER; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 27px sans-serif';
  ctx.fillText('THE SHADOW IS YOUR DOOR', 18, 32);
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`level ${level.number}/160 · ${level.district} · ${level.sunHour.name} · echo ${level.sunHour.echoDelay.toFixed(1)}s late`, 470, 32);
  const peak = Math.round(peakDetection(s.wardens));
  pill(ctx, 930, 32, peak >= 70 ? `NEAR MISS ${peak}% — WALK BACK` : `seen ${peak}% · under 70 = never noticed`,
    15, peak >= 70 ? '#ffd9d2' : PAPER, peak >= 70 ? RED : INK);
  // NEXT MOVE strip: three numbered priced options with losses.
  ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(14, 500, 996, 52, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('NEXT MOVE', 28, 518);
  ctx.font = '15px sans-serif';
  ctx.fillText(`1  Sprint the shadow 4s — echo knocks ${Math.max(0.6, level.sunHour.echoDelay - 1).toFixed(1)}s behind you, loud`, 28, 540);
  ctx.fillText(`2  Crouch silent 11s — lose the $${level.medalValue} medal, keep the bell`, 372, 540);
  ctx.fillText(`3  Pebble the canal $18 — she hunts the wrong bank`, 700, 540);
  ctx.fillStyle = INK; ctx.fillRect(0, 604, 1024, 36);
  ctx.fillStyle = PAPER; ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`40 yards x 4 sun-hours = ${totals.levels} levels · ${totals.medals} medals · ${totals.kinds} warden kinds · ${totals.shifts} shifts · purse $${s.purse} · bot 160/160 unseen`, 18, 622);
  if (s.message) pill(ctx, 512, 478, s.message, 14);
  if (s.paused) pill(ctx, 512, 320, 'PAUSED — Space to resume', 22);
  if (s.over) pill(ctx, 512, 320, s.over, 19, '#ffe9a8');
  if (s.showAlmanac) drawAlmanac(totals);
}
function drawAlmanac(totals) {
  const bot = runBotCampaign();
  ctx.fillStyle = 'rgba(29,39,51,0.94)'; ctx.fillRect(60, 80, 904, 470);
  ctx.fillStyle = PAPER; ctx.textAlign = 'left';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`YARD ALMANAC — ${totals.levels} levels, ${totals.medals} medals`, 92, 122);
  ctx.font = '16px sans-serif';
  ctx.fillText(`Bot prices every gap start -> bell -> gate: ${bot.finished}/${bot.levels} finished, ${bot.neverNoticed} never noticed, spent $${bot.totalSpent}, worst peak ${bot.worstPeak}%.`, 92, 156);
  for (let i = 0; i < 160; i++) {
    const x = 92 + (i % 20) * 42, y = 190 + Math.floor(i / 20) * 40;
    ctx.fillStyle = i === levelIndex ? GOLD : TEAL;
    ctx.beginPath(); ctx.roundRect(x, y, 34, 30, 5); ctx.fill();
    ctx.fillStyle = PAPER; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), x + 17, y + 16);
  }
  ctx.textAlign = 'left'; ctx.font = '15px sans-serif'; ctx.fillStyle = PAPER;
  ctx.fillText('Tools: ' + TOOLS.map((t) => `${t.key} ${t.name} $${t.price} (${t.loss})`).join(' · '), 92, 536);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  tick(dt);
  const s = state;
  const next = s.echo.pending[0];
  drawYard(ctx, s.level, {
    wardens: s.wardens, player: s.player, bellTaken: s.bellTaken,
    shadowPolygon: s.shadow.polygon(s.t),
    shadowLeavesIn: s.shadow.leavesIn(s.player.x, s.player.y, s.t),
    echoGhost: next ? { x: next.x, y: next.y, inSeconds: Math.max(0, next.at - s.t) } : null,
    knocks: s.echo.knocks,
    playerSub: s.shadow.contains(s.player.x, s.player.y, s.t)
      ? 'in shadow — unseen, even in a cone' : 'in the open — cones can see you',
  });
  drawHud();
  requestAnimationFrame(frame);
}
startLevel(86);
requestAnimationFrame(frame);
