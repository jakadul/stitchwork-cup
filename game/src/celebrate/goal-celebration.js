// After a goal: the scorer wheels away to the nearest corner flag with his arms up, his teammates chase
// him there, the side that conceded stands still with heads down and their keeper fetches the ball.
import { PITCH } from '../pitch/pitch-geometry.js';

/** Sets every player's run and pose for the goal phase. */
export function celebrateGoal(state) {
  const banner = state.banner;
  if (!banner) return;
  const kick = state.ball.lastKick;
  const scorer = kick && kick.by && kick.by.side === banner.side ? kick.by : state.teams[banner.side].players.find((p) => !p.isKeeper);
  const flag = {
    x: scorer.x > PITCH.length / 2 ? PITCH.length - 2 : 2,
    y: scorer.y > PITCH.width / 2 ? PITCH.width - 2 : 2,
  };
  for (const p of state.players) {
    p.celebrate = null;
    if (p.side === banner.side) {
      if (p === scorer) {
        p.goal = { x: flag.x, y: flag.y, sprint: true };
        p.celebrate = 'arms';
      } else if (!p.isKeeper) {
        const lag = 2 + (p.idx % 4) * 1.2;
        p.goal = { x: flag.x + (scorer.x - flag.x) * 0.1 + (p.idx % 2 ? lag : -lag) * 0.5, y: flag.y + (p.idx % 3 - 1) * lag * 0.6, sprint: true };
        p.celebrate = 'arms';
      } else {
        p.goal = { x: p.x, y: p.y, sprint: false };
        p.celebrate = 'arms';
      }
    } else {
      p.goal = { x: p.x + p.vx * 0.2, y: p.y + p.vy * 0.2, sprint: false };
      p.celebrate = p.isKeeper ? null : 'slump';
    }
  }
}

/** Clears poses when play restarts. */
export function endCelebration(state) {
  for (const p of state.players) p.celebrate = null;
}
