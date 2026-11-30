import { browser } from 'wxt/browser';
import { createCard } from '@/entrypoints/content/card';
import { localize, packLabel } from '@/lib/i18n';
import { applySwaps, readableTextNodes, restore } from '@/lib/dom';
import { PACKS, type Level, type PackId } from '@/lib/pack';
import { getSettings, setSettings } from '@/lib/store';
import { createPlanner } from '@/lib/swap';
import { DEMO_TEXT } from './demo';

localize();
document.title = document.querySelector('h1')!.textContent!;

const demo = document.getElementById('demo')!;
const pack = document.getElementById('pack') as HTMLSelectElement;
const choices = () => [...document.querySelectorAll<HTMLInputElement>('input[name="know"]')];
const chosenLevel = () => Number(choices().find((c) => c.checked)?.value ?? 1) as Level;

pack.replaceChildren(...(Object.keys(PACKS) as PackId[]).map((id) => new Option(packLabel(id), id)));

/** The demo uses the real planner and DOM code, with the pack and level the person picked. */
function renderDemo() {
  restore(demo);
  demo.textContent = DEMO_TEXT;
  const plan = createPlanner(PACKS[pack.value as PackId], { level: chosenLevel(), progress: {}, density: 'high' });
  for (const node of readableTextNodes(demo)) applySwaps(node, plan(node.data));
}

const card = createCard(async () => {}); // marking is for real pages; the demo only shows the card
document.addEventListener('click', (event) => {
  const el = (event.target as Element).closest<HTMLElement>('.wordtide-word');
  if (el) card.show(el);
  else if (!card.contains(event.target)) card.hide();
});

async function save() {
  await setSettings({ pack: pack.value as PackId, level: chosenLevel() });
  renderDemo();
}
pack.onchange = save;
for (const c of choices()) c.onchange = save;

document.getElementById('done')!.onclick = async () => {
  const tab = await browser.tabs.getCurrent();
  if (tab?.id !== undefined) await browser.tabs.remove(tab.id);
  else window.close();
};

const settings = await getSettings();
pack.value = settings.pack;
for (const c of choices()) c.checked = Number(c.value) === (settings.level >= 3 ? 3 : 1);
renderDemo();
