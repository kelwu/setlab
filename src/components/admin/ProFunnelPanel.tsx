import React from 'react';
import { SD } from '@/lib/setdrop/constants';
import type { AdminUserRow } from '@/lib/admin-data';
import type { ProStats } from '@/lib/setdrop/pro-funnel-server';
import type { FunnelStep } from '@/lib/setdrop/pro-funnel';

const STEPS: { key: FunnelStep; label: string }[] = [
  { key: 'saw_offer', label: 'Considered Pro' },
  { key: 'opened_checkout', label: 'Opened checkout' },
  { key: 'started', label: 'Started trial or plan' },
  { key: 'paid', label: 'Paid' },
];

const SOURCE_LABELS: Record<string, string> = {
  nav: 'Try Pro button',
  avatar_menu: 'Avatar menu',
  account: 'Account page',
  setlist_export_limit: 'Set export limit',
  setlist_last_free_export: 'Last free set export',
  crate_last_free_export: 'Last free crate export',
  library_last_free_export: 'Last free library export',
  cue_export_setlist: 'Hot cues (set)',
  cue_export_crate: 'Hot cues (crate)',
  setlist: 'Set export limit',
  crate: 'Crate export limit',
};

const MAX_PEOPLE = 25;

export function ProFunnelPanel({ pro, users }: { pro: ProStats; users: AdminUserRow[] }) {
  const emailById = new Map(users.map(u => [u.id, u.email]));
  const f = pro.funnel;
  const top = f?.counts.saw_offer ?? 0;

  return (
    <div style={{ background: SD.surface, border: `1px solid ${SD.border}`, borderRadius: SD.r3, padding: '16px 20px', marginBottom: 28 }}>
      <div style={{ fontFamily: SD.mono, fontSize: SD.t10, letterSpacing: 2, textTransform: 'uppercase', color: SD.textMuted, marginBottom: 12 }}>
        Pro funnel · last 30 days · people, not clicks
      </div>

      {pro.problem && (
        <div style={{ fontFamily: SD.mono, fontSize: SD.t12, color: SD.danger }}>{pro.problem}</div>
      )}

      {f && (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {STEPS.map(({ key, label }, i) => {
              const n = f.counts[key];
              const next = STEPS[i + 1] ? f.counts[STEPS[i + 1].key] : n;
              return (
                <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: SD.mono, fontSize: SD.t12 }}>
                  <span style={{ width: 170, flexShrink: 0, color: SD.textSec }}>{label}</span>
                  <div style={{ flex: 1, minWidth: 40, height: 10, background: SD.surface3, borderRadius: 2 }}>
                    <div style={{ height: '100%', borderRadius: 2, background: SD.accent, width: top ? `${(n / top) * 100}%` : 0 }} />
                  </div>
                  <span style={{ width: 32, flexShrink: 0, textAlign: 'right', color: SD.text }}>{n}</span>
                  <span style={{ width: 150, flexShrink: 0, color: SD.textMuted }}>
                    {n > next ? `${n - next} got no further` : ''}
                  </span>
                </div>
              );
            })}
          </div>

          <div style={{ fontFamily: SD.mono, fontSize: SD.t11, color: SD.textMuted, marginTop: 12 }}>
            Along the way: {f.hitLimit} hit the export limit · {f.clickedPro} clicked an upgrade link · {f.sawPitch} saw the pitch
          </div>

          {f.people.length === 0 ? (
            <div style={{ fontFamily: SD.mono, fontSize: SD.t12, color: SD.textMuted, marginTop: 14 }}>
              Nobody has taken a step toward Pro yet.
            </div>
          ) : (
            <div style={{ marginTop: 14, borderTop: `1px solid ${SD.border}`, paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 7 }}>
              {f.people.slice(0, MAX_PEOPLE).map(p => (
                <div key={p.userId} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontFamily: SD.mono, fontSize: SD.t12 }}>
                  <span style={{ flex: '1 1 200px', color: SD.text, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {emailById.get(p.userId) ?? '—'}
                  </span>
                  <span style={{ flex: '1 1 200px', color: p.step === 'paid' || p.step === 'started' ? SD.accent : SD.textSec }}>{p.status}</span>
                  <span style={{ flex: '1 1 150px', color: SD.textMuted }}>{p.source ? `via ${SOURCE_LABELS[p.source] ?? p.source}` : ''}</span>
                  <span style={{ width: 60, textAlign: 'right', color: SD.textMuted }}>
                    {new Date(p.lastAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/Los_Angeles' })}
                  </span>
                </div>
              ))}
              {f.people.length > MAX_PEOPLE && (
                <div style={{ fontFamily: SD.mono, fontSize: SD.t11, color: SD.textMuted }}>
                  and {f.people.length - MAX_PEOPLE} more
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
