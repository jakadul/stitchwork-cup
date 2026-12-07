// Keeps a league season between visits in the browser's local storage (quietly does nothing if the
// page cannot store anything).
const KEY = 'stitchwork-cup.season.v1';

export function saveSeason(season) {
  try {
    localStorage.setItem(KEY, JSON.stringify(season));
  } catch {
    /* storage unavailable */
  }
}

export function loadSeason() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSeason() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
}
