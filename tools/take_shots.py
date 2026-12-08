"""Renders Stitchwork Cup's screenshot states in headless Chromium at 1024x640 and saves them to screenshots/.

Usage: python3 tools/take_shots.py [--out DIR] [--only cover,goal] [--list shots.json]
Starts `node serve.ts` itself, loads each ?shot= state from the shot list, waits for window.__shotReady,
and saves a JPEG under 256 KiB (quality steps down until it fits). Prints any console error the page raised.
"""
import argparse, json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CAP = 256 * 1024


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=os.path.join(ROOT, 'screenshots'))
    ap.add_argument('--only', default='')
    ap.add_argument('--port', type=int, default=8791)
    ap.add_argument('--list', default='shots.json')
    a = ap.parse_args()
    shots = json.load(open(os.path.join(ROOT, a.list)))
    os.makedirs(a.out, exist_ok=True)
    srv = subprocess.Popen(['node', 'serve.ts', '--port', str(a.port)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.2)
    errors = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(viewport={'width': 1024, 'height': 640})
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            page.on('pageerror', lambda e: errors.append(str(e)))
            for shot in shots:
                name = shot['name']
                if a.only and not any(k in name for k in a.only.split(',')):
                    continue
                # Staged shots search seeds while the page loads, so give the load and the search room.
                page.goto(f"http://localhost:{a.port}/{shot['query']}", wait_until='commit', timeout=180000)
                try:
                    page.wait_for_function('window.__shotReady === true', timeout=240000)
                except Exception as exc:
                    errors.append(f'{name}: never ready ({exc.__class__.__name__})')
                    continue
                page.wait_for_timeout(150)
                canvas = page.locator('#pitch-canvas')
                path = os.path.join(a.out, name)
                quality = 90
                while True:
                    canvas.screenshot(path=path, type='jpeg', quality=quality)
                    size = os.path.getsize(path)
                    if size <= CAP or quality <= 40:
                        break
                    quality -= 5
                print(f'{name}: {size} bytes, quality {quality}')
            browser.close()
    finally:
        srv.terminate()
    for e in errors:
        print('PAGE ERROR:', e, file=sys.stderr)
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main())
