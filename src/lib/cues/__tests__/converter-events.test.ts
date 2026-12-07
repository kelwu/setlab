import { describe, it, expect } from 'vitest';
import { sanitizeConverterEvent, isMobileDevice } from '../converter-events';

const RUN = '3f2b8c1e-9a4d-4e6f-8b7a-1c2d3e4f5a6b';

describe('sanitizeConverterEvent', () => {
  it('keeps a valid event with its counts and categories', () => {
    expect(sanitizeConverterEvent({
      runId: RUN, event: 'scan_started', props: { mode: 'crates', tracks: 412 },
    })).toEqual({ run_id: RUN, event: 'scan_started', props: { mode: 'crates', tracks: 412 } });
  });

  it('rejects unknown events, bad run ids and non-objects', () => {
    expect(sanitizeConverterEvent({ runId: RUN, event: 'deleted_everything' })).toBeNull();
    expect(sanitizeConverterEvent({ runId: 'not-a-uuid', event: 'opened' })).toBeNull();
    expect(sanitizeConverterEvent({ event: 'opened' })).toBeNull();
    expect(sanitizeConverterEvent(null)).toBeNull();
    expect(sanitizeConverterEvent([RUN, 'opened'])).toBeNull();
  });

  it('drops anything that could carry library contents', () => {
    const row = sanitizeConverterEvent({
      runId: RUN,
      event: 'downloaded',
      props: {
        tracks: 1200, playlists: 14,
        filePath: '/Users/dj/Music/a.mp3', // not an allowed key
        title: 'Some Track',               // not an allowed key
        cues: 'lots',                      // allowed key, wrong type
        reason: 'something else',          // allowed key, not an allowed value
        mobile: 'yes',                     // allowed key, wrong type
      },
    });
    expect(row?.props).toEqual({ tracks: 1200, playlists: 14 });
  });

  it('rounds and caps counts, and ignores negatives and non-finite numbers', () => {
    const row = sanitizeConverterEvent({
      runId: RUN, event: 'scan_completed',
      props: { tracks: 10.6, cues: 1e12, tracks_with_cues: -3, crates: Infinity },
    });
    expect(row?.props).toEqual({ tracks: 11, cues: 10_000_000 });
  });

  it('is not fooled by inherited property names', () => {
    const row = sanitizeConverterEvent({
      runId: RUN, event: 'opened', props: JSON.parse('{"constructor":"x","__proto__":{"mobile":true},"mobile":false}'),
    });
    expect(row?.props).toEqual({ mobile: false });
  });

  it('lower-cases the run id', () => {
    expect(sanitizeConverterEvent({ runId: RUN.toUpperCase(), event: 'opened' })?.run_id).toBe(RUN);
  });
});

describe('isMobileDevice', () => {
  it('spots phones, Android tablets and iPads', () => {
    expect(isMobileDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148')).toBe(true);
    expect(isMobileDevice('Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36')).toBe(true);
    expect(isMobileDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', 5)).toBe(true);
  });
  it('treats desktop browsers as desktop', () => {
    expect(isMobileDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', 0)).toBe(false);
    expect(isMobileDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0')).toBe(false);
  });
});
