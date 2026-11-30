import { LEVELS, PACKS, type Level, type PackId } from './pack';
import type { Stored } from './store';
import type { Density, Progress, WordState } from './swap';
import { normalizeHost } from './sites';

/** The file you get from "Export my data" in the options page. */
export interface Backup {
  app: 'wordtide';
  version: 1;
  exportedAt: string;
  settings: Omit<Stored, 'level'>;
  /** Word marks for each language, keyed by the English word. */
  progress: Partial<Record<PackId, Progress>>;
}

export type BackupErrorCode = 'notJson' | 'notBackup' | 'wrongVersion' | 'noSettings' | 'unknownLanguage';

/** `code` lets the settings page show the message in the person's language. `message` is English, for logs and tests. */
export class BackupError extends Error {
  constructor(
    readonly code: BackupErrorCode,
    message: string,
  ) {
    super(message);
  }
}

const MAX_SITES = 2000;
const MAX_WORDS = 100_000;
const DENSITIES: readonly Density[] = ['low', 'medium', 'high'];
const STATES: readonly WordState[] = ['known', 'learning'];
const WORD = /^[\p{L}\p{M}'-]{1,60}$/u;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const packIds = Object.keys(PACKS) as PackId[];

export function createBackup(settings: Omit<Stored, 'level'>, progress: Partial<Record<PackId, Progress>>, now = new Date()): Backup {
  return { app: 'wordtide', version: 1, exportedAt: now.toISOString(), settings, progress };
}

/**
 * Reads a backup file. Throws a BackupError with a message fit to show a person when the file is not
 * a wordtide backup. Anything it does not recognise inside a real backup (a language this version does
 * not have, a bad site name, a mark that is not known or learning) is left out rather than failing the import.
 */
export function parseBackup(text: string): Backup {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new BackupError('notJson', 'This is not a wordtide backup: the file is not valid JSON.');
  }
  if (!isRecord(raw) || raw.app !== 'wordtide') throw new BackupError('notBackup', 'This is not a wordtide backup.');
  if (raw.version !== 1) throw new BackupError('wrongVersion', 'This backup was made by a different version of wordtide and cannot be read.');
  const s = raw.settings;
  if (!isRecord(s)) throw new BackupError('noSettings', 'The backup has no settings.');

  const pack = packIds.find((id) => id === s.pack);
  if (!pack) throw new BackupError('unknownLanguage', 'The backup is for a language this version does not have.');
  const density = DENSITIES.find((d) => d === s.density) ?? 'medium';
  const sites = Array.isArray(s.disabledSites) ? s.disabledSites.slice(0, MAX_SITES) : [];
  const disabledSites = [...new Set(sites.map((site) => (typeof site === 'string' ? normalizeHost(site) : null)).filter((h): h is string => h !== null))];

  const rawLevels = isRecord(s.levels) ? s.levels : {};
  const levels: Partial<Record<PackId, Level>> = {};
  for (const id of packIds) {
    const level = LEVELS.find((l) => l === rawLevels[id]);
    if (level) levels[id] = level;
  }

  const progress: Partial<Record<PackId, Progress>> = {};
  if (isRecord(raw.progress)) {
    let total = 0;
    for (const id of packIds) {
      const marks = raw.progress[id];
      if (!isRecord(marks)) continue;
      const clean: Record<string, WordState> = {};
      for (const [word, state] of Object.entries(marks)) {
        const valid = STATES.find((v) => v === state);
        if (!valid || !WORD.test(word) || ++total > MAX_WORDS) continue;
        clean[word] = valid;
      }
      progress[id] = clean;
    }
  }

  return {
    app: 'wordtide',
    version: 1,
    exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : '',
    settings: { enabled: s.enabled !== false, disabledSites, density, pack, levels },
    progress,
  };
}
