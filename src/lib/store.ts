import { browser } from 'wxt/browser';
import { PACKS, type Level, type PackId } from './pack';
import { nextLevel, type Density, type Progress, type WordState } from './swap';

export interface Settings {
  enabled: boolean;
  /** Hostnames where wordtide stays off. */
  disabledSites: string[];
  level: Level;
  density: Density;
  pack: PackId;
}

const DEFAULTS: Settings = { enabled: true, disabledSites: [], level: 1, density: 'medium', pack: 'en-es' };
const progressKey = (pack: PackId) => `progress:${pack}`;

export async function getSettings(): Promise<Settings> {
  const { settings } = await browser.storage.local.get('settings');
  return { ...DEFAULTS, ...(settings as Partial<Settings> | undefined) };
}

export async function setSettings(patch: Partial<Settings>): Promise<Settings> {
  const settings = { ...(await getSettings()), ...patch };
  await browser.storage.local.set({ settings });
  return settings;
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
