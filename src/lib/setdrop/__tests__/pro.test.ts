import { describe, expect, it } from 'vitest';
import { PRO_TRIAL_DAYS, trialDaysFor, trialEndLabel } from '../pro';

describe('trialDaysFor', () => {
  it('offers the trial on a first subscription', () => {
    expect(trialDaysFor(0)).toBe(PRO_TRIAL_DAYS);
  });

  it('offers no second trial to anyone who has subscribed before', () => {
    expect(trialDaysFor(1)).toBeNull();
    expect(trialDaysFor(3)).toBeNull();
  });
});

describe('trialEndLabel', () => {
  it('names the day the first charge lands', () => {
    expect(trialEndLabel(new Date(2026, 11, 9, 12))).toBe('Dec 16');
  });

  it('rolls over month and year ends', () => {
    expect(trialEndLabel(new Date(2026, 11, 28, 12))).toBe('Jan 4');
  });
});
