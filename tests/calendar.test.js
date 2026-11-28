import { describe, it, expect } from 'vitest';
import { resolveToday, getPhase, unlockedUpTo, doorState, daysUntil } from '../src/calendar.js';

const d = (y, m, day) => new Date(y, m - 1, day, 12);

describe('getPhase', () => {
  it('is "before" in November', () => expect(getPhase(d(2026, 11, 30))).toBe('before'));
  it('is "before" in early autumn', () => expect(getPhase(d(2026, 6, 1))).toBe('before'));
  it('is "during" on Dec 1', () => expect(getPhase(d(2026, 12, 1))).toBe('during'));
  it('is "during" on Dec 24', () => expect(getPhase(d(2026, 12, 24))).toBe('during'));
  it('is "after" on Dec 25', () => expect(getPhase(d(2026, 12, 25))).toBe('after'));
  it('is "after" in January', () => expect(getPhase(d(2027, 1, 15))).toBe('after'));
});

describe('unlockedUpTo', () => {
  it('is 0 before December', () => expect(unlockedUpTo(d(2026, 11, 28))).toBe(0));
  it('matches the date during December', () => expect(unlockedUpTo(d(2026, 12, 7))).toBe(7));
  it('is 24 after Christmas Eve', () => expect(unlockedUpTo(d(2026, 12, 31))).toBe(24));
  it('is 24 in January', () => expect(unlockedUpTo(d(2027, 1, 2))).toBe(24));
});

describe('doorState', () => {
  const today = d(2026, 12, 5);
  it('locks future doors', () => expect(doorState(6, today)).toBe('locked'));
  it('marks today', () => expect(doorState(5, today)).toBe('today'));
  it('opens past doors', () => expect(doorState(1, today)).toBe('open'));
  it('locks everything before December', () => expect(doorState(1, d(2026, 11, 30))).toBe('locked'));
  it('has no "today" after Christmas Eve', () => expect(doorState(24, d(2026, 12, 26))).toBe('open'));
  it('marks door 24 as today on Dec 24', () => expect(doorState(24, d(2026, 12, 24))).toBe('today'));
});

describe('daysUntil', () => {
  it('counts down to Dec 1 from Nov 28', () => expect(daysUntil(1, d(2026, 11, 28))).toBe(3));
  it('counts within December', () => expect(daysUntil(10, d(2026, 12, 5))).toBe(5));
  it('is 0 on the day', () => expect(daysUntil(5, d(2026, 12, 5))).toBe(0));
  it('handles DST changes (late Oct)', () => expect(daysUntil(1, d(2026, 10, 20))).toBe(42));
});

describe('resolveToday', () => {
  const now = d(2026, 11, 28);
  it('returns now without override', () => expect(resolveToday(now, '').getTime()).toBe(now.getTime()));
  it('?day=15 pretends Dec 15', () => {
    const t = resolveToday(now, '?day=15');
    expect([t.getMonth(), t.getDate()]).toEqual([11, 15]);
  });
  it('?day=0 is before December', () => expect(getPhase(resolveToday(now, '?day=0'))).toBe('before'));
  it('?day=30 is after', () => expect(getPhase(resolveToday(now, '?day=30'))).toBe('after'));
  it('ignores junk', () => expect(resolveToday(now, '?day=abc').getTime()).toBe(now.getTime()));
  it('ignores out-of-range values', () => expect(resolveToday(now, '?day=99').getTime()).toBe(now.getTime()));
});
