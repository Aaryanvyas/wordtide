import { browser } from 'wxt/browser';
import { PACKS, type Level } from '@/lib/pack';
import { getProgress, getSettings, setSettings } from '@/lib/store';
import type { Density } from '@/lib/swap';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const enabled = $<HTMLInputElement>('enabled');
const siteOff = $<HTMLInputElement>('siteOff');
const level = $<HTMLSelectElement>('level');
const density = $<HTMLSelectElement>('density');

const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
const host = tab?.url?.startsWith('http') ? new URL(tab.url).hostname : null;

async function show() {
  const settings = await getSettings();
  const progress = Object.values(await getProgress(settings.pack));
  $('pack').textContent = PACKS[settings.pack].label;
  $('site').textContent = host ?? 'this page';
  enabled.checked = settings.enabled;
  siteOff.disabled = host === null;
  siteOff.checked = host !== null && settings.disabledSites.includes(host);
  level.value = String(settings.level);
  density.value = settings.density;
  $('known').textContent = String(progress.filter((s) => s === 'known').length);
  $('learning').textContent = String(progress.filter((s) => s === 'learning').length);
}

enabled.onchange = () => setSettings({ enabled: enabled.checked });
level.onchange = () => setSettings({ level: Number(level.value) as Level });
density.onchange = () => setSettings({ density: density.value as Density });
siteOff.onchange = async () => {
  if (!host) return;
  const sites = new Set((await getSettings()).disabledSites);
  if (siteOff.checked) sites.add(host);
  else sites.delete(host);
  await setSettings({ disabledSites: [...sites] });
};

await show();
