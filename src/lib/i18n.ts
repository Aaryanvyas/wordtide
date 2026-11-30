import { browser } from 'wxt/browser';
import en from '../../public/_locales/en/messages.json';
import type { PackId } from './pack';

/** Every message name. Misspell one in code and the build fails. HTML uses `data-i18n` attributes, which a test checks. */
export type MessageKey = keyof typeof en;

interface Message {
  message: string;
  placeholders?: Record<string, { content: string }>;
}
const english: Record<string, Message> = en;

/** What the browser's i18n API does, minus the typings WXT adds for message names. */
const getMessage = (key: string, values: string[]): string => {
  try {
    return (browser?.i18n?.getMessage as ((k: string, v?: string[]) => string) | undefined)?.(key, values) ?? '';
  } catch {
    return '';
  }
};

/** Fills `$NAME$` the way the browser does, for when the browser has nothing (tests, or a message missing from a locale). */
function format(entry: Message, values: string[]): string {
  return entry.message.replace(/\$([A-Za-z0-9_]+)\$/g, (_, name: string) => {
    const content = entry.placeholders?.[name.toLowerCase()]?.content ?? '';
    return values[Number(content.replace('$', '')) - 1] ?? '';
  });
}

/** The message in the browser's language, or English. `values` fill the `$1`, `$2` placeholders. */
export function t(key: MessageKey, ...values: (string | number)[]): string {
  const strings = values.map(String);
  return getMessage(key, strings) || format(english[key]!, strings);
}

const PACK_LABEL: Record<PackId, MessageKey> = { 'en-es': 'packEnEs', 'en-ja': 'packEnJa' };
export const packLabel = (id: PackId): string => t(PACK_LABEL[id]);

/**
 * Translates a page from its `data-i18n*` attributes:
 *  - `data-i18n` holds a message name and sets the text,
 *  - `data-i18n-label`, `-placeholder` and `-title` set that attribute,
 *  - `data-i18n-rich` holds a message name and puts the elements marked `data-slot` where the message has `{name}`.
 */
export function localize(root: Document | Element = document): void {
  const doc = root.ownerDocument ?? (root as Document);
  const attributes = { label: 'aria-label', placeholder: 'placeholder', title: 'title' };
  for (const el of root.querySelectorAll<HTMLElement>('[data-i18n]')) el.textContent = t(el.dataset.i18n as MessageKey);
  for (const [name, attribute] of Object.entries(attributes)) {
    for (const el of root.querySelectorAll<HTMLElement>(`[data-i18n-${name}]`)) el.setAttribute(attribute, t(el.getAttribute(`data-i18n-${name}`) as MessageKey));
  }
  for (const el of root.querySelectorAll<HTMLElement>('[data-i18n-rich]')) {
    const slots = new Map([...el.querySelectorAll<HTMLElement>('[data-slot]')].map((slot) => [slot.dataset.slot!, slot]));
    const parts = t(el.dataset.i18nRich as MessageKey).split(/\{(\w+)\}/);
    el.replaceChildren(...parts.map((part, i) => (i % 2 === 0 ? doc.createTextNode(part) : (slots.get(part) ?? doc.createTextNode('')))));
  }
  if (root === doc) doc.documentElement.lang = browser?.i18n?.getUILanguage?.() ?? 'en';
}
