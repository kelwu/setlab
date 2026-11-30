import { describe, expect, it } from 'vitest';
import { onePerSong } from '../song-key';

const t = (id: string, artist: string, title: string) => ({ id, artist, title });
const ids = (list: { id: string }[]) => list.map(x => x.id);

describe('onePerSong', () => {
  const versions = [
    t('clean', '2 Chainz & Lil Wayne ft Usher', 'Transparency (Clean)'),
    t('other', 'UGK ft Outkast', 'International Players Anthem (Clean)'),
    t('introDirty', '2 Chainz & Lil Wayne ft Usher', 'Transparency (Intro Dirty)'),
    t('cleanExt', '2 Chainz & Lil Wayne ft Usher', 'Transparency (Clean Extended)'),
  ];
  it('keeps one version per song, preferring extended, in first-seen order', () => {
    expect(ids(onePerSong(versions))).toEqual(['cleanExt', 'other']);
  });
  it('prefers clean when asked', () => {
    const list = [t('d', 'A', 'Song (Dirty Extended)'), t('c', 'A', 'Song (Clean)')];
    expect(ids(onePerSong(list, true))).toEqual(['c']);
    expect(ids(onePerSong(list, false))).toEqual(['d']);
  });
  it('keeps remixes and different artists apart', () => {
    const list = [t('1', 'A', 'Song'), t('2', 'A', 'Song (Someone Remix)'), t('3', 'B', 'Song')];
    expect(ids(onePerSong(list))).toEqual(['1', '2', '3']);
  });
  it('never merges tracks whose title cannot be read', () => {
    const list = [t('1', 'A', ''), t('2', 'A', ''), { id: '3', artist: null, title: null }, t('4', 'A', '残酷')];
    expect(ids(onePerSong(list))).toEqual(['1', '2', '3', '4']);
  });
});
