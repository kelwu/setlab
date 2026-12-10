// Steps a DJ takes toward Pro, logged to pro_events so the admin dashboard can
// show where people stop. Google Analytics counts some of these too, but ad
// blockers hide people from it and it can't be joined to Stripe by account.
//
// Only fixed categories are accepted. Trials and payments aren't logged here:
// Stripe already knows them (see pro-funnel-server.ts).

/** Steps the browser may report. */
export const CLIENT_PRO_EVENTS = ['pro_clicked', 'pitch_viewed'] as const;
/** Every step. The last two are only ever recorded by our own API routes. */
export const PRO_EVENTS = [...CLIENT_PRO_EVENTS, 'export_blocked', 'checkout_opened'] as const;

export type ClientProEvent = (typeof CLIENT_PRO_EVENTS)[number];
export type ProEvent = (typeof PRO_EVENTS)[number];

/** Where an upgrade link or button lives. Add new ones here or they're dropped. */
export const PRO_SOURCES = [
  'nav', 'avatar_menu', 'account',
  'setlist_export_limit', 'setlist_last_free_export', 'crate_last_free_export', 'library_last_free_export',
  'cue_export_setlist', 'cue_export_crate',
  'setlist', 'crate',
] as const;
export type ProSource = (typeof PRO_SOURCES)[number];

/** `source` from a request body, or null if it's missing or unknown. */
export function parseProSource(body: unknown): ProSource | null {
  const source = body && typeof body === 'object' ? (body as { source?: unknown }).source : undefined;
  return typeof source === 'string' && (PRO_SOURCES as readonly string[]).includes(source)
    ? source as ProSource
    : null;
}

/** Server side: what to record for a browser request, or null if it isn't valid. */
export function sanitizeClientProEvent(body: unknown): { event: ClientProEvent; props: { source?: ProSource } } | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const { event } = body as { event?: unknown };
  if (typeof event !== 'string' || !(CLIENT_PRO_EVENTS as readonly string[]).includes(event)) return null;
  const source = parseProSource(body);
  return { event: event as ClientProEvent, props: source ? { source } : {} };
}

/** Browser side: fire-and-forget. Never throws and never holds up the page. */
export function logProEvent(event: ClientProEvent, source?: ProSource): void {
  if (typeof window === 'undefined') return;
  try {
    fetch('/api/pro/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, source }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* logging must never break the page */
  }
}
