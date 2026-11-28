// Pure date logic. Everything uses the visitor's LOCAL date.

export const TOTAL_DOORS = 24;

/**
 * The date the calendar should behave as.
 * `?day=N` (0–31) pretends it's December N of the current year — handy for filming.
 * main.js only passes the URL in dev mode, so this is disabled on the live site.
 */
export function resolveToday(now = new Date(), search = '') {
  const raw = new URLSearchParams(search).get('day');
  if (raw !== null && /^\d{1,2}$/.test(raw)) {
    const n = Number(raw);
    if (n <= 31) return new Date(now.getFullYear(), 11, n, 12);
  }
  return now;
}

/** 'before' (Feb–Nov), 'during' (Dec 1–24) or 'after' (Dec 25 – Jan 31). */
export function getPhase(today) {
  const month = today.getMonth();
  if (month === 11) return today.getDate() <= TOTAL_DOORS ? 'during' : 'after';
  if (month === 0) return 'after';
  return 'before';
}

/** Highest door number that may be opened. */
export function unlockedUpTo(today) {
  const phase = getPhase(today);
  if (phase === 'during') return today.getDate();
  if (phase === 'after') return TOTAL_DOORS;
  return 0;
}

/** 'locked' | 'today' | 'open' */
export function doorState(n, today) {
  if (n > unlockedUpTo(today)) return 'locked';
  if (getPhase(today) === 'during' && n === today.getDate()) return 'today';
  return 'open';
}

/** Whole days from `today` until December `n` (of this year's season). */
export function daysUntil(n, today) {
  const year = today.getMonth() === 0 ? today.getFullYear() - 1 : today.getFullYear();
  const a = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const b = Date.UTC(year, 11, n);
  return Math.round((b - a) / 86_400_000);
}
