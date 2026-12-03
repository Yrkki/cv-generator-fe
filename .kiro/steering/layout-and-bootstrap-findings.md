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

## Bootstrap 4 to 5 migration handoff

- The current manifest declares `bootstrap` `^4.6.2` and `jquery` `^3.8.0` (`package.json`). The migration has not started. The Bootstrap Sass deprecation warnings seen in builds originate from the Bootstrap 4 Sass sources.
- Before upgrading, inventory usages of Bootstrap classes, Sass variables/mixins, JavaScript plugins, and data attributes. In particular check Bootstrap 4 → 5 attribute changes (`data-*` to `data-bs-*`), removed jQuery plugin assumptions, renamed utilities/components, form markup, custom Sass imports, and Angular/test compatibility.
- There is a historical stash named `work on bootstrap 5`. Inspect it with `git stash show` before considering reuse; do not apply it wholesale.
- Preserve the multicolumn fix as a regression check during the migration. Test the supplied all-charts-open settings at the 3840 × 2160 CSS viewport with three outer columns; also cover pagination on/off, narrower responsive layouts, and chart aspect ratios in Chrome and Firefox where available. Confirm service-worker assets are current.
- Check `git status` and preserve existing local changes before starting migration work.
