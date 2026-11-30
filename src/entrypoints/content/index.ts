import './style.css';
import { browser } from 'wxt/browser';
import { defineContentScript } from 'wxt/utils/define-content-script';
import { SWAP_CLASS, applySwaps, readableTextNodes, restore } from '@/lib/dom';
import { PACKS } from '@/lib/pack';
import { isSiteDisabled } from '@/lib/sites';
import { getProgress, getSettings, markWord } from '@/lib/store';
import { createPlanner, type Swap, type WordState } from '@/lib/swap';
import { createCard } from './card';

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  async main() {
    let plan: ((text: string) => Swap[]) | null = null;
    const observer = new MutationObserver((records) => {
      for (const record of records) for (const node of record.addedNodes) swapIn(node);
    });

    function swapIn(root: Node) {
      if (!plan) return;
      for (const node of readableTextNodes(root)) applySwaps(node, plan(node.data));
      observer.takeRecords(); // our own edits are not new page content
    }

    async function render() {
      observer.disconnect();
      restore(document.body);
      plan = null;
      const settings = await getSettings();
      if (!settings.enabled || isSiteDisabled(settings.disabledSites, location.hostname)) return;
      const progress = await getProgress(settings.pack);
      plan = createPlanner(PACKS[settings.pack], { ...settings, progress });
      swapIn(document.body);
      observer.observe(document.body, { childList: true, subtree: true });
    }

    const card = createCard(async (el, state: WordState) => {
      const source = el.dataset.source!;
      if (state === 'known') restore(document.body, source);
      else for (const same of document.querySelectorAll<HTMLElement>(`.${SWAP_CLASS}[data-source="${source}"]`)) same.dataset.state = 'learning';
      await markWord(source, state);
    });

    document.addEventListener('click', (event) => {
      const el = (event.target as Element | null)?.closest?.(`.${SWAP_CLASS}`);
      if (el instanceof HTMLElement) {
        event.preventDefault();
        event.stopPropagation();
        card.show(el);
      } else if (!card.contains(event.target)) card.hide();
    }, true);

    browser.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes.settings) void render();
    });
    await render();
  },
});
