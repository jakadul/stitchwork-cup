// Training Ground overlay HUD: compact objective card pinned cleanly at top-centre during drills,
// showing target progress, drill controls, and completion badge without hiding the pitch.
import { panel, text } from '../hud/hud-text.js';
import { DRILLS, drillStatus } from '../training/weave-drills.js';

export function drawTrainingHud(ctx, training, match) {
  const st = drillStatus(training, match);
  const w = 540;
  const x = 512 - w / 2;
  const y = 96;
  panel(ctx, x, y, w, 62, 'rgba(10,16,32,0.92)', st.passed ? '#5fe07a' : '#ffd23a');
  text(ctx, `TRAINING DRILL ${training.idx + 1}/${DRILLS.length} · ${st.drill.name}`, x + 14, y + 16, 13, st.passed ? '#5fe07a' : '#ffd23a', 'left', 900);
  text(ctx, st.passed ? 'DRILL COMPLETE · N FOR NEXT' : `${st.done} / ${st.target}`, x + w - 14, y + 16, 13, st.passed ? '#5fe07a' : '#ffffff', 'right', 900);
  text(ctx, st.drill.goal.toUpperCase(), x + 14, y + 36, 11, '#eef3fc', 'left', 800);
  text(ctx, `${st.drill.hint.toUpperCase()}  ·  N NEXT DRILL  ·  ESC TITLE`, x + 14, y + 51, 9.5, '#9fb0cc', 'left', 700);
}
