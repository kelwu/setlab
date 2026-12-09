// What Pro is, in one place, so the nav, Account page, upgrade buttons and
// landing page say the same thing. Pure: no browser, Stripe or analytics
// imports, so it can be unit-tested and used from server and client code.

/** Free days on a first Pro subscription. A card is taken up front. */
export const PRO_TRIAL_DAYS = 7;

/**
 * What Pro gives a DJ, framed as outcomes. Keep each line true to the gates in
 * `src/lib/stripe.ts` PLANS and the cue entitlement in `src/lib/cues`.
 */
export const PRO_BENEFITS: readonly string[] = [
  'Export every set and crate you build to Serato, Rekordbox or M3U, as many as you want',
  'Your hot cues travel inside every Rekordbox export',
  '500 Track IDs a month (Free has 10)',
];

/**
 * A trial is offered only on a customer's first subscription. `priorSubscriptions`
 * is how many subscriptions Stripe has ever had for the customer (any status),
 * or 0 for a customer created just now.
 */
export function trialDaysFor(priorSubscriptions: number): number | null {
  return priorSubscriptions > 0 ? null : PRO_TRIAL_DAYS;
}

/** The day the first charge lands, e.g. "Dec 16", for a trial that starts at `start`. */
export function trialEndLabel(start: Date, days = PRO_TRIAL_DAYS): string {
  const end = new Date(start.getTime() + days * 24 * 60 * 60 * 1000);
  return end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
