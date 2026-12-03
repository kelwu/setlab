import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loopsSendEventStrict } from '../loops';

const res = (status: number, body: unknown = {}, hdrs: Record<string, string> = {}) => ({
  ok: status >= 200 && status < 300,
  status,
  headers: new Headers(hdrs),
  json: async () => body,
});

let errSpy: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  process.env.LOOPS_API_KEY = 'test';
  errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  errSpy.mockRestore();
  delete process.env.LOOPS_API_KEY;
});

describe('loopsSendEventStrict', () => {
  it('accepts 200 and 409 (idempotent repeat)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res(200)));
    expect(await loopsSendEventStrict('a@b.co', 'ev')).toBe(true);
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res(409)));
    expect(await loopsSendEventStrict('a@b.co', 'ev')).toBe(true);
  });

  it('retries a 429 and a 5xx, then succeeds', async () => {
    const f = vi.fn()
      .mockResolvedValueOnce(res(429, {}, { 'retry-after': '0' }))
      .mockResolvedValueOnce(res(503))
      .mockResolvedValueOnce(res(200));
    vi.stubGlobal('fetch', f);
    expect(await loopsSendEventStrict('a@b.co', 'ev', { idempotencyKey: 'k' })).toBe(true);
    expect(f).toHaveBeenCalledTimes(3);
  });

  it('does not retry a 400 and logs the status and reason without the email', async () => {
    const f = vi.fn().mockResolvedValue(res(400, { success: false, message: 'Contact a@b.co is invalid' }));
    vi.stubGlobal('fetch', f);
    expect(await loopsSendEventStrict('a@b.co', 'ev')).toBe(false);
    expect(f).toHaveBeenCalledTimes(1);
    const line = errSpy.mock.calls.map(c => c.join(' ')).join('\n');
    expect(line).toContain('HTTP 400');
    expect(line).toContain('Contact [email] is invalid');
    expect(line).not.toContain('a@b.co');
  });

  it('gives up after repeated network errors', async () => {
    const f = vi.fn().mockRejectedValue(new Error('down'));
    vi.stubGlobal('fetch', f);
    expect(await loopsSendEventStrict('a@b.co', 'ev')).toBe(false);
    expect(f).toHaveBeenCalledTimes(3);
  });

  it('fails and logs when the key is missing', async () => {
    delete process.env.LOOPS_API_KEY;
    expect(await loopsSendEventStrict('a@b.co', 'ev')).toBe(false);
    expect(errSpy).toHaveBeenCalled();
  });
});
