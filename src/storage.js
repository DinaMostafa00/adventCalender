// Progress lives only in this browser (localStorage). No cookies, nothing sent anywhere.
// Every access is wrapped so the site still works when storage is blocked.

const KEY = 'advent-arcade:v1';
let memory = { opened: [], best: {}, muted: null };

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) memory = { ...memory, ...JSON.parse(raw) };
  } catch { /* storage unavailable: keep in-memory state */ }
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* ignore */ }
}

load();

export const storage = {
  isOpened: (day) => memory.opened.includes(day),
  openedCount: () => memory.opened.length,
  markOpened(day) {
    if (!memory.opened.includes(day)) { memory.opened.push(day); save(); }
  },
  getBest: (id) => memory.best[id] ?? 0,
  allBest: () => ({ ...memory.best }),
  /** Returns { best, isNew } */
  submitScore(id, score) {
    const prev = memory.best[id] ?? 0;
    if (score > prev) { memory.best[id] = score; save(); return { best: score, isNew: true }; }
    return { best: prev, isNew: false };
  },
  getMuted: () => memory.muted,
  setMuted(v) { memory.muted = v; save(); },
};
