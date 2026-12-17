// Scene drawing: the bell-yard itself, frame-filling.
// Reading order in two seconds: YOU -> BELL $500 -> EXIT GATE,
// with the shadow band as the safe road and cones you can read.
export const INK = '#1d2733', PAPER = '#fffaf0', CREAM = '#f2e7cd';
export const TEAL = '#14666b', SHADOW = 'rgba(33,64,86,0.55)';
export const AMBER = 'rgba(245,166,35,0.52)', RED = '#c73e2e';
export const GOLD = '#d9a441', HEDGE = '#3e7d4e', STONE = '#d8c9a3';

export function drawFigure(ctx, x, y, coat, hat, label, sub) {
  ctx.fillStyle = 'rgba(90,75,50,0.35)';
  ctx.beginPath(); ctx.ellipse(x, y + 34, 24, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = coat; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x - 17, y - 12, 34, 46, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = GOLD; ctx.fillRect(x - 17, y + 14, 34, 7);
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath(); ctx.arc(x, y - 24, 14, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.roundRect(x - 21, y - 44, 42, 14, 6); ctx.fill(); ctx.stroke();
  if (label) pill(ctx, x, y - 62, label, 15);
  if (sub) pill(ctx, x, y + 52, sub, 13);
}
export function pill(ctx, cx, cy, text, size = 15, bg = PAPER, fg = INK) {
  ctx.font = `bold ${size}px sans-serif`;
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - size * 0.85, w, size * 1.7, size * 0.85);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
}
export function drawCone(ctx, w) {
  ctx.fillStyle = w.detection >= 70 ? 'rgba(199,62,46,0.55)' : AMBER;
  ctx.strokeStyle = w.detection >= 70 ? RED : '#b97a12';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(w.x, w.y);
  ctx.arc(w.x, w.y, w.coneReach, w.angle - w.coneHalf, w.angle + w.coneHalf);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}
export function drawCoverProp(ctx, h) {
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  if (h.kind === 'hedge') {
    ctx.fillStyle = HEDGE;
    ctx.beginPath(); ctx.roundRect(h.x - h.w / 2, h.y - h.h / 2, h.w, h.h, 14);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#57a06a';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(h.x - h.w / 2 + 10 + (i * 37) % Math.max(20, h.w - 16),
        h.y - h.h / 2 + 9 + (i * 23) % Math.max(14, h.h - 14), 7, 0, 7);
      ctx.fill();
    }
  } else if (h.kind === 'alcove' || h.kind === 'arch') {
    ctx.fillStyle = '#b8a888';
    ctx.beginPath(); ctx.roundRect(h.x - h.w / 2, h.y - h.h / 2, h.w, h.h, 6);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5d5340';
    ctx.beginPath();
    ctx.arc(h.x, h.y + h.h / 2, h.w * 0.3, Math.PI, 0);
    ctx.lineTo(h.x + h.w * 0.3, h.y + h.h / 2);
    ctx.lineTo(h.x - h.w * 0.3, h.y + h.h / 2);
    ctx.closePath(); ctx.fill();
  } else { // crate / barrel
    ctx.fillStyle = h.kind === 'barrel' ? '#8a5a33' : '#c08b4e';
    ctx.beginPath(); ctx.roundRect(h.x - h.w / 2, h.y - h.h / 2, h.w, h.h, 5);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#7a5326'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(h.x - h.w / 2, h.y - h.h / 2); ctx.lineTo(h.x + h.w / 2, h.y + h.h / 2);
    ctx.moveTo(h.x + h.w / 2, h.y - h.h / 2); ctx.lineTo(h.x - h.w / 2, h.y + h.h / 2);
    ctx.stroke();
  }
}
export function drawExitGate(ctx, gate, open) {
  const { x, y } = gate;
  ctx.fillStyle = open ? '#ffe9a8' : '#9db8ad';
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(x - 44, y - 86, 88, 172, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6e4f2a';
  ctx.fillRect(x - 40, y - 82, 34, 164); ctx.fillRect(x + 6, y - 82, 34, 164);
  ctx.strokeRect(x - 40, y - 82, 34, 164); ctx.strokeRect(x + 6, y - 82, 34, 164);
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(x - 8, y, 6, 0, 7); ctx.arc(x + 8, y, 6, 0, 7); ctx.fill();
  pill(ctx, x, y - 108, open ? 'EXIT GATE — OPEN' : 'EXIT GATE', 17,
    open ? '#ffe9a8' : PAPER);
  ctx.fillStyle = TEAL; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('leave unseen', x, y + 104);
}
export function drawBell(ctx, bell, value, taken) {
  ctx.fillStyle = STONE; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(bell.x - 34, bell.y + 16, 68, 30, 6);
  ctx.fill(); ctx.stroke();
  if (!taken) {
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.moveTo(bell.x, bell.y - 40);
    ctx.quadraticCurveTo(bell.x + 30, bell.y - 34, bell.x + 26, bell.y + 12);
    ctx.lineTo(bell.x - 26, bell.y + 12);
    ctx.quadraticCurveTo(bell.x - 30, bell.y - 34, bell.x, bell.y - 40);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(bell.x, bell.y + 18, 8, 0, 7); ctx.fill(); ctx.stroke();
  }
  pill(ctx, bell.x, bell.y - 62, taken ? 'BELL TAKEN' : `1 · STEAL THE $${value} BELL`, 16,
    taken ? PAPER : '#ffe9a8');
}
export function drawRoute(ctx, player, bell, gate, bellTaken) {
  ctx.strokeStyle = TEAL; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(player.x, player.y);
  if (!bellTaken) ctx.lineTo(bell.x, bell.y + 30);
  ctx.lineTo(gate.x - 50, gate.y);
  ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = TEAL;
  const ax = gate.x - 62, ay = gate.y;
  ctx.beginPath(); ctx.moveTo(ax + 18, ay); ctx.lineTo(ax, ay - 10);
  ctx.lineTo(ax, ay + 10); ctx.closePath(); ctx.fill();
}
export function drawYard(ctx, level, state) {
  const dark = level.hour === 3;
  ctx.fillStyle = dark ? '#39415e' : CREAM;
  ctx.fillRect(0, 0, 1024, 640);
  // Stone paths: start -> bell -> gate, worn pale.
  ctx.strokeStyle = dark ? '#4c567a' : '#e6d9b8'; ctx.lineWidth = 74;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(level.start.x, level.start.y);
  ctx.quadraticCurveTo(330, 470, level.bell.x, level.bell.y + 60);
  ctx.quadraticCurveTo(720, 300, level.exitGate.x, level.exitGate.y);
  ctx.stroke();
  // Canal along the bottom: pebble it and she hunts the wrong bank.
  ctx.fillStyle = '#7fb3b0'; ctx.fillRect(0, 556, 1024, 84);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 556); ctx.lineTo(1024, 556); ctx.stroke();
  ctx.fillStyle = INK; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('canal — a pebble here pulls her to the wrong bank', 16, 584);
  // Shadow band under figures, over floor.
  ctx.fillStyle = SHADOW;
  ctx.beginPath();
  state.shadowPolygon.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#9fd8e8'; ctx.lineWidth = 3; ctx.setLineDash([12, 8]);
  ctx.stroke(); ctx.setLineDash([]);
  for (const h of level.hides) drawCoverProp(ctx, h);
  for (const w of state.wardens) drawCone(ctx, w);
  drawRoute(ctx, state.player, level.bell, level.exitGate, state.bellTaken);
  drawBell(ctx, level.bell, level.bellValue, state.bellTaken);
  drawExitGate(ctx, level.exitGate, state.bellTaken);
  // Echo ghost: where your footsteps will knock.
  if (state.echoGhost) {
    ctx.globalAlpha = 0.55;
    drawFigure(ctx, state.echoGhost.x, state.echoGhost.y, '#7d99a8', '#5d7d8c',
      `your echo knocks here in ${state.echoGhost.inSeconds.toFixed(1)}s`);
    ctx.globalAlpha = 1;
  }
  for (const k of state.knocks || []) {
    ctx.strokeStyle = RED; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(k.x, k.y, 14 + k.age * 42, 0, 7); ctx.stroke();
    pill(ctx, k.x, k.y - 34, 'KNOCK — she answers this, not you', 13, '#ffd9d2');
  }
  const coats = ['#c73e2e', '#14666b', '#5b4a8a', '#8a5a33', '#33526e', '#7a2e4f'];
  state.wardens.forEach((w, i) => {
    drawFigure(ctx, w.x, w.y, coats[i % coats.length], INK,
      `${w.name.split(' ')[0]} · ${w.kind}`, w.stateLine());
  });
  drawFigure(ctx, state.player.x, state.player.y, '#f2b134', TEAL,
    state.bellTaken ? 'YOU — bell in hand, run the shadow' : 'YOU',
    state.playerSub || '');
  pill(ctx, 512, 96,
    `SHADOW BAND — unseen inside it · leaves you in ${state.shadowLeavesIn.toFixed(1)}s`,
    16, '#cfe8ef');
}
