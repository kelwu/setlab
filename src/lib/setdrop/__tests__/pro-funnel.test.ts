import { describe, it, expect } from 'vitest';
import { sanitizeClientProEvent, parseProSource } from '../pro-events';
import { buildProFunnel, monthlyRevenue, type FunnelEvent, type FunnelSubscription } from '../pro-funnel';

const SINCE = '2026-12-01T00:00:00.000Z';
const ev = (userId: string, event: FunnelEvent['event'], day = 5, source: string | null = null): FunnelEvent =>
  ({ userId, event, source, at: `2026-12-0${day}T00:00:00.000Z` });
const sub = (userId: string, status: string, over: Partial<FunnelSubscription> = {}): FunnelSubscription =>
  ({ userId, status, interval: 'month', amountUsd: 12, createdAt: '2026-12-06T00:00:00.000Z', canceling: false, ...over });
const build = (events: FunnelEvent[], subscriptions: FunnelSubscription[] = [], paid: Record<string, string[]> = {}) =>
  buildProFunnel({ events, subscriptions, paidAt: new Map(Object.entries(paid)), since: SINCE });

describe('sanitizeClientProEvent', () => {
  it('keeps a valid event and known source', () => {
    expect(sanitizeClientProEvent({ event: 'pro_clicked', source: 'nav' }))
      .toEqual({ event: 'pro_clicked', props: { source: 'nav' } });
  });
  it('drops unknown sources and extra fields', () => {
    expect(sanitizeClientProEvent({ event: 'pitch_viewed', source: 'evil', email: 'a@b.c' }))
      .toEqual({ event: 'pitch_viewed', props: {} });
  });
  it('rejects events only our server may record, and junk', () => {
    expect(sanitizeClientProEvent({ event: 'checkout_opened' })).toBeNull();
    expect(sanitizeClientProEvent({ event: 'export_blocked' })).toBeNull();
    expect(sanitizeClientProEvent(null)).toBeNull();
    expect(sanitizeClientProEvent([])).toBeNull();
  });
  it('parses a checkout source', () => {
    expect(parseProSource({ source: 'account' })).toBe('account');
    expect(parseProSource({ interval: 'year' })).toBeNull();
    expect(parseProSource(null)).toBeNull();
  });
});

describe('monthlyRevenue', () => {
  it('counts active plans only, with yearly spread over 12 months', () => {
    expect(monthlyRevenue([
      sub('a', 'active'),
      sub('b', 'active', { interval: 'year', amountUsd: 96 }),
      sub('c', 'trialing'), sub('d', 'canceled'), sub('e', 'past_due'),
    ])).toBe(20);
  });
});

describe('buildProFunnel', () => {
  it('counts each person once, at the furthest stage they reached', () => {
    const f = build([
      ev('looker', 'pitch_viewed', 5), ev('looker', 'pitch_viewed', 6),
      ev('quitter', 'pro_clicked', 5, 'nav'), ev('quitter', 'checkout_opened', 6, 'account'),
      ev('trialer', 'checkout_opened'), ev('payer', 'checkout_opened'),
    ], [sub('trialer', 'trialing'), sub('payer', 'active')], { payer: ['2026-12-07T00:00:00.000Z'] });
    expect(f.counts).toEqual({ saw_offer: 4, opened_checkout: 3, started: 2, paid: 1 });
    expect(f.people.find(p => p.userId === 'quitter')).toMatchObject({ status: 'Left at checkout', source: 'nav' });
  });

  it('counts a subscription with no logged steps', () => {
    expect(build([], [sub('a', 'trialing')]).counts).toEqual({ saw_offer: 1, opened_checkout: 1, started: 1, paid: 0 });
  });

  it('ignores old activity and payments made before this subscription', () => {
    const f = build(
      [{ ...ev('old', 'pitch_viewed'), at: '2026-10-01T00:00:00.000Z' }],
      [sub('back', 'trialing'), sub('gone', 'canceled', { createdAt: '2026-07-01T00:00:00.000Z' })],
      { back: ['2026-06-01T00:00:00.000Z'] },
    );
    expect(f.counts).toEqual({ saw_offer: 1, opened_checkout: 1, started: 1, paid: 0 });
  });

  it('does not count a failed first payment as a start', () => {
    expect(build([], [sub('a', 'incomplete_expired')]).counts).toMatchObject({ opened_checkout: 1, started: 0 });
  });

  it('describes where each subscriber stands', () => {
    const status = (s: FunnelSubscription, paid = false) =>
      build([], [s], paid ? { u: ['2026-12-07T00:00:00.000Z'] } : {}).people[0].status;
    expect(status(sub('u', 'trialing', { interval: 'year' }))).toBe('On trial (yearly)');
    expect(status(sub('u', 'trialing', { canceling: true }))).toBe('On trial, canceled (monthly)');
    expect(status(sub('u', 'active'))).toBe('First payment pending (monthly)');
    expect(status(sub('u', 'active'), true)).toBe('Paying (monthly)');
    expect(status(sub('u', 'past_due'))).toBe('Payment failed (monthly)');
    expect(status(sub('u', 'canceled'))).toBe('Canceled before paying (monthly)');
  });

  it('is empty when nothing happened', () => {
    expect(build([]).counts).toEqual({ saw_offer: 0, opened_checkout: 0, started: 0, paid: 0 });
  });
});
