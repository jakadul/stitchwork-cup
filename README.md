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
- Switch player: Q · Pause: Esc

## Hand-in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. All code, names, kits and sounds are original and made for this entry.
