import enEs from '../packs/en-es.json';

/** Levels are frequency bands: 1 holds the most common words, 6 the rarest. */
export const LEVELS = [1, 2, 3, 4, 5, 6] as const;
export type Level = (typeof LEVELS)[number];

export interface Entry {
  /** Lowercase word as it appears on pages in the pack's source language. */
  source: string;
  /** Word shown in its place, in the language being learned. */
  target: string;
  level: Level;
  /** Pronunciation for scripts that need one (kana for Japanese). Unused by en-es. */
  reading?: string;
}

export interface LanguagePack {
  id: string;
  label: string;
  /** Matches one word of the source language. Must use the `g` flag. */
  wordPattern: RegExp;
  entries: ReadonlyMap<string, Entry>;
}

function pack(id: string, label: string, wordPattern: RegExp, entries: Entry[]): LanguagePack {
  return { id, label, wordPattern, entries: new Map(entries.map((e) => [e.source, e])) };
}

export const PACKS = {
  'en-es': pack('en-es', 'English → Spanish', /[A-Za-z]+(?:'[A-Za-z]+)?/g, enEs as Entry[]),
} satisfies Record<string, LanguagePack>;

export type PackId = keyof typeof PACKS;
