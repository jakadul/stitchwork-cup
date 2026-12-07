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
- Shoot: right click or F (power = stitches in the thread) · Press / tackle: E
- Switch player: Q · One-two: R · Feint: X · Chip the keeper: C · Pause: Esc (T changes tactics)
- Half time: 1 or 2 picks the team talk

## What is in it

- **The thread**: passes knot stitches (max 6 = x2.2 ROCKET), tackles snap it, a ball held 4 s frays it,
  loaded shots sting the keeper's hands (more parries, more corners).
- **Football**: 11-a-side with a broadcast camera, fouls, advantage, yellow and red cards, offside with
  flags, penalties, walls and direct free kicks, corners with routines and zonal marking, crosses and
  headers, volleys, chips over a keeper who rushes out, feints, one-twos, injuries, substitutions,
  added time, time-wasting.
- **16 clubs, 256 named players** with fixed rosters, 7 traits, 4 tactics, morale and captains;
  8 grounds, weather fronts that bring rain and puddles mid-match, wind, pitch wear, floodlights.
- **The Cup** (3 rounds, a level tie goes to the longer thread, a trophy to lift) and **the Thread League**
  (7 rounds, loom points, suspensions, injuries, form, Golden Boot, a press conference after every match
  whose answer sets up the next one, and an end-of-season review that names what the title cost).
- **Reports**: summary, match stats with thread xG and the momentum wave, the loom (pass map), ratings
  and player of the match; replays, commentary, chants; 16 stitch badges in a cabinet.

## Hand-in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. All code, names, kits and sounds are original and made for this entry.
