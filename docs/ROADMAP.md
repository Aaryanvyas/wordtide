# wordtide roadmap

Written 2026-12-09, after a market study ([competitive-analysis.md](competitive-analysis.md)). This is the working plan for making wordtide the best ambient-vocabulary extension and a healthy open-source project. Dates assume a part-time maintainer; each phase shrinks or stretches with the time actually available.

## North star

**The ambient vocabulary layer for the web: the private, offline, open-source way to absorb words while you read.**

Two principles that outrank any feature:

1. **Never break the trust model.** No account, no network calls, no analytics. It is the main thing the category leaders got wrong, and the hardest thing for a competitor to copy once users believe it.
2. **Never ship a wrong swap.** The category dies of bad machine translation. One meaning per word, ambiguous words left out, human-reviewed overrides. Breadth of languages must never outrun this rule.

## Where wordtide is today

Version 0.1.1. Four languages (Spanish, French, Japanese, German), adaptive levels, marks, sync, backup, activity counts, speech, a11y, dark mode, WXT-based Chrome + Firefox builds, CI green. Store listing copy written ([store-listing.md](store-listing.md)). **Not published on any store. Zero users.**

## The honest math on "1k users by end of this year"

Today is 2026-12-09. Twenty-two days remain. The constraint chain:

- A new Chrome Web Store listing review takes "a few days" officially and can stretch to weeks. Firefox AMO lists within ~24 hours via automated review; a manual review can take 1–2 weeks.
- Every distribution channel worth anything points at a store listing. Nothing compounds until the listing is live.
- An extension launched mid-December with strong posts on r/languagelearning (3.4M members), Hacker News, and Product Hunt can realistically reach **150–500 installs by Dec 31**. One thousand requires a genuine viral moment — possible, not plannable.

So this roadmap keeps the aggressive December push and puts the committed 1,000-user milestone at **March 31, 2027**, reachable through compounding distribution rather than luck. If the viral moment happens, the milestone moves up on its own.

## Phase 0 — Launch runway (Dec 9–16, 2026)

Goal: live on every store before any further feature work.

| # | Item | Done when |
|---|------|-----------|
| 0.1 | Submit to Chrome Web Store (copy from [store-listing.md](store-listing.md), screenshots, small promo tiles) | Listing in review |
| 0.2 | Submit to Firefox Add-ons (same package, `output/wordtide-<version>-firefox.zip`) | Listing live or in review |
| 0.3 | Submit to Microsoft Edge Add-ons (Chromium package works) | Listing in review |
| 0.4 | Cut v0.2.0: CHANGELOG entry, tag, release with both zips attached | Release page has installable zips |
| 0.5 | README: replace the "one-week experiment" note with the launch story; link this roadmap and the competitive analysis from the Roadmap section | README sells it in ten seconds |
| 0.6 | Repo polish: description + topics (`browser-extension`, `language-learning`, `wxt`, `chrome-extension`, `firefox-extension`, `i18n`), social preview image, GitHub Discussions on | Repo looks alive to a first-time visitor |

## Phase 1 — First users (Dec 16 – Jan 15)

Goal: the first 100–500 installs and a 4.5★+ rating floor. Nothing here needs code changes; it needs presence.

### Distribution playbook

| Channel | Play | Expected installs |
|---------|------|------------------|
| r/languagelearning (3.4M) | One honest launch post: "Toucan stopped working for a lot of people. I built a free, open-source, no-account replacement." Include demo gif, disclose maintainer status, answer every comment. Check the sub's self-promo rules first. | 100–600 |
| Existing "Toucan alternative?" threads | Reply where people are already asking, with disclosure. Evergreen search traffic. | 50–200 |
| r/learnJapanese, r/Spanish, r/French, r/German | One post per sub, tailored: furigana + kana readings for Japanese; es-ES vs Latin America for Spanish. Different days, not a blast. | 50–150 |
| Hacker News (Show HN) | Show HN: wordtide – swap a few words into the language you're learning. Lead with: offline, no account, MIT. | 50–300 |
| Product Hunt | Standard launch with demo gif first. | 50–150 |
| r/chrome_extensions, r/firefox | "Just published my first extension" posts. Small but engaged. | 20–60 |
| Word of mouth | Swapped words are visible on shared screens. Add a "share wordtide" link on the welcome page and settings footer. | compounding |

Rules for all of it: never astroturf; always disclose you are the maintainer; answer every question the first week.

### Make the listing convert

- Screenshots that show a real sentence with swapped words, the word card, and the popup — not abstract graphics.
- Reply to early reviews, including critical ones, and fix what they name.
- Ask happy users for a rating once — in the welcome page, once, never a nag.

## Phase 2 — Product depth (Jan – Feb 2027)

Goal: be visibly the best at the mechanic, not the broadest. This closes the known rough edges the README already admits.

| # | Feature | Why |
|---|---------|-----|
| 2.1 | **Grammar fit**: articles on German nouns ("das Haus"), French article + gender ("le mot"), Spanish irregular plurals, adjective agreement where cheap | The #1 rough edge. Toucan-era users name this as the thing that made swaps feel broken. |
| 2.2 | **CEFR and JLPT level labels** for the six frequency bands | Learners think in CEFR/JLPT; the current "frequency bands" language is honest but doesn't map to their goals. |
| 2.3 | **Review list**: a "Still learning" study view — see, hear, and self-test marked words in the settings page | Converts passive exposure into active recall without becoming a full SRS app. The most-requested Toucan feature that never shipped well. |
| 2.4 | **Verbs, exact-form first** | Verbs are the biggest vocabulary gap (all packs are nouns + adjectives). Exact-form matching of the ~200 most common verbs avoids the conjugation problem at first. |
| 2.5 | **Onboarding polish**: welcome page that gets a first swap in front of the user in 10 seconds, then gets out of the way | Install → first "oh, that's neat" moment is the whole conversion funnel. |

Each item: issue first, PR with tests (the swap.ts purity makes this cheap), CHANGELOG, release.

## Phase 3 — "All languages" (Feb – May 2027)

"All languages" is three different promises. Keep them separate or the quality moat dies.

### Axis A — target-language packs (English readers learning X)

The pipeline already proves itself (FrequencyWords + WikDict + overrides). Grow it in this order:

| Wave | Languages | Notes |
|------|-----------|-------|
| 1 | **Italian, Portuguese** | Same sources and pipeline as es/fr/de (WikDict en-it/pt, FrequencyWords it/pt). Lowest cost per language. |
| 2 | **Dutch, Swedish, Norwegian, Danish** | Same pipeline; smaller but loyal learner communities with little competition. |
| 3 | **Korean** | FrequencyWords ko exists; WikDict en-ko exists; Korean spaces words, so no segmenter needed. |
| 4 | **Chinese (Simplified)** | Needs a segmenter (see CONTRIBUTING). Open the design issue first; JMdict experience transfers partially. |
| 5 | **Polish, Turkish, Russian, Greek** | WikDict coverage varies; each needs its overrides review before shipping. |

Work that makes waves cheap:

- **One pack builder**: generalize the four `build_pack_*.py` scripts into one parameterized builder with a per-language config, so a contributor adds a language without writing Python.
- **Pack contribution kit**: `npm run new-pack -- en it`, which scaffolds the script, NOTICE entries, pack registration, and test stubs. CI validates every pack's invariants (levels, uniqueness, overrides-in-source).
- **Quality gate per pack**: a short human review pass on the top 300 level-1 words (they're 80% of what users see), before the pack ships.

Deliberate non-goal: raw machine-translated 249-language breadth. That is Vocabo's race; it produces the wrong-swap problem that kills trust. Curated breadth, contribution-driven, is the moat.

### Axis B — UI localization

The extension chrome (popup, settings, welcome, card) is already localized via `public/_locales/` — a new UI language is a translated catalog, not code ([CONTRIBUTING](../CONTRIBUTING.md#translating-the-ui)). Priority: **es, fr, de, ja, pt-BR, zh-CN** — six catalogs, ideally from native-speaker contributors, one PR each. This doubles the addressable audience (most learners of Spanish/French/Japanese are not native English speakers) and is the cheapest possible contribution type, so it seeds the contributor community early.

### Axis C — non-English source pages (deferred)

The biggest untapped market is the world learning English (es→en, pt→en, ja→en pages). It needs per-source word patterns and source-language frequency lists, and it changes the product story. Track it in an issue; do not build it until Phase 2 and Wave 1–2 languages prove the pipeline.

## Phase 4 — Open-source excellence (continuous)

The category keeps dying when one maintainer stops. wordtide's survival plan is the repo itself.

- **Issue templates**: bug, bad swap, new language pack, UI translation, feature. Bad swaps get the sentence included so triage is a one-line fix in an overrides file.
- **`good first issue` ladder**: UI catalog translations (no code) → overrides fixes (JSON) → pack for a new language (script + data) → features (TypeScript, tested).
- **Releases**: semver + Keep a Changelog (both already in place), both zips attached to every release, notes cross-linked to issues.
- **Discussions**: a "show your swaps" thread and a "which language next?" poll keep the community producing roadmap input.
- **Metrics without telemetry**: Chrome Web Store and AMO dashboards, GitHub stars, review counts. If a decision someday needs more, ask users directly in Discussions rather than adding tracking.

## Milestones

| Date | Milestone |
|------|-----------|
| Dec 16, 2026 | Live on Chrome Web Store, AMO, Edge |
| Dec 31, 2026 | 150–500 installs (1k only with a viral moment); every launch post made |
| Jan 31, 2027 | 500 installs; 4.5★+ on CWS; grammar fit work underway |
| Mar 31, 2027 | **1,000 users**; v0.3 with grammar fit + review list; 2 new packs in progress |
| Jun 30, 2027 | 3,000 users; 6+ languages; first external pack/UI contributors merged |
| Dec 31, 2027 | The default answer to "Toucan alternative" in search results and community memory |

## Risks

| Risk | Mitigation |
|------|------------|
| CWS review drags past the launch window | Submit first in Phase 0; AMO and Edge go live independently; all marketing links work from any store. |
| A breadth-first competitor (Vocabo, LingoBlend) captures the orphaned demand first | Speed (Phase 0 now) plus a quality story they can't copy; win the "Toucan alternative" search terms and threads early. |
| A bad swap goes viral | Overrides pipeline with fast turnaround; issue template captures the sentence; the design already refuses to guess. |
| Maintainer burnout | Contribution ladder + issue templates + CI gates make PRs cheap to review; roadmap phases are independent. |
| Privacy regression under growth pressure | The no-network promise is tested and marketed; store dashboards are enough for growth decisions. |
| Store policy shifts (MV3, permissions) | Already MV3 with only `storage` + `activeTab`; nothing to migrate off. |

## Open decisions (maintainer input wanted)

1. Store accounts: Chrome Web Store developer account ($5) and AMO account ready for submission? This is the only step nobody else can do.
2. Target date: accept **Mar 31, 2027** as the committed 1k milestone (Dec 31 kept as stretch)?
3. Next language: Italian or Portuguese first for Wave 1? (Recommendation: Portuguese — larger learner base, strong WikDict pair; Italian a close second.)
4. Weekly time budget, so the phase dates can be sized to reality.
