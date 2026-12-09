# Official agent skills in this folder

Cursor and Codex read project skills from `.agents/skills/`. Claude Code reads `.claude/skills/`, so the same folders are copied there. Cursor also reads `.claude/skills/` for compatibility, so a skill that is in both folders can show up twice.

Three catalogs live here:

- Android skills, in the next section. Those six are not copied into `.cursor/skills/` or `.kiro/skills/`.
- Motion-design skills for promo videos: [motion-skills.md](motion-skills.md). `motion-design` is also in `.cursor/skills/motion-design/` at the same LottieFiles commit. The other motion skills are not in `.cursor/skills/`.
- Social media research skills. The same folders are in `.claude/skills/`, `.cursor/skills/`, and `.kiro/skills/`. The API key and the skill list are in [docs/agents/social-media-research.md](../../docs/agents/social-media-research.md).

Each Android skill folder includes the upstream `LICENSE.txt` (Apache-2.0). A second copy of that license is `docs/agents/licenses/android-skills-Apache-2.0.txt`.

## Android skills

Installed with the official Android CLI (`android skills add`), which is the method in the [Android skills README](https://github.com/android/skills).

| Item    | Value                                                                   |
| ------- | ----------------------------------------------------------------------- |
| Source  | https://github.com/android/skills                                       |
| Commit  | `c72942584fff970dac86ced78b367fce0c441e52` (plugin v1.0.23, 2026-11-15) |
| License | Apache-2.0                                                              |
| Agents  | `cursor`, `claude-code`, `codex`                                        |

Skills installed, because this repo is an offline Flutter Android app:

| Skill                  | Why it is here                                                   |
| ---------------------- | ---------------------------------------------------------------- |
| `agp-9-upgrade`        | Android Gradle Plugin guidance. The app is already on AGP 9.1.1. |
| `android-cli`          | Android SDK, device, and APK/AAB inspection commands.            |
| `android-profiler`     | Perfetto traces for jank, startup, ANRs, and memory.             |
| `anr-audit-and-fix`    | ANR risk review and stack-dump triage.                           |
| `r8-analyzer`          | R8 and ProGuard keep rules for the release shrinker.             |
| `play-policy-insights` | Play policy checks against the Android package.                  |

`android skills add` wrote these files. They match the git tree at that commit, except `android-cli`: the CLI unescapes the install commands in `SKILL.md` (the raw file has backslashes in front of `|` and `&`). Each folder also has `LICENSE.txt` added from the repo root, because the skill frontmatter points at that filename. Three later corrections are listed under Local corrections.

### Skipped Android skills

| Skill                                          | Why it was skipped                                                                              |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `adaptive`                                     | Compose adaptive UI for phones, TV, Auto, and XR. This app's UI is Flutter.                     |
| `android-for-cars-parked-apps`                 | Android Auto and Automotive parked apps.                                                        |
| `android-intent-security`                      | Manifest intent auditing. Not Flutter, Gradle, Play, tests, performance, or accessibility.      |
| `android-permissions-security`                 | Custom permissions and Binder IPC. Same reason as intent security.                              |
| `appfunctions`                                 | Kotlin AppFunctions for voice agents.                                                           |
| `camerax`                                      | CameraX. The app does not use the camera.                                                       |
| `display-glasses-with-jetpack-compose-glimmer` | Android XR display glasses.                                                                     |
| `edge-to-edge`                                 | Jetpack Compose insets. Not an accessibility skill.                                             |
| `engage-sdk-integration`                       | Play Engage SDK.                                                                                |
| `glance-appwidget-updates-and-memory`          | Home-screen widgets with Jetpack Glance.                                                        |
| `glance-canonical-layouts`                     | Glance widget layouts.                                                                          |
| `ink-app-builder`                              | Jetpack Ink drawing in Compose. Handwriting in this app is Flutter.                             |
| `ink-custom-brush-builder`                     | Custom Jetpack Ink brushes.                                                                     |
| `ios-to-android`                               | Porting an iOS codebase to Kotlin and Compose.                                                  |
| `jetpack-compose-performance`                  | Compose recomposition. There is no Kotlin UI.                                                   |
| `leanback-to-compose-tv-migration`             | Android TV Leanback to Compose.                                                                 |
| `litert-lm`                                    | On-device text LLMs.                                                                            |
| `litert-runtime`                               | LiteRT `.tflite` inference.                                                                     |
| `media3-cast-integration`                      | Google Cast playback.                                                                           |
| `migrate-xml-views-to-jetpack-compose`         | XML Views to Compose.                                                                           |
| `ml-kit-genai-prompt-api`                      | On-device Gemini Nano.                                                                          |
| `mlkit-agent-api`                              | On-device ML Kit agents.                                                                        |
| `navigation-3`                                 | Jetpack Navigation 3.                                                                           |
| `navigation-event`                             | Compose predictive back.                                                                        |
| `play-billing-library-version-upgrade`         | Play Billing. The first release is free and billing stays off.                                  |
| `projected-hardware`                           | Android XR glasses hardware.                                                                    |
| `restore-credentials`                          | Account restore. The first release is offline and has no accounts.                              |
| `testing-setup`                                | JUnit, Hilt, Espresso, Robolectric, and Compose screenshot tests. This app uses `flutter test`. |
| `verified-email`                               | Credential Manager email sign-up.                                                               |
| `wear-compose-m3`                              | Wear OS Compose.                                                                                |
| `wear-widgets`                                 | Wear OS widgets.                                                                                |

There is no Android accessibility skill in this catalog. Flutter accessibility stays with the Flutter skills already in `.cursor/skills/`.

### Update

From the repo root, with the [Android CLI](https://developer.android.com/tools/agents/android-cli) installed:

```bash
android --no-metrics skills add agp-9-upgrade --agent=cursor,claude-code,codex --project=.
android --no-metrics skills add android-cli --agent=cursor,claude-code,codex --project=.
android --no-metrics skills add android-profiler --agent=cursor,claude-code,codex --project=.
android --no-metrics skills add anr-audit-and-fix --agent=cursor,claude-code,codex --project=.
android --no-metrics skills add play-policy-insights --agent=cursor,claude-code,codex --project=.
android --no-metrics skills add r8-analyzer --agent=cursor,claude-code,codex --project=.
```

`android skills add` updates a skill that is already installed. Copy `LICENSE.txt` from the upstream repo root back into each skill folder if the update removes it. Do not run `android skills add --all`; that also installs the skipped skills. Re-apply the local corrections below, then record the new commit in this file and in `docs/agents/installed-skills.md`.

### Local corrections

These three edits are not in upstream `c72942584fff970dac86ced78b367fce0c441e52`. They are applied in both `.agents/skills/` and `.claude/skills/`. Qodo fix PR #427 also proposed a keep-rule score change and a scanner error-policy change. Those were not taken: any `!` in a keep rule is not "keep everything," and the scanner still uses upstream `_write_json_file`.

- `play-policy-insights`: Mode B calls `orchestrator.py aggregate`, which is the subcommand the script registers. Upstream wrote `--aggregate`.
- `r8-analyzer`: Gradle commands run from `android/`, the directory that contains `settings.gradle.kts`. Upstream said the repository root.
- `android-profiler`: `perfetto-sql`, `perfetto-trace-analysis`, and `perfetto-trace-recording` have a `name:` frontmatter block so the orchestrators can find them. The upstream body is unchanged.

## Flutter and Dart skills

The official Flutter and Dart skills already live in `.cursor/skills/`, `.claude/skills/`, and `.kiro/skills/`. They were not installed again into this folder. A second copy would make Cursor load the same skill twice.

Checked against https://github.com/flutter/agent-plugins commit `ff6d472ee66dbed566c4500edee460c94fde0a02` on 2026-11-23. The `skills/` tree matches the copies in `.cursor/skills/`. License: BSD-3-Clause, `docs/agents/licenses/flutter-agent-plugins-BSD-3-Clause.txt`.

The Flutter docs also tell you to run `npx skills add dart-lang/skills --skill '*' --agent universal --yes`. That repo's Dart skills are the same set already bundled in `flutter/agent-plugins`, except four files that differ (`dart-migrate-to-checks-package`, `dart-use-doc-examples`, `dart-use-path-package`, `dart-use-pattern-matching`). Those were left on the `flutter/agent-plugins` copies so the repo does not carry two versions of one skill.

To refresh the Flutter skills, compare `skills/` from `flutter/agent-plugins` with `.cursor/skills/`, `.claude/skills/`, and `.kiro/skills/`, and update all three so they stay the same.

## Motion design skills

Promo and launch videos. The source commits, licenses, and the names that were skipped are in [motion-skills.md](motion-skills.md) and in `docs/agents/installed-skills.md`. The same folders are in `.claude/skills/`.

`motion-design`, `motion`, `hairline-create`, `hairline-adopt`, `anatomy`, `anatomy-reveal`, thirteen `remotion-*` skills, and fifteen `scenario-blender-*` skills.

## Social media research skills

Public social research from [ScrapeCreators/social-media-research-skills](https://github.com/ScrapeCreators/social-media-research-skills) at commit `64ba7b4dea71e130d2712ffb6c1c1024b3b7c4b2`. License: MIT. Live calls need `SCRAPECREATORS_API_KEY`. What the key costs, and the thirteen skill names: [docs/agents/social-media-research.md](../../docs/agents/social-media-research.md).

`ad-library-teardown`, `audience-research`, `comment-mining`, `competitor-social-research`, `content-repurposing`, `creator-profile-teardown`, `influencer-prospecting`, `outlier-post-finder`, `product-demand-research`, `scrapecreators-api`, `social-listening-brief`, `transcript-intelligence`, `trend-discovery`.
