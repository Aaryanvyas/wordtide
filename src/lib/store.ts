import { browser } from 'wxt/browser';
import { PACKS, type Level, type PackId } from './pack';
import { createBackup, type Backup } from './backup';
import { nextLevel, type Density, type Progress, type WordState } from './swap';

/** What the rest of the extension sees. `level` is the level in the current `pack`. */
export interface Settings {
  enabled: boolean;
  /** Hostnames where wordtide stays off. */
  disabledSites: string[];
  level: Level;
  density: Density;
  pack: PackId;
}

/** What is saved. Each pack keeps its own level. `level` is the single level that version 0.1.0 saved for English to Spanish. */
export interface Stored extends Omit<Settings, 'level'> {
  levels: Partial<Record<PackId, Level>>;
  level?: Level;
}

const DEFAULTS: Stored = { enabled: true, disabledSites: [], density: 'medium', pack: 'en-es', levels: {} };
const progressKey = (pack: PackId) => `progress:${pack}`;

async function getStored(): Promise<Stored> {
  const { settings } = await browser.storage.local.get('settings');
  return { ...DEFAULTS, ...(settings as Partial<Stored> | undefined) };
}

export async function getSettings(): Promise<Settings> {
  const { level: legacy, levels, ...rest } = await getStored();
  return { ...rest, level: levels[rest.pack] ?? (rest.pack === 'en-es' ? legacy : undefined) ?? 1 };
}

export async function setSettings(patch: Partial<Settings>): Promise<Settings> {
  const { level, ...rest } = patch;
  const stored = await getStored();
  const pack = rest.pack ?? stored.pack;
  const next: Stored = { ...stored, ...rest };
  if (level !== undefined) next.levels = { ...stored.levels, [pack]: level };
  await browser.storage.local.set({ settings: next });
  return getSettings();
}

export async function getProgress(pack: PackId): Promise<Progress> {
  const key = progressKey(pack);
  const stored = await browser.storage.local.get(key);
  return (stored[key] as Progress | undefined) ?? {};
}

/** Records a mark and moves the level up when the marks say it is too easy. */
export async function markWord(source: string, state: WordState): Promise<void> {
  const settings = await getSettings();
  const progress = { ...(await getProgress(settings.pack)), [source]: state };
  await browser.storage.local.set({ [progressKey(settings.pack)]: progress });
  const level = nextLevel(settings.level, PACKS[settings.pack], progress);
  if (level !== settings.level) await setSettings({ level });
}

/** Takes a mark back, so the word can show up again. Does not change your level. */
export async function clearWord(pack: PackId, source: string): Promise<void> {
  const { [source]: _removed, ...rest } = await getProgress(pack);
  await browser.storage.local.set({ [progressKey(pack)]: rest });
}

/** Forgets every mark for one language. Settings stay. */
export async function resetProgress(pack: PackId): Promise<void> {
  await browser.storage.local.remove(progressKey(pack));
}

export async function exportBackup(): Promise<Backup> {
  const { level: _legacy, ...settings } = await getStored();
  const progress = Object.fromEntries(await Promise.all((Object.keys(PACKS) as PackId[]).map(async (id) => [id, await getProgress(id)] as const)));
  return createBackup(settings, progress);
}

/** Replaces settings, and the marks of every language in the backup, with what the backup holds. */
export async function importBackup(backup: Backup): Promise<void> {
  const writes: Record<string, unknown> = { settings: { ...DEFAULTS, ...backup.settings } };
  for (const [id, marks] of Object.entries(backup.progress)) writes[progressKey(id as PackId)] = marks;
  await browser.storage.local.set(writes);
}
