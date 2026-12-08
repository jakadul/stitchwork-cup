# STITCHWORK CUP — every pass loads the shot

[![make.fun bounty](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/jakadul/stitchwork-cup/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/jakadul/stitchwork-cup/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

A soccer game for the make.fun bounty **[Make the best soccer game](https://make.fun/bounty/best-soccer-game-20261207-1600)**.

Every completed pass stitches a bright thread across the pitch. Each stitch loads your next shot:
one stitch is a soft side-foot, five stitches is a rising rocket. A tackle snaps the whole thread,
so pressing the other side's passing chain is how you defend, and sprinting to press costs breath
your legs need in the last ten minutes. Shape the move; don't chase the ball.

## Play

```
node serve.ts        # then open http://localhost:8080 in desktop Chrome
```

- Move: WASD or arrow keys · Sprint: Shift (drains breath)
- Aim: the mouse · Pass: left click or Space (to the teammate nearest the cursor)
- Shoot: right click or F (power = stitches in the thread) · Press / standing tackle: E · Slide tackle: V
- Switch player: Q · One-two: R · Feint: X · Chip the keeper: C · Switch camera (bowl / broadcast / close): G · Manual sub: B · Live tactics board: T · Pause: P / Esc
- Half time: 1 or 2 picks the team talk · Title modes: Enter Friendly, C Cup, L League, S Penalty Shootout, D Training Drills, B Badges

## What is in it

- **The thread & named moves**: passes knot stitches (max 6 = +60% loaded strike, with Gap Stitches sewing +2 against the opponent's tactical plan) classified into **8 pass types** (`PASS`, `ONE-TWO`, `THROUGH`, `SWITCH`, `WALL`, `LOFTED`, `CROSS`, `CUTBACK`) that assemble **16 named team moves** (`OUT FROM THE BACK`, `SWITCH OF PLAY`, `ONE-TWO BREAK`, `THIRD-MAN RUN`, `COUNTER-ATTACK`, `WING OVERLAP`, `PRESS BREAKER`, `TRIANGLE WEAVE`, `THROUGH THE EYE`, `CUTBACK SQUARE`, `HIGH TRAP STEAL`, `SIX-PASS FINISH`, `LONG DIAGONAL`, `OVERLOAD SWITCH`, `FIRST-TIME LAYOFF`, `KEEPER BREAKOUT`). Standing and sliding tackles snap it, a ball held 4 s frays it, and loaded shots track live 3D rise height & launch speed (`m`, `km/h`).
- **Football & pressing traps**: 11-a-side inside a full three-sided tiered stadium bowl with switchable bowl/broadcast/close camera (G), live pass travel distance & lane openness preview, real-time 2-man pressing traps and cut pass-lane shadowing, standing and sliding tackles (with turf spray and card risk from behind), fouls, advantage, yellow and red cards, offside with flags, penalties, walls and direct free kicks, throw-in pockets, corners with routines and zonal marking, crosses and headers, volleys, chips, feints, one-twos, injuries, automatic and manual substitutions (B), added time, time-wasting, and live mid-match formation/doctrine switching (T).
- **72 clubs, 1,296 named players across 4 divisions** (18-player squads: 11 starters + 7 bench) with fixed rosters, 8 regional derbies, 7 traits, **12 tactical formations**, 4 thread doctrines, morale and captains; 8 grounds, three-sided tiered stands, floodlight cones, crowd stadium flares & live decibel meter, weather fronts with rain and puddles, wind, pitch wear, diving keepers, slow-motion goal replays, and confetti.
- **Ways to play**: **4-Division Thread League** (34-matchday season, promotion/relegation, Loom bonus points, live league table inside Full Time, suspensions, injuries, form, Golden Boot, press conferences, and season review), **The Stitchwork Cup** (3-round knockout with Penalty Shootouts and trophy lift), standalone **Penalty Shootout** (S), **16 Training Drills** (D), and **48 Tactical Match Scenarios** (X).
- **Reports & commentary**: side-by-side Full Time match stats (with pass completion % and xG) + live Division table + Cup ladder, momentum wave, the loom pass map, player ratings, player of the match, **900+ live commentary lines**, chants, and 16 stitch badges.

## Hand-in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. All code, names, kits and sounds are original and made for this entry.
