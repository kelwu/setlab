import { describe, expect, it } from 'vitest';
import {
  PRO_MONTHLY_USD, PRO_TRIAL_DAYS, PRO_YEARLY_LABEL, PRO_YEARLY_PER_MONTH_LABEL,
  PRO_YEARLY_SAVINGS_PCT, parseInterval, trialDaysFor, trialEndLabel,
} from '../pro';
import { PRO_PRICE_LABEL } from '../export-quota';

describe('trialDaysFor', () => {
  it('offers the trial on a first subscription', () => {
    expect(trialDaysFor(0)).toBe(PRO_TRIAL_DAYS);
  });

  it('offers no second trial to anyone who has subscribed before', () => {
    expect(trialDaysFor(1)).toBeNull();
    expect(trialDaysFor(3)).toBeNull();
  });
});

describe('parseInterval', () => {
  it('is yearly only when explicitly asked', () => {
    expect(parseInterval({ interval: 'year' })).toBe('year');
  });

  it('never bills a year by accident', () => {
    for (const body of [null, undefined, {}, 'year', { interval: 'YEAR' }, { interval: 1 }, []]) {
      expect(parseInterval(body)).toBe('month');
    }
  });
});

describe('yearly price labels', () => {
  it('agree with each other', () => {
    expect(PRO_YEARLY_LABEL).toBe('$96/yr');
    expect(PRO_YEARLY_PER_MONTH_LABEL).toBe('$8/mo');
    expect(PRO_YEARLY_SAVINGS_PCT).toBe(33);
    expect(PRO_PRICE_LABEL).toBe(`$${PRO_MONTHLY_USD}/mo`);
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
