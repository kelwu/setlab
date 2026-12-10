import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { sanitizeClientProEvent } from '@/lib/setdrop/pro-events';
import { recordProEvent } from '@/lib/setdrop/pro-events-server';

export const maxDuration = 10;

// POST /api/pro/event — records a step toward Pro for the signed-in DJ. The user
// id comes from the session, never from the request body.
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const row = sanitizeClientProEvent(await req.json().catch(() => null));
  if (!row) return NextResponse.json({ error: 'Invalid event' }, { status: 400 });

  await recordProEvent(user.id, row.event, row.props);
  return new NextResponse(null, { status: 204 });
}
