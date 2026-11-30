import { describe, expect, it } from 'vitest';
import { appleTopSongsUrl, parseAppleTopSongs } from '../apple-chart';

const NOW = Date.parse('2026-11-30T00:00:00Z');
const entry = (title: string, released: string) => ({
  'im:name': { label: title },
  'im:artist': { label: 'Artist' },
  'im:image': [{ label: 'https://x/a/55x55bb.png' }, { label: 'https://x/a/170x170bb.png' }],
  'im:releaseDate': { label: released },
});

describe('parseAppleTopSongs', () => {
  it('lists recent releases first, keeping chart order within each group', () => {
    const data = { feed: { entry: [
      entry('Old 1', '1995-01-01'), entry('New 1', '2026-10-01'),
      entry('Old 2', '2007-01-01'), entry('New 2', '2025-12-01'),
    ] } };
    expect(parseAppleTopSongs(data, 3, NOW).map(s => s.title)).toEqual(['New 1', 'New 2', 'Old 1']);
  });
  it('upsizes the largest artwork', () => {
    const data = { feed: { entry: [entry('A', '2026-01-01')] } };
    expect(parseAppleTopSongs(data, 10, NOW)[0].artworkUrl).toBe('https://x/a/300x300bb.png');
  });
  it('handles a single entry object, an empty feed and junk', () => {
    expect(parseAppleTopSongs({ feed: { entry: entry('Solo', '2026-01-01') } }, 10, NOW)).toHaveLength(1);
    expect(parseAppleTopSongs({ feed: {} })).toEqual([]);
    expect(parseAppleTopSongs(null)).toEqual([]);
  });
  it('asks for the requested genre', () => {
    expect(appleTopSongsUrl(18)).toContain('genre=18/');
  });
});
