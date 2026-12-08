import { describe, it, expect } from 'vitest';
import { crateHealth } from '../crate-health';

const lib = (...ids: string[]) => new Set(ids);

describe('crateHealth', () => {
  it('does not alert when one account with no library retries many times (the 2026-12-07 false alarm)', () => {
    const r = crateHealth(Array(10).fill('new-user'), lib(), 0);
    expect(r.down).toBe(false);
    expect(r.noLibraryAttempts).toBe(10);
    expect(r.eligibleAttempts).toBe(0);
  });

  it('does not alert on a single user with a library, however many failures', () => {
    expect(crateHealth(Array(6).fill('a'), lib('a'), 0).down).toBe(false);
  });

  it('alerts when two or more accounts with libraries get no completions', () => {
    const r = crateHealth(['a', 'a', 'b'], lib('a', 'b'), 0);
    expect(r.down).toBe(true);
    expect(r.eligibleUsers).toBe(2);
  });

  it('ignores no-library attempts mixed into a real outage when counting thresholds', () => {
    // Only two eligible attempts remain once the no-library ones are excluded.
    expect(crateHealth(['a', 'b', 'x', 'x', 'x'], lib('a', 'b'), 0).down).toBe(false);
  });

  it('does not alert when any crate completed', () => {
    expect(crateHealth(['a', 'b', 'a'], lib('a', 'b'), 1).down).toBe(false);
  });

  it('does not alert below the attempt threshold', () => {
    expect(crateHealth(['a', 'b'], lib('a', 'b'), 0).down).toBe(false);
  });

  it('treats a missing user id as having no library', () => {
    expect(crateHealth([null, undefined, 'a'], lib('a'), 0).noLibraryAttempts).toBe(2);
  });
});
