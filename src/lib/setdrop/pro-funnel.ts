// Turns logged steps and Stripe's records into the Pro funnel on the admin
// dashboard. Pure, so it can be unit-tested.

import type { ProEvent } from './pro-events';

export interface FunnelEvent {
  userId: string;
  event: ProEvent;
  source: string | null;
  at: string;
}

/** A user's Stripe subscription, reduced to what the dashboard needs. */
export interface FunnelSubscription {
  userId: string;
  status: string;
  interval: 'month' | 'year';
  /** What one billing period costs, in USD. */
  amountUsd: number;
  createdAt: string;
  /** Set to end rather than renew. */
  canceling: boolean;
}

export type FunnelStep = 'saw_offer' | 'opened_checkout' | 'started' | 'paid';

export interface FunnelPerson {
  userId: string;
  step: FunnelStep;
  /** Where they stand now, in words. */
  status: string;
  /** First link or limit that brought them toward Pro. */
  source: string | null;
  lastAt: string;
}

export interface ProFunnel {
  counts: Record<FunnelStep, number>;
  hitLimit: number;
  clickedPro: number;
  sawPitch: number;
  people: FunnelPerson[];
}

const STEP_ORDER: FunnelStep[] = ['saw_offer', 'opened_checkout', 'started', 'paid'];
const EVENT_WORDS: Record<ProEvent, string> = {
  export_blocked: 'Hit the export limit',
  pro_clicked: 'Clicked an upgrade link',
  pitch_viewed: 'Saw the Pro pitch',
  checkout_opened: 'Left at checkout',
};
// How far along each event is, so a person's status names the furthest one.
const EVENT_RANK: Record<ProEvent, number> = {
  export_blocked: 0, pro_clicked: 1, pitch_viewed: 2, checkout_opened: 3,
};

/** Monthly recurring revenue from subscriptions that are actually being billed. */
export function monthlyRevenue(subs: FunnelSubscription[]): number {
  const total = subs
    .filter(s => s.status === 'active')
    .reduce((sum, s) => sum + (s.interval === 'year' ? s.amountUsd / 12 : s.amountUsd), 0);
  return Math.round(total * 100) / 100;
}

function subscriptionStatus(s: FunnelSubscription, paid: boolean): string {
  const plan = s.interval === 'year' ? 'yearly' : 'monthly';
  switch (s.status) {
    case 'trialing': return s.canceling ? `On trial, canceled (${plan})` : `On trial (${plan})`;
    case 'active':
      if (s.canceling) return `Pro until it ends, canceled (${plan})`;
      return paid ? `Paying (${plan})` : `First payment pending (${plan})`;
    case 'past_due':
    case 'unpaid': return `Payment failed (${plan})`;
    case 'canceled': return paid ? `Paid, then canceled (${plan})` : `Canceled before paying (${plan})`;
    default: return `Didn't finish checkout (${plan})`;
  }
}

/** A subscription whose first payment never went through was never really started. */
const didStart = (s: FunnelSubscription) => s.status !== 'incomplete' && s.status !== 'incomplete_expired';

/**
 * Everyone who took a step toward Pro since `since`, counted at each stage they
 * reached. Reaching a later stage counts for the earlier ones too, because some
 * buttons jump straight to checkout.
 *
 * `paidAt` is each user's payment times. Only payments after the subscription
 * began count, so an old customer's history can't look like a conversion.
 */
export function buildProFunnel({ events, subscriptions, paidAt, since }: {
  events: FunnelEvent[];
  subscriptions: FunnelSubscription[];
  paidAt: Map<string, string[]>;
  since: string;
}): ProFunnel {
  const recent = events.filter(e => e.at >= since);
  const byUser = new Map<string, FunnelEvent[]>();
  for (const e of recent) byUser.set(e.userId, [...(byUser.get(e.userId) ?? []), e]);

  const subByUser = new Map<string, FunnelSubscription>();
  for (const s of subscriptions) {
    if (s.createdAt < since) continue;
    const cur = subByUser.get(s.userId);
    if (!cur || s.createdAt > cur.createdAt) subByUser.set(s.userId, s);
  }

  const people: FunnelPerson[] = [];
  for (const userId of new Set([...byUser.keys(), ...subByUser.keys()])) {
    const own = (byUser.get(userId) ?? []).sort((a, b) => a.at.localeCompare(b.at));
    const sub = subByUser.get(userId);
    const payments = sub ? (paidAt.get(userId) ?? []).filter(at => at >= sub.createdAt) : [];
    const paid = payments.length > 0;

    const furthest = own.reduce<ProEvent>(
      (best, e) => (EVENT_RANK[e.event] > EVENT_RANK[best] ? e.event : best), 'export_blocked');

    const step: FunnelStep = paid ? 'paid'
      : sub && didStart(sub) ? 'started'
      : sub || furthest === 'checkout_opened' ? 'opened_checkout'
      : 'saw_offer';

    const times = [...own.map(e => e.at), ...payments, ...(sub ? [sub.createdAt] : [])];
    people.push({
      userId,
      step,
      status: sub ? subscriptionStatus(sub, paid) : EVENT_WORDS[furthest],
      source: own.find(e => e.source)?.source ?? null,
      lastAt: times.reduce((m, at) => (at > m ? at : m)),
    });
  }
  people.sort((a, b) => b.lastAt.localeCompare(a.lastAt));

  const reached = (step: FunnelStep) =>
    people.filter(p => STEP_ORDER.indexOf(p.step) >= STEP_ORDER.indexOf(step)).length;
  const usersWith = (event: ProEvent) =>
    new Set(recent.filter(e => e.event === event).map(e => e.userId)).size;

  return {
    counts: {
      saw_offer: reached('saw_offer'),
      opened_checkout: reached('opened_checkout'),
      started: reached('started'),
      paid: reached('paid'),
    },
    hitLimit: usersWith('export_blocked'),
    clickedPro: usersWith('pro_clicked'),
    sawPitch: usersWith('pitch_viewed'),
    people,
  };
}
