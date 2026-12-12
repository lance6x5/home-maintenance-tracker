# Changelog

All notable changes to Hearthkeep are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.5.0] - 2026-12-11

### Changed
- A new look: Hearthkeep is now a house ledger in the Arts and Crafts spirit. Linen backgrounds, ledger-paper pages with leafy corner flourishes, a vine border under the header, and olive, madder red, ochre and indigo inks. Dark mode is "the hearth at evening": deep olive-brown with warm firelight accents. Headings are set in Petrona and the interface in Hanken Grotesk, both bundled with the app (nothing is loaded from the internet). The app icon and logo are recoloured to match.
- The Dashboard is now **the house ledger**. Tasks that need doing ring a small bell under "Ringing now" (overdue first, then due this week); everything else is listed under season headings such as "Winter 2026–27" and "Spring 2027", in date order, instead of one long "Upcoming" pile of identical cards.
- A plain-language summary at the top of the ledger ("2 tasks are overdue and 1 is due this week", or what is next up).
- Marking a task done draws a line of ink through it before it moves to its next date (instantly with reduced motion), and the toast keeps its Undo button.
- First run: instead of a bare "Welcome!", you tick the jobs your home needs, room by room, and say whether you did them lately. Choosing "Yes, recently" counts from today, so a new ledger no longer opens with every regular task due at once.
- On phones the main navigation moves to a bottom tab bar within thumb reach, and ledger entries stack neatly.
- Hand-drawn line icons replace the emoji and text symbols. Clearer labels throughout: "Download a backup" and "Restore from a backup…" in Settings, "Back to the ledger" links, and the Seasonal checklist now says plainly when you are looking back at a past season.
- The Tasks page lists your tasks room by room, with the built-in templates collected as "The pattern book" (each one can be undone right after adding).

### Added
- **Rooms.** Every task belongs to a room of the house (Kitchen, Bathroom, Living room, Bedrooms, Utility room, Garden & exterior, Whole house), chosen with illustrated tiles on the task form. Illustrated room tabs filter the ledger. Built-in tasks you already have are placed in sensible rooms automatically; backups include the room and older backups still import.
- **Put it off.** "Later" on a due ledger entry pushes it back a week, and a task's page offers 1 week, 2 weeks or 1 month, without logging it as done. Undo is offered each time.
- **Print the ledger.** A Print button gives a clean checklist with a tick box per task, for the fridge door or the toolbox.

### Fixed
- Touch targets in the footer, toasts and install prompt are now at least 44 px.

## [1.4.1] - 2026-12-02

### Security
- Upgraded the development build and test tooling to clear all open Dependabot alerts (none of this ships in the app itself):
  - vitest and @vitest/mocker 5.1.2: GHSA-5xrq-8626-4rwp, GHSA-82fw-gwwq-j7x9, GHSA-qxg6-89mg-rqv8.
  - tinypool (GHSA-5gmw-xhrv-c9v3, GHSA-85c8-ppgw-ccpr): no longer installed, since Vitest 5 does not use it.
  - vite 7.3.8 (required by Vitest 5), vite-plugin-pwa 1.3.0 and @vitejs/plugin-react 5.
- Pinned the service-worker build's transitive `glob` to 14.0.7 with npm `overrides`. That brings in minimatch 11.0.10 (GHSA-g3hv-75wg-m249) and fixes glob GHSA-3g3m-2fjr-6pw4. The offline precache list is unchanged.

## [1.4.0] - 2026-11-27

### Added
- "Install app" button in the header. It appears only when the browser can install the app and it isn't installed yet (Chrome, Edge, Android), shows "Share > Add to Home Screen" steps on iPhone/iPad, and disappears once installed.

## [1.3.1] - 2026-11-27

### Changed
- Footer studio credit now uses the Silverlight DevTech company mark (the "47 Ag" periodic-table tile), replacing the interim crescent mark.

## [1.3.0] - 2026-11-27

### Added
- LICENSE.md with the PolyForm Noncommercial License 1.0.0 and its `Required Notice` line.
- Studio credit in the footer ("A Silverlight DevTech project · © 2026 Silverlight DevTech") with the studio mark, a link to the license and a "More apps" link to the apps homepage (https://lance6x5.github.io/).
- Trademark note, License section and author/copyright meta tags; a "Licensing of contributions" note in CONTRIBUTING.md.

### Changed
- Hearthkeep is now licensed under the PolyForm Noncommercial License 1.0.0 (source-available; previous versions had no license). Commercial use requires a separate license from Silverlight DevTech.

## [1.2.0] - 2026-11-27

### Added
- Anonymous visit counter in the footer (e.g. "12,345 visits") via the open-source Abacus service: one count per browser session, skipped on localhost and when Do Not Track / Global Privacy Control is on, no cookies or app data, fails silently. The service worker never caches these requests.
- "Privacy & analytics" section and visits badge in the README.

### Changed
- Footer and README privacy wording now mention the anonymous visit count as the only outside request.

## [1.1.0] - 2026-11-27

### Added
- In-app feedback: "Report a bug" and "Request a feature" links in the footer open a pre-filled GitHub issue (app version and browser only, no task data) in a new tab.
- GitHub issue forms for bug reports and feature requests (auto-labelled `triage`), and a CONTRIBUTING.md describing the triage flow.

### Changed
- Logo wordmark now switches to light colors in dark mode so it stays readable (e.g. the README on GitHub dark theme).

## [1.0.0] - 2026-11-27

### Added
- Hearthkeep branding: original logo (home-with-hearth mark and wordmark), navy/ember/cream palette for light and dark mode, PNG and SVG PWA icons (192, 512, maskable).
- App version shown in the footer, with a link to this changelog.
- 11 built-in maintenance templates with one-tap quick add (or add all at once).
- Custom tasks with an interval (days/weeks/months/years) or fixed yearly dates, plus notes, supply info and season tags.
- "Mark done" with optional date and note, automatic next-due scheduling, and undo.
- Dashboard grouped into Overdue, Due this week and Upcoming, sorted by date, with red/amber/green states.
- Completion history for each task.
- Seasonal checklist for Spring, Summer, Fall and Winter.
- "Add to calendar" `.ics` export with RRULE recurrence, for one task or all tasks.
- Browser notifications on app open (permission is requested only after an explanation), plus best-effort Periodic Background Sync for installed PWAs.
- IndexedDB storage with a localStorage fallback, validated JSON export/import, and "Reset all data" with confirmation.
- Installable offline PWA, hash routing, and GitHub Pages deploy workflow.

### Changed
- Nothing yet (first release).

### Fixed
- Nothing yet (first release).

[Unreleased]: https://github.com/lance6x5/home-maintenance-tracker/compare/v1.5.0...HEAD
[1.5.0]: https://github.com/lance6x5/home-maintenance-tracker/compare/v1.4.1...v1.5.0
[1.4.1]: https://github.com/lance6x5/home-maintenance-tracker/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/lance6x5/home-maintenance-tracker/compare/v1.3.1...v1.4.0
[1.3.1]: https://github.com/lance6x5/home-maintenance-tracker/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/lance6x5/home-maintenance-tracker/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/lance6x5/home-maintenance-tracker/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/lance6x5/home-maintenance-tracker/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/lance6x5/home-maintenance-tracker/releases/tag/v1.0.0
