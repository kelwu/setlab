import 'server-only';
import { createAdminClient } from '@/lib/supabase/server';
import { getStripe } from '@/lib/stripe';
import { isAdminEmail } from '@/lib/admin';
import {
  buildProFunnel, monthlyRevenue,
  type FunnelEvent, type FunnelSubscription, type ProFunnel,
} from './pro-funnel';
import type { ProEvent } from './pro-events';

const FUNNEL_DAYS = 30;

export interface ProStats {
  /** Null when the steps or Stripe couldn't be read; see `problem`. */
  funnel: ProFunnel | null;
  /** Null when Stripe couldn't be read. */
  mrr: number | null;
  paying: number | null;
  onTrial: number | null;
  problem: string | null;
}

/** `users` is every account; admins are left out of the funnel but not the revenue. */
export async function getProStats(
  users: { id: string; email: string | null; stripeCustomerId: string | null }[],
): Promise<ProStats> {
  const since = new Date(Date.now() - FUNNEL_DAYS * 86_400_000).toISOString();
  const adminIds = new Set(users.filter(u => isAdminEmail(u.email)).map(u => u.id));
  const notAdmin = (x: { userId: string }) => !adminIds.has(x.userId);

  const [events, stripe] = await Promise.all([readEvents(since), readStripe(users)]);
  if (!stripe) {
    return { funnel: null, mrr: null, paying: null, onTrial: null, problem: "Couldn't reach Stripe, so trials and payments are unknown." };
  }
  const funnel = events && buildProFunnel({
    events: events.filter(notAdmin),
    subscriptions: stripe.subscriptions.filter(notAdmin),
    paidAt: stripe.paidAt,
    since,
  });
  return {
    funnel,
    mrr: monthlyRevenue(stripe.subscriptions),
    paying: stripe.subscriptions.filter(s => s.status === 'active').length,
    onTrial: stripe.subscriptions.filter(s => s.status === 'trialing').length,
    problem: funnel ? null : "Couldn't read the logged steps (pro_events).",
  };
}

async function readEvents(since: string): Promise<FunnelEvent[] | null> {
  const db = createAdminClient();
  const all: FunnelEvent[] = [];
  const page = 1000; // PostgREST's cap per request
  for (let from = 0; ; from += page) {
    const { data, error } = await db.from('pro_events')
      .select('user_id, event, props, created_at')
      .gte('created_at', since)
      .order('created_at').order('id')
      .range(from, from + page - 1);
    if (error) { console.error('[pro-funnel]', error.message); return null; }
    for (const r of data as { user_id: string; event: ProEvent; props: { source?: string } | null; created_at: string }[]) {
      // Postgres writes "+00:00"; normalize so times compare with Stripe's as text.
      all.push({ userId: r.user_id, event: r.event, source: r.props?.source ?? null, at: new Date(r.created_at).toISOString() });
    }
    if (data.length < page) return all;
  }
}

/** Every subscription and real payment, for customers that belong to SetLab accounts. */
async function readStripe(users: { id: string; stripeCustomerId: string | null }[]) {
  const userByCustomer = new Map<string, string>();
  for (const u of users) if (u.stripeCustomerId) userByCustomer.set(u.stripeCustomerId, u.id);
  const owner = (customer: string | { id: string } | null) =>
    userByCustomer.get(typeof customer === 'string' ? customer : customer?.id ?? '');
  const iso = (seconds: number) => new Date(seconds * 1000).toISOString();

  try {
    const stripe = getStripe();
    const subscriptions: FunnelSubscription[] = [];
    for await (const s of stripe.subscriptions.list({ status: 'all', limit: 100 })) {
      const userId = owner(s.customer);
      const price = s.items.data[0]?.price;
      if (!userId || !price) continue;
      subscriptions.push({
        userId,
        status: s.status,
        interval: price.recurring?.interval === 'year' ? 'year' : 'month',
        amountUsd: (price.unit_amount ?? 0) / 100,
        createdAt: iso(s.created),
        canceling: s.cancel_at_period_end || s.cancel_at !== null,
      });
    }

    const paidAt = new Map<string, string[]>();
    for await (const inv of stripe.invoices.list({ status: 'paid', limit: 100 })) {
      const userId = owner(inv.customer);
      if (!userId || inv.amount_paid <= 0) continue; // a trial's first invoice is $0
      const at = iso(inv.status_transitions.paid_at ?? inv.created);
      paidAt.set(userId, [...(paidAt.get(userId) ?? []), at]);
    }
    return { subscriptions, paidAt };
  } catch (err) {
    console.error('[pro-funnel]', err instanceof Error ? err.message : err);
    return null;
  }
}
