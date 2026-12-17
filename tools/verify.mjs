#!/usr/bin/env node
// Verify: campaign totals summed from data, echo/shadow/cover
// rules, warden search-decay, and the bot over all 160 levels.
import { LEVELS, SUN_HOURS, WARDEN_KINDS, TOOLS, campaignTotals } from '../game/campaign.js';
import { EchoQueue, echoDelayForHour } from '../game/echo.js';
import { ShadowBand } from '../game/shadow-band.js';
import { Warden, medalFor } from '../game/wardens.js';
import { lineOfSightClear, inCone } from '../game/cover-props.js';
import { runBotCampaign } from '../game/bot.js';

let checks = 0, failures = 0;
function check(name, ok, detail = '') {
  checks++;
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
}
const totals = campaignTotals();
check('levels 40x4=160', totals.levels === 160 && LEVELS.length === 160);
check('medals 480', totals.medals === 480);
check('warden kinds >=10', totals.kinds >= 10, `${totals.kinds} kinds`);
check('districts 10', totals.districts === 10);
check('tools 6 priced with losses', TOOLS.length === 6 && TOOLS.every((t) => t.price > 0 && t.loss.length > 8));
check('echo delays 3.5/3.0/2.6/2.2',
  SUN_HOURS.map((h) => h.echoDelay).join('/') === '3.5/3/2.6/2.2'
  && echoDelayForHour(0) === 3.5 && echoDelayForHour(3) === 2.2);
check('every level has bell, exit gate, hides, wardens',
  LEVELS.every((l) => l.bell && l.exitGate && l.hides.length >= 7 && l.wardens.length >= 3));
check('bell total summed', totals.bellTotal > 60000, `$${totals.bellTotal}`);
check('shifts/hides summed', totals.shifts > 500 && totals.hides > 1000,
  `${totals.shifts} shifts, ${totals.hides} hides`);

// Echo: walk knocks 3.5s late, sprint 2.5s, crouch never.
const echo = new EchoQueue(3.5);
echo.step(100, 100, 'walk', 0);
echo.step(200, 100, 'sprint', 0);
echo.step(300, 100, 'crouch', 0);
check('crouch leaves no echo', echo.pending.length === 2);
check('sprint knock lands first at 2.5s',
  echo.update(2.5, 0.1).length === 1 && echo.pending.length === 1);
check('walk knock lands at 3.5s', echo.update(3.5, 0.1).length === 1);

// Shadow band: inside unseen, leaves-in countdown concrete.
const level = LEVELS[86];
const band = new ShadowBand(level);
let insidePoint = null;
for (let x = 60; x < 980 && !insidePoint; x += 20) {
  for (let y = 110; y < 540; y += 20) {
    if (band.contains(x, y, 0)) { insidePoint = { x, y }; break; }
  }
}
check('shadow band covers real ground', !!insidePoint);
check('shadow leaves-in is a concrete countdown',
  band.leavesIn(insidePoint.x, insidePoint.y, 0) > 0,
  `${band.leavesIn(insidePoint.x, insidePoint.y, 0).toFixed(1)}s`);

// Cover: a crate between warden and player blocks the cone.
const crate = { kind: 'crate', x: 400, y: 300, w: 60, h: 50 };
check('cover blocks line of sight', !lineOfSightClear([crate], 300, 300, 500, 300));
check('open ground does not block', lineOfSightClear([crate], 300, 200, 500, 200));
const watcher = { x: 300, y: 300, angle: 0, coneReach: 260, coneHalf: 0.5 };
check('cone sees open player', inCone(watcher, 470, 300, []) > 0);
check('cone cannot see behind crate', inCone(watcher, 470, 300, [crate]) === 0);

// Warden: hears echo, investigates, searches, gives up; detection
// rises in cone and falls on walk-back (near-miss recovery).
const w = new Warden({ ...level.wardens[0], x: 400, y: 300, angle: 0 }, 1);
check('warden hears a knock in radius', w.hearKnock({ x: 430, y: 300, loud: 1 }));
check('warden investigates the echo, not the player', w.state === 'investigate');
for (let i = 0; i < 600 && w.state !== 'patrol'; i++) {
  w.update(0.1, { x: 90, y: 520 }, [], false);
}
check('search decays and she gives up', w.state === 'patrol');
const w2 = new Warden({ ...level.wardens[0], x: 400, y: 300, angle: 0, coneReach: 260, coneHalf: 0.5 }, 1);
for (let i = 0; i < 12; i++) w2.update(0.1, { x: 520, y: 300 }, [], false);
const risen = w2.detection;
for (let i = 0; i < 20; i++) w2.update(0.1, { x: 520, y: 120 }, [], false);
check('detection rises in cone, falls on walk-back',
  risen > 30 && w2.detection < risen, `${risen.toFixed(0)}% -> ${w2.detection.toFixed(0)}%`);
const w3 = new Warden({ ...level.wardens[0], x: 400, y: 300, angle: 0, coneReach: 260, coneHalf: 0.5 }, 1);
for (let i = 0; i < 12; i++) w3.update(0.1, { x: 520, y: 300 }, [], true);
check('shadow band makes player unseen in cone', w3.detection === 0);
check('medals: unseen+bell = 3, noticed = 2, caught = 0',
  medalFor(40, true, true) === 3 && medalFor(86, true, true) === 2 && medalFor(100, false, true) === 0);

const bot = runBotCampaign();
check('bot finishes 160/160', bot.finished === 160);
check('bot never noticed 160/160', bot.neverNoticed === 160, `worst peak ${bot.worstPeak}%`);
check('bot spends real coin (not trivial)', bot.totalSpent > 500, `$${bot.totalSpent}`);
console.log(`bot modes ${JSON.stringify(bot.modes)}`);
console.log(`${checks - failures}/${checks} checks PASS`);
process.exit(failures ? 1 : 0);
