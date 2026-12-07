import { NextRequest, NextResponse } from 'next/server';
import { createClient, createAdminClient } from '@/lib/supabase/server';
import { sanitizeConverterEvent } from '@/lib/cues/converter-events';

export const maxDuration = 10;

// POST /api/convert/event — records one step of a Serato → Rekordbox converter
// visit for the signed-in DJ. The converter runs entirely in the browser, so
// this is the only record that someone used it. Counts and fixed categories
// only; the sanitizer drops anything else. converter_events is service-role
// only (RLS on, no policies), so the insert goes through the admin client with
// the user id taken from the session, never from the request body.
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }); }
  const row = sanitizeConverterEvent(body);
  if (!row) return NextResponse.json({ error: 'Invalid event' }, { status: 400 });

  try {
    const { error } = await createAdminClient().from('converter_events').insert({ user_id: user.id, ...row });
    if (error) console.error('[convert/event]', error.message);
  } catch (err) {
    // Logging must never break converting; the browser ignores the response.
    console.error('[convert/event]', err instanceof Error ? err.message : err);
  }
  return new NextResponse(null, { status: 204 });
}
