---
inclusion: always
---

# Layout and Bootstrap findings

This is the canonical, agent-readable record of the recent browser-layout investigation and the next Bootstrap migration context. Revalidate these findings against current code before changing behavior.

## Multicolumn overlap investigation

- The reported Chrome/Firefox overlaps were traced to nested one-column multicolumn formatting contexts, rather than canvas sizing, zoneless notification timing, or `break-inside: avoid`.
- In the valid reproduction, the browser had a 3840 × 2160 CSS-pixel viewport (Full HD at 50% zoom) and three outer columns. A 1700px Gantt chart was inside a nested `.columns1` wrapper that fragmented into a short first fragment and a zero-height continuation. Removing that nested context allowed the chart to reserve its full height and following content to flow below it.
- `.columns1` is not equivalent to ordinary block flow: `column-count: 1` still creates a multicolumn formatting context. Prefer normal flow for a one-column selection; retain `.columns2` when actual two-column content is requested.
- `ToolbarService.getColumnsClass()` now returns `clear-both` for one column and `columns2 clear-both` for two. Two chart-map wrappers that hard-coded `.columns1` were changed to `clear-both`.
- The responsive `reset-inner-columns()` mixin now sets `column-count: auto`, avoiding a one-column multicolumn context while allowing the main layout to select one column at narrow widths.
- The earlier `.chart-host` experiment forced canvas CSS width/height to fill a fixed-height host and changed the rendered chart ratio. It was reverted; avoid reintroducing that sizing approach without new evidence.
- The user visually verified the layout in Chrome and Firefox, including all charts open, and reported that the columns and charts flowed correctly. A service worker previously served stale markup during testing; confirm the app is serving current assets before interpreting browser results.
- Keep pagination behavior and intentional multi-column content intact. The original overlap reproduction had Pagination off, so conditional `break-inside: avoid` was not its cause.

Relevant implementation:
- `src/app/services/toolbar/toolbar.service.ts`
- `src/app/services/toolbar/toolbar.service.spec.ts`
- `src/app/components/portfolio/portfolio.component.html`
- `src/app/components/general-timeline-map/general-timeline-map.component.html`
- `src/app/components/stylesheets/stylesheets.component.screen.scss`

## Bootstrap 4 to 5 migration status

- The migration branch upgrades `bootstrap` to `^5.3.9` and removes the direct `jquery` dependency (`package.json`, `package-lock.json`). `angular.json` continues to load Bootstrap Sass and the Bootstrap bundle; Bootstrap's native JavaScript is needed for navbar and section collapse behavior.
- Bootstrap 4 collapse attributes were changed to `data-bs-*`. Renamed spacing and text utilities were updated, and removed form-group/custom-file styling was replaced or removed where used. Application-specific `.form-inline` selectors remain, paired with Bootstrap 5 flex utilities so their layout does not depend on Bootstrap 4's removed form styles.
- Regression fixes use Bootstrap 5's `.form-check-input` for native checkboxes and radios, preserve transparent table/cell backgrounds so contextual row colors show through, and use `d-flex flex-wrap` for badge groups instead of `.row`.
- Section headers retain the full-width click target. Since Bootstrap 5's delegated collapse data API runs during capture (unlike the Bootstrap 4 bubbling handler), headers invoke Bootstrap's Collapse API directly and stop nested toolbar, sorter, and classifier clicks at their component hosts. The target stays the header, so its original full-width hit area and shadow are preserved.
- Collapsed-header shadows retain the Bootstrap 4 behavior: the shared 3D shadow is enabled when Decorations is on and suppressed when it is off.
- Toolbar member rows vertically center their controls to reproduce Bootstrap 4 `.form-inline` alignment. In the main search row, the search input and three action buttons form a left-aligned group; the separate main toolbar stays right-aligned. Toolbar and sorter rows wrap and justify their controls to the right; plain inline checkbox/radio controls keep their inputs and labels together. Focus-threshold and theme-setting labels stay horizontal at wider widths and stack on narrow widths, with the same width-based behavior when printing.
- The print media-query listener is an arrow handler so it retains the `AppService` instance when the browser invokes it; print and screen theme callbacks are both dispatched.
- No application code directly uses jQuery. The Bootstrap 5 bundle handles the remaining data-API interactions.
- The historical `work on bootstrap 5` stash was inspected for reference and not applied.
- Validation completed: the production build succeeds; the latest focused run passed 3 suites (46 tests), including search-toolbar structure and the bound print-media listener, while the preceding widget run passed 6 suites (50 tests). Browser layout checks confirm the main search input and its three actions occupy the left group while the toolbar is separate on the right. The print callbacks switch to the print theme and restore the prior theme when invoked. Desktop, mobile-width, and print-emulated checks confirmed responsive field orientation. Earlier checks confirmed sorter clicks leave sections open, native checkbox sizing and persisted state, and transparent contextual table rows.
- The full test build is currently blocked by `TS18046` errors in the untouched `src/app/components/corporate/corporate.component.spec.ts` (lines 94–95). Bootstrap 5 Sass also emits Dart Sass `if()` deprecation warnings during the build.
- Remaining visual checks: reproduce the exact all-charts-open and pagination settings, verify chart aspect ratios and narrow-width behavior in Chrome and Firefox, and confirm production service-worker assets. The narrow browser smoke test showed horizontal overflow from a custom `nowrap` category span; compare against the Bootstrap 4 baseline before deciding whether it is a migration regression.
- Preserve the existing multicolumn fix as a regression check. The original overlap case used Pagination off, so keep pagination behavior and intentional multicolumn content intact.
