// Steps of a Serato → Rekordbox converter visit, logged to converter_events so
// we can see which DJs actually used the converter and how far they got. The
// converter itself runs in the browser; this is its only server-side record.
//
// Only counts and fixed categories are accepted — never file paths, titles or
// cue data — so the log can't leak anything about a DJ's library.

export const CONVERTER_EVENTS = [
  'opened',          // /convert mounted (one per visit)
  'folder_picked',   // a Serato library was read from the chosen folder
  'folder_rejected', // the folder had no Serato library, or couldn't be read
  'scan_started',
  'scan_completed',  // also fires after "Stop and review what's done"
  'scan_failed',
  'downloaded',      // the Rekordbox XML was generated and downloaded
] as const;

export type ConverterEvent = (typeof CONVERTER_EVENTS)[number];
export type ConverterProps = Record<string, number | string | boolean>;

export interface ConverterEventRow {
  run_id: string;
  event: ConverterEvent;
  props: ConverterProps;
}

const COUNT_PROPS = new Set(['tracks', 'crates', 'found', 'tracks_with_cues', 'cues', 'playlists']);
const TEXT_PROPS = new Map<string, readonly string[]>([
  ['mode', ['library', 'crates']],
  ['reason', ['no_serato', 'read_error', 'cancelled', 'error']],
]);
const FLAG_PROPS = new Set(['mobile']);
const MAX_COUNT = 10_000_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Server side: the row to insert, or null if the request isn't a valid event. */
export function sanitizeConverterEvent(body: unknown): ConverterEventRow | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const { runId, event, props } = body as Record<string, unknown>;
  if (typeof runId !== 'string' || !UUID.test(runId)) return null;
  if (typeof event !== 'string' || !(CONVERTER_EVENTS as readonly string[]).includes(event)) return null;

  const clean: ConverterProps = {};
  if (props && typeof props === 'object' && !Array.isArray(props)) {
    for (const [key, value] of Object.entries(props as Record<string, unknown>)) {
      if (COUNT_PROPS.has(key)) {
        if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
          clean[key] = Math.min(MAX_COUNT, Math.round(value));
        }
      } else if (TEXT_PROPS.has(key)) {
        if (typeof value === 'string' && TEXT_PROPS.get(key)!.includes(value)) clean[key] = value;
      } else if (FLAG_PROPS.has(key)) {
        if (typeof value === 'boolean') clean[key] = value;
      }
    }
  }
  return { run_id: runId.toLowerCase(), event: event as ConverterEvent, props: clean };
}

/** Phones and tablets can't pick a Serato folder, so the visit log notes them. */
export function isMobileDevice(userAgent: string, maxTouchPoints = 0): boolean {
  if (/Mobi|Android|iPhone|iPad|iPod/i.test(userAgent)) return true;
  // iPadOS reports itself as a Mac; a touch screen gives it away.
  return /Macintosh/.test(userAgent) && maxTouchPoints > 1;
}

/** Browser side: fire-and-forget. Never throws and never holds up the converter. */
export function logConverterEvent(runId: string, event: ConverterEvent, props: ConverterProps = {}): void {
  try {
    fetch('/api/convert/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ runId, event, props }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* logging must never break converting */
  }
}
