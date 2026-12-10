import 'server-only';
import { createAdminClient } from '@/lib/supabase/server';
import type { ProEvent } from './pro-events';

/** Records one step toward Pro. Never throws: logging must not break a request. */
export async function recordProEvent(
  userId: string,
  event: ProEvent,
  props: Record<string, string | boolean> = {},
): Promise<void> {
  try {
    const { error } = await createAdminClient().from('pro_events').insert({ user_id: userId, event, props });
    if (error) console.error('[pro-events]', error.message);
  } catch (err) {
    console.error('[pro-events]', err instanceof Error ? err.message : err);
  }
}
