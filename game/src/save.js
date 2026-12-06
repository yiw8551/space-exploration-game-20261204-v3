// Save and load for THE LONG LIGHT: localStorage when the browser allows it,
// silent no-op when it does not. The save never blocks play.
const KEY = 'the-long-light-save-v1';

export function saveGame(game) {
  try {
    const slim = { ...game };
    delete slim.surface;
    delete slim.event;
    delete slim.station;
    localStorage.setItem(KEY, JSON.stringify(slim));
    return true;
  } catch {
    return false;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data.seed !== 'number' || !data.universe) return null;
    return data;
  } catch {
    return null;
  }
}

export function hasSave() {
  try {
    return localStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}
