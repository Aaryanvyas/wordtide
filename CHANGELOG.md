# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the
project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- English to Japanese word list of about 1,900 nouns and adjectives from JMdict, with the kana reading on the card.
- Language picker in the popup. Each language keeps its own level and word marks.
- A line in the popup linking to the data sources and their licenses.
- A settings page: language, level and density, the sites where wordtide is off (add or remove), and the words you marked, where one click takes a mark back.
- Export and import of your settings and word marks as a file, and a button to forget the words in one language.
- A welcome page on first install, with a live demo and a choice of language and starting level.

### Changed

- The popup, settings page, welcome page and word card are translated into Spanish and Japanese (machine translation, not yet reviewed by native speakers). The extension's name and description are localized too.
- Turning off a site now also turns it off on its subdomains.
- The English to Spanish word list now leaves out words whose meaning depends on the sentence ("staff", "feel", "nut"), picks the most common Spanish word, and drops names and adult terms.

## [0.1.0] - 2026-11-28

First test version. English to Spanish only.

### Added

- Manifest V3 extension for Chrome and Firefox, built with WXT.
- Swaps a few words on pages you read into Spanish, at your level, with the original shown on hover.
- Click a swapped word to mark it "I know it" or "Still learning".
- Level moves up when most of the words you marked at your level are known.
- Popup with on/off, per-site off, level, words per page, and known/learning counts.
- Offline word list of 4,000 nouns and adjectives in six frequency levels, built from
  FrequencyWords and WikDict (CC BY-SA 4.0).
- Language pack interface so more languages can be added.
- Extension icon.

[Unreleased]: https://github.com/Jatinprajapati7869/wordtide/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/Jatinprajapati7869/wordtide/releases/tag/v0.1.0
