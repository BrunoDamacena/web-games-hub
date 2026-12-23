const key = name => `web-games-hub-${name}`;

// Returns null when there is nothing usable to resume.
export function loadGame(name) {
  try {
    return JSON.parse(localStorage.getItem(key(name)));
  } catch {
    return null;
  }
}

export function saveGame(name, state) {
  try {
    localStorage.setItem(key(name), JSON.stringify(state));
  } catch {
    // The game still works when storage is unavailable or full.
  }
}
