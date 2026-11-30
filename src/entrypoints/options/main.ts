import { browser } from 'wxt/browser';
import { LEVELS, PACKS, type PackId } from '@/lib/pack';
import { BackupError, parseBackup, type BackupErrorCode } from '@/lib/backup';
import { localize, packLabel, t, type MessageKey } from '@/lib/i18n';
import { normalizeHost } from '@/lib/sites';
import { clearWord, exportBackup, getProgress, getSettings, importBackup, resetProgress, setSettings } from '@/lib/store';
import type { Density } from '@/lib/swap';
import type { Level } from '@/lib/pack';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const pack = $<HTMLSelectElement>('pack');
const level = $<HTMLSelectElement>('level');

localize();
document.title = t('optionsTitle');
for (const list of document.querySelectorAll<HTMLElement>('.chips')) list.dataset.empty = t('optionsNone');

pack.replaceChildren(...(Object.keys(PACKS) as PackId[]).map((id) => new Option(packLabel(id), id)));
level.replaceChildren(...LEVELS.map((l) => new Option(l === 1 ? t('levelMostCommon') : l === 6 ? t('levelRarest') : String(l), String(l))));
$('version').textContent = `v${browser.runtime.getManifest().version}`;

const BACKUP_ERROR: Record<BackupErrorCode, MessageKey> = {
  notJson: 'backupNotJson',
  notBackup: 'backupNotBackup',
  wrongVersion: 'backupWrongVersion',
  noSettings: 'backupNoSettings',
  unknownLanguage: 'backupUnknownLanguage',
};

function setStatus(id: string, text: string, error = false) {
  const el = $(id);
  el.textContent = text;
  el.classList.toggle('error', error);
}

function chip(label: string, onClick: () => void, title: string) {
  const li = document.createElement('li');
  const button = Object.assign(document.createElement('button'), { type: 'button', textContent: label, title });
  button.onclick = onClick;
  li.append(button);
  return li;
}

async function show() {
  const settings = await getSettings();
  const progress = await getProgress(settings.pack);
  pack.value = settings.pack;
  $<HTMLInputElement>('enabled').checked = settings.enabled;
  level.value = String(settings.level);
  $<HTMLSelectElement>('density').value = settings.density;

  $('sites').replaceChildren(
    ...settings.disabledSites.map((site) =>
      chip(site, async () => {
        await setSettings({ disabledSites: settings.disabledSites.filter((s) => s !== site) });
        setStatus('site-status', t('optionsSiteBack', site));
      }, t('optionsTurnOnAt', site)),
    ),
  );

  $('words-pack').textContent = packLabel(settings.pack);
  for (const state of ['known', 'learning'] as const) {
    const words = Object.entries(progress).filter(([, s]) => s === state).map(([w]) => w).sort();
    $(`${state}-count`).textContent = String(words.length);
    $(state).replaceChildren(...words.map((w) => chip(w, () => clearWord(settings.pack, w), t('optionsTakeBack', w))));
  }
}

pack.onchange = () => setSettings({ pack: pack.value as PackId });
$<HTMLInputElement>('enabled').onchange = (e) => setSettings({ enabled: (e.target as HTMLInputElement).checked });
level.onchange = () => setSettings({ level: Number(level.value) as Level });
$<HTMLSelectElement>('density').onchange = (e) => setSettings({ density: (e.target as HTMLSelectElement).value as Density });

$<HTMLFormElement>('add-site').onsubmit = async (event) => {
  event.preventDefault();
  const input = $<HTMLInputElement>('site-input');
  const host = normalizeHost(input.value);
  if (!host) return setStatus('site-status', t('optionsSiteInvalid'), true);
  const { disabledSites } = await getSettings();
  if (disabledSites.includes(host)) return setStatus('site-status', t('optionsSiteAlready', host));
  await setSettings({ disabledSites: [...disabledSites, host] });
  input.value = '';
  setStatus('site-status', t('optionsSiteOff', host));
};

$('export').onclick = async () => {
  const backup = await exportBackup();
  const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: `wordtide-backup-${backup.exportedAt.slice(0, 10)}.json` });
  link.click();
  URL.revokeObjectURL(url);
  setStatus('data-status', t('optionsBackupSaved'));
};

const file = $<HTMLInputElement>('import-file');
$('import').onclick = () => file.click();
file.onchange = async () => {
  const chosen = file.files?.[0];
  file.value = '';
  if (!chosen) return;
  try {
    if (chosen.size > 10_000_000) return setStatus('data-status', t('optionsImportTooBig'), true);
    const backup = parseBackup(await chosen.text());
    const words = Object.values(backup.progress).reduce((n, marks) => n + Object.keys(marks ?? {}).length, 0);
    if (!confirm(t('optionsImportConfirm', words))) return;
    await importBackup(backup);
    setStatus('data-status', t('optionsImported', words));
  } catch (error) {
    setStatus('data-status', error instanceof BackupError ? t(BACKUP_ERROR[error.code]) : t('optionsReadFail'), true);
  }
};

$('reset').onclick = async () => {
  const { pack: id } = await getSettings();
  if (!confirm(t('optionsResetConfirm', packLabel(id)))) return;
  await resetProgress(id);
  setStatus('data-status', t('optionsResetDone'));
};

browser.storage.onChanged.addListener((_changes, area) => {
  if (area === 'local') void show();
});
await show();
