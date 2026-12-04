import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loopsSendEventStrict } from '../loops';

beforeEach(() => { process.env.LOOPS_API_KEY = 'test'; });
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); delete process.env.LOOPS_API_KEY; });

const respond = (status: number, body?: unknown) =>
  vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => { if (body === undefined) throw new Error('no body'); return body; },
  });

describe('loopsSendEventStrict', () => {
  it('accepts a 200 and treats a repeated idempotency key (409) as sent', async () => {
    vi.stubGlobal('fetch', respond(200, {}));
    expect(await loopsSendEventStrict('a@b.co', 'e')).toBe(true);
    vi.stubGlobal('fetch', respond(409, {}));
    expect(await loopsSendEventStrict('a@b.co', 'e')).toBe(true);
  });

  it('logs the status and message without the email address when Loops refuses', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', respond(400, { message: 'Contact a@b.co is unsubscribed' }));
    expect(await loopsSendEventStrict('a@b.co', 're_engagement_import')).toBe(false);
    const line = String(err.mock.calls[0][0]);
    expect(line).toContain('re_engagement_import rejected: HTTP 400');
    expect(line).toContain('[email]');
    expect(line).not.toContain('a@b.co');
  });

  it('still logs the status when the refusal has no JSON body, and on a network error', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', respond(500));
    expect(await loopsSendEventStrict('a@b.co', 'e')).toBe(false);
    expect(String(err.mock.calls[0][0])).toContain('HTTP 500');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')));
    expect(await loopsSendEventStrict('a@b.co', 'e')).toBe(false);
    expect(String(err.mock.calls[1][0])).toContain('failed');
  });
});
