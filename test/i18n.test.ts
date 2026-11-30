/// <reference types="vite/client" />
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Messages = Record<string, { message: string; placeholders?: Record<string, { content: string }> }>;
const locales = ['en', 'es', 'ja'] as const;
const files = import.meta.glob<Messages>('../public/_locales/*/messages.json', { eager: true, import: 'default' });
const load = (lang: string): Messages => structuredClone(files[`../public/_locales/${lang}/messages.json`]!);
const messages = Object.fromEntries(locales.map((l) => [l, load(l)])) as Record<(typeof locales)[number], Messages>;
/** The source of the extension, as text: its pages and scripts, and the manifest config. */
const code = Object.values(import.meta.glob<string>(['../src/**/*.{ts,html}', '../wxt.config.ts'], { eager: true, query: '?raw', import: 'default' })).join('\n');
const tokens = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((m) => m[1]!.toLowerCase()).sort();

/** What the browser does with `getMessage(key, values)`. */
let language: (typeof locales)[number] = 'en';
vi.mock('wxt/browser', () => ({
  browser: {
    i18n: {
      getMessage: (key: string, values: string[] = []) => {
        const entry = messages[language][key];
        if (!entry) return '';
        return entry.message.replace(/\$([A-Za-z0-9_]+)\$/g, (_, name: string) => values[Number(entry.placeholders?.[name.toLowerCase()]?.content.slice(1)) - 1] ?? '');
      },
      getUILanguage: () => language,
    },
  },
}));
const { t, localize, packLabel } = await import('../src/lib/i18n');

describe('locale files', () => {
  it.each(['es', 'ja'] as const)('%s has exactly the messages English has', (lang) => {
    expect(Object.keys(messages[lang]).sort()).toEqual(Object.keys(messages.en).sort());
  });

  it.each(['es', 'ja'] as const)('%s keeps every $PLACEHOLDER$ and {slot} of the English message', (lang) => {
    for (const [key, entry] of Object.entries(messages.en)) {
      const other = messages[lang][key]!;
      expect(tokens(other.message, /\$([A-Za-z0-9_]+)\$/g), key).toEqual(tokens(entry.message, /\$([A-Za-z0-9_]+)\$/g));
      expect(tokens(other.message, /\{(\w+)\}/g), key).toEqual(tokens(entry.message, /\{(\w+)\}/g));
    }
  });

  it('defines a placeholder for every $NAME$ and gives no message as empty', () => {
    for (const lang of locales) {
      for (const [key, entry] of Object.entries(messages[lang])) {
        expect(entry.message.trim(), `${lang}.${key}`).not.toBe('');
        for (const name of tokens(entry.message, /\$([A-Za-z0-9_]+)\$/g)) expect(entry.placeholders?.[name], `${lang}.${key} $${name}$`).toBeDefined();
      }
    }
  });

  it('is used: every message is referenced by the code, and every reference exists', () => {
    const referenced = new Set([
      ...[...code.matchAll(/data-i18n[a-z-]*="(\w+)"/g)].map((m) => m[1]!),
      ...[...code.matchAll(/\bt\('(\w+)'/g)].map((m) => m[1]!),
      ...[...code.matchAll(/__MSG_(\w+)__/g)].map((m) => m[1]!),
      ...[...code.matchAll(/: '([a-z][A-Za-z]+)'/g)].map((m) => m[1]!).filter((k) => k in messages.en), // keys held in lookup tables
    ]);
    for (const key of Object.keys(messages.en)) expect(referenced.has(key), `${key} is never used`).toBe(true);
    for (const key of [...code.matchAll(/data-i18n[a-z-]*="(\w+)"/g)].map((m) => m[1]!)) expect(messages.en[key], key).toBeDefined();
  });
});

describe('t', () => {
  beforeEach(() => (language = 'en'));

  it('answers in the browser language and fills placeholders', () => {
    expect(t('cardKnow')).toBe('I know it');
    language = 'es';
    expect(t('cardKnow')).toBe('Ya la sé');
    expect(t('optionsSiteOff', 'example.com')).toBe('wordtide está desactivado en example.com.');
    language = 'ja';
    expect(t('optionsImported', 12)).toBe('記録した単語 12 語と設定を読み込みました。');
  });

  it('falls back to English for a message the browser does not have', () => {
    language = 'es';
    delete (messages.es as Messages).cardKnow;
    expect(t('cardKnow')).toBe('I know it');
    messages.es.cardKnow = load('es').cardKnow!;
  });

  it('labels each language pack', () => {
    language = 'es';
    expect(packLabel('en-ja')).toBe('Inglés → japonés');
  });
});

const popupHtml = Object.entries(import.meta.glob<string>('../src/entrypoints/popup/index.html', { eager: true, query: '?raw', import: 'default' }))[0]![1];

describe('localize', () => {
  const page = () => {
    document.body.innerHTML = popupHtml.replace(/[\s\S]*<body>|<\/body>[\s\S]*/g, '').replace(/<script[\s\S]*?<\/script>/, '');
  };

  it('translates text, options and sentences that hold elements, and keeps those elements', () => {
    language = 'es';
    page();
    const known = document.getElementById('known');
    localize();
    expect(document.querySelector('label span')!.textContent).toBe('Aprender');
    expect(document.querySelector<HTMLOptionElement>('#level option')!.textContent).toBe('1 · Más comunes');
    expect(document.querySelector('.stats')!.textContent).toBe('0 sabidas · 0 aprendiendo');
    expect(document.getElementById('known')).toBe(known);
    expect(document.querySelector('.sources')!.textContent).toBe('Listas de palabras de JMdict, WikDict y FrequencyWords (CC BY-SA 4.0).');
    expect(document.querySelector('.sources a')!.getAttribute('href')).toContain('NOTICE');
    expect(document.documentElement.lang).toBe('es');
  });

  it('can run twice without losing anything', () => {
    language = 'ja';
    page();
    localize();
    localize();
    expect(document.querySelector('.stats')!.textContent).toBe('覚えた語 0 · 学習中 0');
    expect(document.querySelector('.stats b')).not.toBeNull();
  });
});
