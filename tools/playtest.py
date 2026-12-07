"""Plays Stitchwork Cup through its real inputs in headless Chromium and reports what happened.

Usage: python3 tools/playtest.py [--seconds 40] [--shot out.png]
It clicks KICK OFF on the title, then for the given time runs right with D (sprinting at times), clicks to pass
toward teammates ahead, presses F to shoot near goal and E to press, and prints the score, clock, stitches woven
and any page error. Exit code 1 on a page error or when no pass ever stitched.
"""
import argparse, os, subprocess, sys, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATE = """() => { const m = window.__stitchwork.match; if (!m) return null;
  return { phase: m.phase, half: m.half, clock: Math.round(m.clock), score: [m.teams[0].score, m.teams[1].score],
    stitches: m.ledger[0].stitches, longest: m.ledger[0].longest, shots: m.ledger[0].shots, passes: m.ledger[0].passes,
    thread: m.thread.stitches, threadSide: m.thread.side, sel: m.selected && m.selected.name, hasBall: m.ball.owner === m.selected,
    tackles: m.ledger[0].tackles, missed: m.ledger[0].tacklesMissed }; }"""


OPEN_MATE = """() => { const a = window.__stitchwork, m = a.match, me = m.selected; if (!me) return null;
  const opp = m.teams[1].players; let best = null, bs = -1e9;
  for (const p of m.teams[0].players) { if (p === me || p.isKeeper) continue;
    const d = Math.hypot(p.x - me.x, p.y - me.y); if (d < 6 || d > 25) continue;
    let room = 99; for (const o of opp) room = Math.min(room, Math.hypot(o.x - p.x, o.y - p.y));
    const sc = room - d * 0.1; if (sc > bs) { bs = sc; best = p; } }
  return best ? a.screenOf(best.x, best.y) : null; }"""
AIM_GOAL = """() => { const a = window.__stitchwork, m = a.match; const gx = m.half === 1 ? 105 : 0; return a.screenOf(gx, 32); }"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--seconds', type=float, default=40)
    ap.add_argument('--port', type=int, default=8792)
    ap.add_argument('--shot', default='')
    a = ap.parse_args()
    srv = subprocess.Popen(['node', 'serve.ts', '--port', str(a.port)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.2)
    errors = []
    try:
        with sync_playwright() as p:
            b = p.chromium.launch()
            pg = b.new_page(viewport={'width': 1024, 'height': 640})
            pg.on('pageerror', lambda e: errors.append(str(e)))
            pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            pg.goto(f'http://localhost:{a.port}/')
            pg.wait_for_timeout(800)
            pg.mouse.click(662, 548)  # KICK OFF
            pg.wait_for_timeout(1500)
            print('after kick-off:', pg.evaluate(STATE))
            t0 = time.time()
            step = 0
            while time.time() - t0 < a.seconds:
                st = pg.evaluate(STATE)
                if st is None:
                    break
                if st['phase'] in ('halftime', 'fulltime'):
                    pg.keyboard.press('Enter')
                step += 1
                pg.keyboard.down('KeyD')
                if step % 4 == 0:
                    pg.keyboard.down('ShiftLeft')
                pg.wait_for_timeout(350)
                pg.keyboard.up('ShiftLeft')
                if st['hasBall']:
                    if st['thread'] >= 3 or step % 9 == 0:
                        goal = pg.evaluate(AIM_GOAL)
                        pg.mouse.move(goal['x'], goal['y'])
                        pg.keyboard.press('KeyF')
                    else:
                        mate = pg.evaluate(OPEN_MATE)
                        if mate:
                            pg.mouse.click(mate['x'], mate['y'])
                else:
                    pg.keyboard.press('KeyE')
                    if step % 6 == 0:
                        pg.keyboard.press('KeyQ')
                pg.keyboard.up('KeyD')
                pg.wait_for_timeout(150)
            final = pg.evaluate(STATE)
            print('after play:', final)
            if a.shot:
                pg.screenshot(path=a.shot)
            b.close()
    finally:
        srv.terminate()
    for e in errors:
        print('PAGE ERROR:', e)
    ok = not errors and final and final['passes'] > 0
    print('PLAYTEST', 'PASS' if ok else 'FAIL')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
