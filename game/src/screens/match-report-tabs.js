// The full-time report has four pages: the SUMMARY (score, verdict, timeline), the STATS (counts, xG,
// momentum), THE LOOM (who stitched to whom) and the RATINGS. Left and right, or a click on a tab, turn the page.
import { panel, text } from '../hud/hud-text.js';

export const REPORT_TABS = ['SUMMARY', 'STATS', 'THE LOOM', 'RATINGS'];

export function tabAreas() {
  return REPORT_TABS.map((label, i) => ({ x: 244 + i * 136, y: 8, w: 128, h: 30, tab: i, label }));
}

export function drawTabs(ctx, current) {
  for (const a of tabAreas()) {
    const on = a.tab === current;
    panel(ctx, a.x, a.y, a.w, a.h, on ? 'rgba(255,210,58,0.95)' : 'rgba(255,255,255,0.1)');
    text(ctx, a.label, a.x + a.w / 2, a.y + 15, 13, on ? '#111' : '#dfe6f3', 'center', 900);
  }
}

/** Turns the page for an arrow key or a click; returns the new tab index. */
export function turnTab(current, actionsOrDelta, clicks = []) {
  let tab = current;
  if (typeof actionsOrDelta === 'number') tab += actionsOrDelta;
  for (const c of clicks) {
    for (const a of tabAreas()) if (c.x >= a.x && c.x <= a.x + a.w && c.y >= a.y && c.y <= a.y + a.h) tab = a.tab;
  }
  return (tab + REPORT_TABS.length) % REPORT_TABS.length;
}
