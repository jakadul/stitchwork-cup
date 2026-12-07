// Formations as anchor spots for a side attacking toward +x, in fractions of the pitch:
// u = 0 at the own goal line to 1 at the opponent's, v = 0 near touchline to 1 far touchline.
// Index 0 is always the keeper.

const F = {
  '4-3-3': [
    ['GK', 0.03, 0.5], ['DF', 0.2, 0.15], ['DF', 0.17, 0.38], ['DF', 0.17, 0.62], ['DF', 0.2, 0.85],
    ['MF', 0.38, 0.3], ['MF', 0.34, 0.5], ['MF', 0.38, 0.7], ['FW', 0.58, 0.18], ['FW', 0.62, 0.5], ['FW', 0.58, 0.82],
  ],
  '4-4-2': [
    ['GK', 0.03, 0.5], ['DF', 0.2, 0.15], ['DF', 0.17, 0.38], ['DF', 0.17, 0.62], ['DF', 0.2, 0.85],
    ['MF', 0.38, 0.14], ['MF', 0.35, 0.4], ['MF', 0.35, 0.6], ['MF', 0.38, 0.86], ['FW', 0.6, 0.4], ['FW', 0.6, 0.6],
  ],
  '4-2-3-1': [
    ['GK', 0.03, 0.5], ['DF', 0.2, 0.15], ['DF', 0.17, 0.38], ['DF', 0.17, 0.62], ['DF', 0.2, 0.85],
    ['MF', 0.31, 0.4], ['MF', 0.31, 0.6], ['MF', 0.46, 0.18], ['MF', 0.46, 0.5], ['MF', 0.46, 0.82], ['FW', 0.63, 0.5],
  ],
  '3-5-2': [
    ['GK', 0.03, 0.5], ['DF', 0.17, 0.28], ['DF', 0.16, 0.5], ['DF', 0.17, 0.72], ['MF', 0.4, 0.1],
    ['MF', 0.34, 0.35], ['MF', 0.32, 0.5], ['MF', 0.34, 0.65], ['MF', 0.4, 0.9], ['FW', 0.6, 0.42], ['FW', 0.6, 0.58],
  ],
};

export const FORMATION_NAMES = Object.keys(F);

export function formationSlots(name) {
  return (F[name] ?? F['4-3-3']).map(([role, u, v]) => ({ role, u, v }));
}
