// Apple's iTunes "top songs" feed, which (unlike the newer most-played RSS) actually
// filters by genre. It mixes catalog favorites with new releases, so recent releases
// are listed first to keep the dashboard's "trending" meaningful.

export interface AppleChartSong {
  artist: string;
  title: string;
  artworkUrl?: string;
}

interface Entry {
  'im:name'?: { label?: string };
  'im:artist'?: { label?: string };
  'im:image'?: Array<{ label?: string }>;
  'im:releaseDate'?: { label?: string };
}

const RECENT_MS = 540 * 24 * 60 * 60 * 1000; // about 18 months

export const appleTopSongsUrl = (genreId: number) =>
  `https://itunes.apple.com/us/rss/topsongs/limit=100/genre=${genreId}/json`;

export function parseAppleTopSongs(data: unknown, limit = 10, now = Date.now()): AppleChartSong[] {
  const raw = (data as { feed?: { entry?: Entry | Entry[] } } | null)?.feed?.entry;
  const entries: Entry[] = raw ? [raw].flat() : [];
  const isRecent = (e: Entry) => {
    const released = Date.parse(e['im:releaseDate']?.label ?? '');
    return Number.isFinite(released) && now - released <= RECENT_MS;
  };
  // Chart order is kept inside each group.
  return [...entries.filter(isRecent), ...entries.filter(e => !isRecent(e))]
    .map(e => ({
      artist: e['im:artist']?.label ?? '',
      title: e['im:name']?.label ?? '',
      artworkUrl: e['im:image']?.at(-1)?.label?.replace(/\/\d+x\d+bb/, '/300x300bb'),
    }))
    .filter(s => s.artist && s.title)
    .slice(0, limit);
}
