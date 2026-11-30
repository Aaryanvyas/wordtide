import { beforeEach, describe, expect, it, vi } from 'vitest';

const data = new Map<string, unknown>();
vi.mock('wxt/browser', () => ({
  browser: {
    storage: {
      local: {
        get: async (key: string) => (data.has(key) ? { [key]: data.get(key) } : {}),
        set: async (items: Record<string, unknown>) => void Object.entries(items).forEach(([k, v]) => data.set(k, v)),
        remove: async (key: string) => void data.delete(key),
      },
    },
  },
}));

const { getSettings, setSettings, markWord, getProgress, clearWord, resetProgress, exportBackup, importBackup } = await import('../src/lib/store');
const { parseBackup } = await import('../src/lib/backup');

beforeEach(() => data.clear());

describe('taking marks back', () => {
  it('clears one word and leaves the rest and the level alone', async () => {
    await setSettings({ level: 3 });
    await markWord('house', 'known');
    await markWord('dog', 'learning');
    await clearWord('en-es', 'house');
    expect(await getProgress('en-es')).toEqual({ dog: 'learning' });
    expect((await getSettings()).level).toBe(3);
  });

  it('forgets every mark in one language only', async () => {
    await markWord('house', 'known');
    await setSettings({ pack: 'en-ja' });
    await markWord('book', 'known');
    await resetProgress('en-ja');
    expect(await getProgress('en-ja')).toEqual({});
    expect(await getProgress('en-es')).toEqual({ house: 'known' });
  });
});

describe('moving your data to another browser', () => {
  it('exports and imports settings, levels and marks in every language', async () => {
    await setSettings({ level: 4, density: 'low', disabledSites: ['example.com'] });
    await markWord('house', 'known');
    await setSettings({ pack: 'en-ja', level: 2 });
    await markWord('book', 'learning');
    const text = JSON.stringify(await exportBackup());

    data.clear();
    await importBackup(parseBackup(text));

    expect(await getSettings()).toMatchObject({ pack: 'en-ja', level: 2, density: 'low', disabledSites: ['example.com'] });
    expect(await getProgress('en-ja')).toEqual({ book: 'learning' });
    expect(await getProgress('en-es')).toEqual({ house: 'known' });
    await setSettings({ pack: 'en-es' });
    expect((await getSettings()).level).toBe(4);
  });

  it('replaces what was there, and keeps marks of languages the file does not mention', async () => {
    await markWord('house', 'known');
    await setSettings({ pack: 'en-ja' });
    await markWord('old', 'known');
    const backup = parseBackup(JSON.stringify({ app: 'wordtide', version: 1, settings: { pack: 'en-es' }, progress: { 'en-es': { dog: 'learning' } } }));
    await importBackup(backup);
    expect(await getProgress('en-es')).toEqual({ dog: 'learning' });
    expect(await getProgress('en-ja')).toEqual({ old: 'known' });
  });
});
