import { NextResponse } from 'next/server';
import { getStripe, PLANS } from '@/lib/stripe';
import { createClient, createAdminClient } from '@/lib/supabase/server';
import { parseInterval, trialDaysFor } from '@/lib/setdrop/pro';

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user?.email) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Most upgrade buttons send no body, which means monthly.
    const interval = parseInterval(await req.json().catch(() => null));
    const priceId = interval === 'year' ? PLANS.pro.yearlyPriceId : PLANS.pro.priceId;
    if (!priceId) {
      const envVar = interval === 'year' ? 'STRIPE_PRO_YEARLY_PRICE_ID' : 'STRIPE_PRO_PRICE_ID';
      return NextResponse.json({ error: `Stripe price not configured — set ${envVar} in Vercel env vars` }, { status: 500 });
    }

    const { data: userRow } = await supabase
      .from('users')
      .select('stripe_customer_id')
      .eq('id', user.id)
      .single();

    let customerId = userRow?.stripe_customer_id;
    // A brand-new customer has never subscribed; an existing one may have.
    let priorSubscriptions = 0;
    if (customerId) {
      const subs = await getStripe().subscriptions.list({ customer: customerId, status: 'all', limit: 1 });
      priorSubscriptions = subs.data.length;
    } else {
      const customer = await getStripe().customers.create({
        email: user.email,
        metadata: { supabase_user_id: user.id },
      });
      customerId = customer.id;
      // Admin client: signed-in users can't write billing columns on `users`
      // themselves (column privileges; see migration users_column_privileges).
      await createAdminClient().from('users').update({ stripe_customer_id: customerId }).eq('id', user.id);
    }

    const origin = process.env.NEXT_PUBLIC_APP_URL;
    if (!origin) return NextResponse.json({ error: 'NEXT_PUBLIC_APP_URL not configured' }, { status: 500 });

    // First subscription gets a free trial. Checkout still takes the card up
    // front (subscription mode defaults to always collecting a payment method),
    // and Stripe charges it when the trial ends unless the user cancels.
    const trialDays = trialDaysFor(priorSubscriptions);

    const session = await getStripe().checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      ...(trialDays ? { subscription_data: { trial_period_days: trialDays } } : {}),
      success_url: `${origin}/account?upgraded=1${trialDays ? '&trial=1' : ''}`,
      cancel_url: `${origin}/account`,
      metadata: { supabase_user_id: user.id },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[checkout]', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
