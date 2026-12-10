'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { SD } from '@/lib/setdrop/constants';
import { SDButton } from './shared';
import { createClient } from '@/lib/supabase/client';
import { BRAND } from '@/lib/brand';
import { trackEvent } from '@/lib/analytics';
import { logProEvent } from '@/lib/setdrop/pro-events';
import { clearLibraryCaches } from '@/lib/setdrop/library-cache';
import {
  PRO_BENEFITS, PRO_TRIAL_DAYS, PRO_YEARLY_LABEL, PRO_YEARLY_PER_MONTH_LABEL, PRO_YEARLY_SAVINGS_PCT,
  trialEndLabel, type BillingInterval,
} from '@/lib/setdrop/pro';
import { PRO_PRICE_LABEL } from '@/lib/setdrop/export-quota';

interface AccountProps {
  email: string;
  tier: string;
  exportsUsed: number;
  limit: number;
  hasStripeCustomer: boolean;
  upgraded: boolean;
  /** Just came back from a checkout that started a free trial. */
  trialStarted: boolean;
  /** Trial days checkout will grant this free user, or null for none. */
  trialDays: number | null;
  /** Whether the yearly plan is on sale. */
  yearly: boolean;
}

const subscribeNever = () => () => {};

/**
 * The trial's end date in the viewer's own time zone. Null during server render,
 * where the clock is UTC and could name a different day than the browser would.
 */
function useTrialEndLabel(days: number): string | null {
  return useSyncExternalStore(subscribeNever, () => trialEndLabel(new Date(), days), () => null);
}

function PlanOption({ selected, onSelect, title, sub }: {
  selected: boolean; onSelect: () => void; title: string; sub: string;
}) {
  return (
    <label style={{ flex: '1 1 200px', display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer',
      padding: '12px 14px', borderRadius: SD.r2, background: selected ? SD.accentDim : SD.surface2,
      border: `1px solid ${selected ? SD.accent : SD.border}` }}>
      <input type="radio" name="pro-interval" checked={selected} onChange={onSelect}
        style={{ accentColor: SD.accent, marginTop: 3 }} />
      <span>
        <span style={{ display: 'block', fontFamily: SD.mono, fontSize: 13, color: SD.text }}>{title}</span>
        <span style={{ display: 'block', fontFamily: SD.mono, fontSize: 11, color: SD.textSec, marginTop: 4 }}>{sub}</span>
      </span>
    </label>
  );
}

export function Account({ email, tier, exportsUsed, limit, hasStripeCustomer, upgraded, trialStarted, trialDays, yearly }: AccountProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<'upgrade' | 'billing' | 'signout' | null>(null);
  const [stripeError, setStripeError] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [interval, setBillingInterval] = useState<BillingInterval>('month');
  const priceLabel = interval === 'year' ? PRO_YEARLY_LABEL : PRO_PRICE_LABEL;

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await fetch('/api/account/delete', { method: 'POST' });
      localStorage.clear();
      window.location.href = '/';
    } catch {
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleUpgrade = async () => {
    trackEvent.upgradeClicked('account', interval);
    setLoading('upgrade');
    setStripeError(null);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interval, source: 'account' }),
      });
      const text = await res.text();
      const data = text ? JSON.parse(text) as { url?: string; error?: string } : {};
      if (data.url) window.location.href = data.url;
      else { setStripeError(data.error ?? `Server error (${res.status})`); setLoading(null); }
    } catch (e) {
      setStripeError(e instanceof Error ? e.message : 'Request failed');
      setLoading(null);
    }
  };

  const handleBillingPortal = async () => {
    setLoading('billing');
    try {
      const res = await fetch('/api/billing-portal', { method: 'POST' });
      const data = await res.json() as { url?: string };
      if (data.url) window.location.href = data.url;
      else setLoading(null);
    } catch {
      setLoading(null);
    }
  };

  const handleSignOut = async () => {
    setLoading('signout');
    const supabase = createClient();
    clearLibraryCaches(); // the next account on this browser starts clean
    await supabase.auth.signOut();
    router.push('/login');
  };

  const trialEnd = useTrialEndLabel(trialDays ?? PRO_TRIAL_DAYS);
  const isPro = tier === 'pro';

  // `upgraded` while still free means Stripe's webhook hasn't landed yet.
  const showsPitch = !isPro && !upgraded;
  useEffect(() => {
    if (showsPitch) logProEvent('pitch_viewed');
  }, [showsPitch]);

  const usagePct = limit > 0 ? Math.min((exportsUsed / limit) * 100, 100) : 0;
  const usageColor = usagePct >= 100 ? SD.red : usagePct >= 80 ? SD.yellow : SD.accent;

  return (
    <div style={{ background: SD.bg, minHeight: '100vh', paddingTop: 56, color: SD.text }}>
      <div className="sd-pad-x sd-inner-pad" style={{ maxWidth: 600, margin: '0 auto', padding: '48px 40px' }}>

        <div style={{ marginBottom: 40 }}>
          <div style={{ fontFamily: SD.mono, fontSize: 12, color: SD.textMuted,
            letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>Your Account</div>
          <h1 style={{ fontFamily: SD.display, fontSize: 52, letterSpacing: 4,
            margin: 0, color: SD.text, lineHeight: 1 }}>ACCOUNT</h1>
        </div>

        {upgraded && (
          <div style={{ marginBottom: 24, padding: '16px 20px',
            background: SD.greenDim, border: `1px solid ${SD.green}44`,
            borderRadius: 4, fontFamily: SD.mono, fontSize: 12, color: SD.green }}>
            {trialStarted
              ? <>✓ Your {PRO_TRIAL_DAYS}-day {BRAND.name} Pro trial has started. {trialEnd ? <>You won&apos;t be charged until {trialEnd}.</> : <>You won&apos;t be charged for {PRO_TRIAL_DAYS} days.</>} Cancel anytime from Manage Billing.</>
              : <>✓ You&apos;re now on {BRAND.name} Pro. Enjoy unlimited exports.</>}
          </div>
        )}

        {/* Plan card */}
        <div style={{ background: SD.surface,
          border: `1px solid ${isPro ? SD.accent + '55' : SD.border}`,
          borderRadius: 4, padding: '24px', marginBottom: 16 }}>

          <div style={{ display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', marginBottom: 24 }}>
            <div style={{ fontFamily: SD.mono, fontSize: 12, color: SD.textMuted,
              letterSpacing: 2, textTransform: 'uppercase' }}>Plan</div>
            <span style={{
              fontFamily: SD.mono, fontSize: 12, letterSpacing: 1.5, textTransform: 'uppercase',
              padding: '4px 12px', borderRadius: 2,
              background: isPro ? SD.accentDim : SD.surface2,
              border: `1px solid ${isPro ? SD.accent + '66' : SD.border}`,
              color: isPro ? SD.accent : SD.textSec,
            }}>
              {isPro ? 'Pro' : 'Free'}
            </span>
          </div>

          {/* Usage */}
          {isPro ? (
            <div style={{ fontFamily: SD.mono, fontSize: 13, color: SD.textSec }}>
              Unlimited exports · unlimited set &amp; crate generation
            </div>
          ) : (
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between',
                alignItems: 'baseline', marginBottom: 10 }}>
                <span style={{ fontFamily: SD.mono, fontSize: 13, color: SD.textSec }}>
                  Exports this month
                </span>
                <span style={{ fontFamily: SD.mono, fontSize: 13,
                  color: usagePct >= 100 ? SD.red : SD.text }}>
                  {exportsUsed}<span style={{ color: SD.textMuted, fontSize: 13 }}>/{limit}</span>
                </span>
              </div>
              <div style={{ height: 4, background: SD.surface2, borderRadius: 2, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 2,
                  width: `${usagePct}%`,
                  background: usageColor,
                  transition: 'width .4s ease',
                }} />
              </div>
              <div style={{ fontFamily: SD.mono, fontSize: 11, color: SD.textMuted, marginTop: 8 }}>
                Building sets &amp; crates is unlimited — only exports count. Extra formats of the same set are free.
              </div>
            </div>
          )}

          {!isPro && (
            <div id="pro" style={{ borderTop: `1px solid ${SD.border}`, paddingTop: 20, marginTop: 4 }}>
              <div style={{ fontFamily: SD.mono, fontSize: 12, color: SD.accent,
                letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>
                With Pro
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 20px',
                display: 'flex', flexDirection: 'column', gap: 10 }}>
                {PRO_BENEFITS.map(b => (
                  <li key={b} style={{ display: 'flex', gap: 10, fontFamily: SD.mono,
                    fontSize: 13, color: SD.textSec, lineHeight: 1.6 }}>
                    <span style={{ color: SD.accent, flexShrink: 0 }}>✓</span>{b}
                  </li>
                ))}
              </ul>
              {yearly && (
                <fieldset disabled={loading !== null} style={{ border: 'none', padding: 0, margin: '0 0 20px',
                  minWidth: 0, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <legend className="sr-only">Billing</legend>
                  <PlanOption selected={interval === 'month'} onSelect={() => setBillingInterval('month')}
                    title={`Monthly · ${PRO_PRICE_LABEL}`} sub="Billed every month" />
                  <PlanOption selected={interval === 'year'} onSelect={() => setBillingInterval('year')}
                    title={`Yearly · ${PRO_YEARLY_LABEL}`}
                    sub={`Works out to ${PRO_YEARLY_PER_MONTH_LABEL}. Save ${PRO_YEARLY_SAVINGS_PCT}%`} />
                </fieldset>
              )}
              <SDButton
                onClick={handleUpgrade}
                style={{ fontSize: 12, padding: '12px 20px',
                  opacity: loading === 'upgrade' ? 0.6 : 1,
                  pointerEvents: loading ? 'none' : 'auto' }}>
                {loading === 'upgrade'
                  ? 'Redirecting to Stripe...'
                  : trialDays ? `Start ${trialDays}-day free trial →` : `Upgrade to Pro · ${priceLabel} →`}
              </SDButton>
              <div style={{ fontFamily: SD.mono, fontSize: 11, color: SD.textMuted, marginTop: 10, lineHeight: 1.7 }}>
                {trialDays
                  ? `Free for ${trialDays} days, then ${priceLabel}. Cancel ${trialEnd ? `before ${trialEnd}` : 'during the trial'} and you won't be charged.`
                  : 'Cancel anytime.'}
              </div>
              {stripeError && (
                <div style={{ marginTop: 12, fontFamily: SD.mono, fontSize: 12, color: SD.red }}>
                  Error: {stripeError}
                </div>
              )}
            </div>
          )}

          {isPro && (
            <div style={{ borderTop: `1px solid ${SD.border}`, paddingTop: 20, marginTop: 4,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              flexWrap: 'wrap', gap: 12 }}>
              <span style={{ fontFamily: SD.mono, fontSize: 12, color: SD.textMuted }}>
                Billing managed via Stripe
              </span>
              {hasStripeCustomer && (
                <SDButton ghost onClick={handleBillingPortal}
                  style={{ fontSize: 13, opacity: loading === 'billing' ? 0.6 : 1,
                    pointerEvents: loading ? 'none' : 'auto' }}>
                  {loading === 'billing' ? 'Opening...' : 'Manage Billing ↗'}
                </SDButton>
              )}
            </div>
          )}
        </div>

        {/* Profile card */}
        <div style={{ background: SD.surface, border: `1px solid ${SD.border}`,
          borderRadius: 4, padding: '24px' }}>
          <div style={{ fontFamily: SD.mono, fontSize: 12, color: SD.textMuted,
            letterSpacing: 2, textTransform: 'uppercase', marginBottom: 16 }}>Profile</div>
          <div style={{ display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <span style={{ fontFamily: SD.mono, fontSize: 12, color: SD.textSec,
              wordBreak: 'break-all' }}>{email}</span>
            <SDButton ghost onClick={handleSignOut}
              style={{ fontSize: 13, color: SD.red,
                borderColor: `${SD.red}44`,
                opacity: loading === 'signout' ? 0.6 : 1,
                pointerEvents: loading ? 'none' : 'auto' }}>
              {loading === 'signout' ? 'Signing out...' : 'Sign Out'}
            </SDButton>
          </div>
        </div>

        {/* Danger zone */}
        <div style={{ marginTop: 16, borderTop: `1px solid ${SD.border}`, paddingTop: 24 }}>
          <div style={{ fontFamily: SD.mono, fontSize: 12, color: SD.textMuted,
            letterSpacing: 2, textTransform: 'uppercase', marginBottom: 16 }}>Danger Zone</div>
          {!showDeleteConfirm ? (
            <SDButton ghost onClick={() => setShowDeleteConfirm(true)}
              style={{ fontSize: 12, padding: '7px 16px', color: SD.danger, borderColor: SD.danger + '4D' }}>
              Delete Account
            </SDButton>
          ) : (
            <div style={{ background: SD.dangerDim, border: `1px solid ${SD.danger}40`,
              borderRadius: 4, padding: '20px 24px' }}>
              <div style={{ fontFamily: SD.mono, fontSize: 13, color: SD.text, marginBottom: 8 }}>
                Delete your account?
              </div>
              <div style={{ fontFamily: SD.mono, fontSize: 13, color: SD.textSec, marginBottom: 20, lineHeight: 1.7 }}>
                This permanently deletes your library, setlists, wishlist, and gig history. This cannot be undone.
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <SDButton onClick={handleDeleteAccount}
                  style={{ fontSize: 13, background: SD.danger + '26',
                    borderColor: SD.danger + '66', color: SD.danger,
                    opacity: deleting ? 0.6 : 1, pointerEvents: deleting ? 'none' : 'auto' }}>
                  {deleting ? 'Deleting...' : 'Yes, delete everything'}
                </SDButton>
                <SDButton ghost onClick={() => setShowDeleteConfirm(false)} style={{ fontSize: 13 }}>
                  Cancel
                </SDButton>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
