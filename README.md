# THE SHADOW IS YOUR DOOR

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm21-20261217/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm21-20261217/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**Steal the bell, leave by the exit gate unseen — your footsteps
echo 3.5 seconds late, wardens answer the echo not you, and the
only safe road is a shadow band that will not stay.**

A top-down stealth game in the bell-yards under the aqueduct:
**40 yards x 4 sun-hours = 160 levels, 10 districts, 11 warden
kinds, 480 medals, 840 warden shifts, 1,419 hides, 6 priced
tools, $105,680 of bells** (summed from the campaign data by
`tools/verify.mjs`, never typed twice). The loop reads in two
seconds on every cover: **YOU -> 1 STEAL THE $500 BELL -> 2 EXIT
GATE**, with hedges, crates, alcoves and barrels as cover that
really blocks vision cones, and strong amber cones you can read
at a glance. Every loud step leaves an echo that knocks where
you stood: at First Light walking echoes knock after **3.5
seconds**, sprinting after **2.5 seconds** and louder, crouching
is silent but slow. Each sun-hour shortens the echo (3.5s, 3.0s,
2.6s, 2.2s at Last Bell) while cones lengthen, patrols quicken
and the shadow sweeps faster, so the same yard plays four
different ways. One great aqueduct shadow band sweeps every
yard: inside it you are unseen even inside a cone, but the edge
leaves you on a concrete countdown — "shadow leaves you in
6.0s". A warden who hears an echo investigates that empty
corner, then searches while her interest decays in plain seconds
("gives up in 12s"). Detection is concrete, never abstract:
"SEES YOU 86% — walk back!" and it falls as you break the cone;
caught at 100% loses the bell, finishing under 70% is *never
noticed* and earns the third medal.

In level 87, Alcove Courts at First Light, Sorrel the Captain
sees you at a near-miss 86% and falling: **sprint the shadow
4s** and your echo knocks 2.5s behind you, loud; **crouch
silent 11s** and lose the $60 medal; or **pebble the canal for
$18** so Sorrel hunts the wrong bank. Bram the Dozer wakes in
4.0s, Ansel the Searcher gives up in 12s, Tove the Watcher
never moves her cone off the gate path. Eleven warden kinds each
carry one learnable rule — Patrollers loop, Listeners hear
echoes twice as far, Lanterns sweep wide, Sweepers turn fast,
Bellkeepers reach an echo before it fades, Dozers wake only on
loud echoes, Watchers fix their cone, Searchers decay slowest,
Shadowreaders watch the shadow edge, Gatewardens guard the exit
itself, and Captain Sorrel Vane hears farthest. Six priced
tools each carry a loss: pebble $18 (search +2s where it lands),
muffle wraps $26 (8s silent, crouch speed), wind chime $34
(three echoes, ring 3 heard by all), dust veil $41 (breaks a
cone 2s, glitter echo at 1s), borrowed sandals $52 (5s silent
sprint, then one loud squeak), meridian key $63 (side gate, but
its bell tolls). Every level ends in a debrief — route, peak,
purse, medals — because where she thought you were is where you
were 3.5 seconds ago. A headless bot pricing sprint, shadow-walk,
walk, crouch, pebble and muffle at every cover gap on the
start -> bell -> gate route, with carried tools running out,
finishes **all 160 levels never noticed**, spends $12,848 across
the campaign and never peaks above 69% — measured, not claimed.

Play: WASD or arrows move, Shift sprint, C crouch, 1–6 tools,
Space pause, G yard almanac, T next level, R retry. Serve the
folder and open `game/index.html` in a desktop browser; no
network, no build. Verify counts, echo, shadow, cover and the
bot campaign with `node tools/verify.mjs` (27 checks); re-render
the screenshots with `python3 tools/render-screenshots.py`.
