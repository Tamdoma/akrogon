# Draw-issues components

Read this reference at build time. Use only the classes listed here.

## Token and layout rules

- Colours come only from the head's CSS custom properties: `--sage-100`, `--sage-300`, `--sage-500`, `--sage-600`, `--sage-700`, `--parchment`, `--beige-light`, `--beige-main`, `--beige-dark`, `--ink`, `--ink-soft`, `--ink-muted`, and `--on-sage`. Fonts come from `--f-display`, `--f-body`, and `--f-mono`.
- A fragment sets geometry only (sizes, positions, path data, and inline `offset-path` for a moving token). Add no style tags, no shadows, and no custom colours.
- Keep sage to at most about 8% of the page, use `.band-dark` at most once, and use at most four display headlines at weight 600 (`h1` and `.part-heading` combined).

## Page structure

- `.band`: full-width horizontal band with responsive side and vertical padding. Wrap each major section in one.
- `.wrap`: centered content container capped at 1180 px. Place directly inside `.band`.
- `.alt-band`: alternate `--beige-light` surface with top and bottom borders. Pair with `.band` to separate neighbouring bands.
- `.content-section`: spaced vertical block inside a band. Use between consecutive subsections.
- `.hero`: two-column opening grid (stacks below 860 px), vertically aligned. Use for the first band when text sits beside a diagram or summary.
- `.grid-two`: equal two-column grid (stacks below 820 px). Use for side-by-side prose, cards, or comparisons.
- `.card-grid`: auto-fitting grid (250 px minimum per column). Use for three or more sibling cards.
- `.card`: bordered rounded card (`--beige-light`, or `--parchment` inside `.alt-band`). Use for compact grouped points.

## Text

- `.part-heading`: weight-600 display section heading capped at 22 ch. Use only for major parts, within the four-headline limit.
- `.eyebrow`: uppercase tracked `--sage-700` label. Place above a heading to name the topic.
- `.text-soft`: muted `--ink-soft` text. Use for captions and secondary notes.
- `.text-small`: 14 px body text. Use for supporting copy or footnotes.
- `.text-mono`: monospace text (`--f-mono`). Use for IDs, dates, counts, and values.
- `.data-line`: 13 px muted monospace line. Use for the opening as-of line and compact metadata rows.
- `.data-num`: 13 px `--sage-700` monospace figure. Use for inline numbers inside cards or rows.

## Diagrams

- `.diagram`: bordered container with horizontal scroll and full-width inline SVG. Wrap every inline SVG diagram in one.
- `.diagram-wide`: modifier on `.diagram` giving the SVG a 900 px minimum width. Use when a wide flow needs horizontal scroll on narrow screens.
- `.diagram-xwide`: modifier on `.diagram` giving the SVG a 1080 px minimum width. Use for dense multi-stage diagrams.
- `.legend`: wrapping key row below a diagram. Use to explain node fills or line strokes.
- `.legend-swatch`: 14 px inline square carrying the same diagonal hatch as `.segment-estimate`. Use it inside `.legend` for estimated durations and other estimated items so a reader can match legend entries to hatched bars.
- `.node-box`: neutral SVG box (`--beige-light` fill, `--beige-main` stroke). Use for standard system parts.
- `.node-box-sage`: sage SVG box (`--sage-100` fill, `--sage-300` stroke). Use for active or system-owned nodes.
- `.node-box-ink`: solid `--ink` SVG box. Use for external boundaries or key anchors.
- `.flow-line`: dashed moving neutral SVG path (`--beige-dark`). Use for secondary or return flow.
- `.flow-line-sage`: dashed moving sage SVG path (`--sage-500`). Use for primary forward flow.
- `.lane-line`: subtle `--beige-main` SVG divider. Use for swimlane guides.
- `.svg-mono`: monospace SVG text. Use for counts, routes, or codes inside diagrams.
- `.svg-soft`: muted `--ink-soft` SVG text. Use for secondary labels inside diagrams.

## Funnel bars

- `.bar-list`: vertical stack of bar rows. Use for counts or drop-off stages.
- `.bar-row`: two-column label-and-track row (stacks below 600 px). Place one per stage inside `.bar-list`.
- `.bar-track`: rounded 30 px `--beige-main` background track. Holds one bar fill.
- `.bar-fill`: growing `--sage-500` bar with monospace value text. Set its width inline to show proportion.
- `.bar-fill-light`: lighter `--sage-300` variant paired with `.bar-fill`. Use for secondary or estimated bars.

## Gates

- `.gate-grid`: auto-fitting grid (160 px minimum per column). Use to show checks or decision gates in sequence.
- `.gate-card`: bordered card inside `.gate-grid`. Holds one gate's owner, rule, and outcome.
- `.gate-owner`: small uppercase label naming who enforces the gate.
- `.gate-own`: modifier on `.gate-card` with dark border and dark `.gate-owner`. Use when the system or team owns the gate directly.

## Loops

- `.loop-grid`: auto-fitting grid (270 px minimum per column). Use for feedback, retry, or review loops.
- `.loop-card`: container inside `.loop-grid` sizing its child SVG to full width. Pair with `.card` when bordered.
- `.loop-ring`: slow-moving dashed `--sage-500` SVG ring. Use for an automated or steady loop.
- `.loop-ring-dark`: modifier on `.loop-ring` switching stroke to `--ink`. Use for an outer or human-driven loop.

## Dark limits band

- `.band-dark`: dark `--ink` band with `--parchment` text, paired with `.band`. Use at most once per page for hard limits.
- `.limit-grid`: three-column bordered grid (stacks below 820 px) inside `.band-dark`.
- `.limit-cell`: single dark cell inside `.limit-grid`. Holds one cap, its number, and a short note.
- `.limit-value`: large `--sage-500` monospace figure. Use for the cell's headline limit.
- `.cell-label`: small uppercase `--ink-muted` label above `.limit-value`.

## Timeline

- `.gantt`: horizontal scroll wrapper around a schedule grid.
- `.gantt-grid`: two-column grid (760 px minimum width) pairing row labels with timeline rows.
- `.row-label`: left-column label inside `.gantt-grid`. Put the item name in `b`.
- `.gantt-row`: 24 px track with 24 column guide lines. Holds positioned `.segment` bars and optional `.date-marker` lines.
- `.segment`: animated horizontal bar positioned with inline `left` and `width`. Always pair with one modifier below.
- `.segment-fixed`: solid `--sage-500` bar for fixed or confirmed durations.
- `.segment-own`: solid `--ink` bar for work the team directly controls.
- `.segment-estimate`: diagonal-striped sage bar for estimated durations.
- `.segment-open`: dashed `--sage-700` outline for an open fork or undecided window.
- `.gantt-axis`: horizontal axis track holding positioned `span` ticks in the right column of `.gantt-grid`.
- `.date-marker`: 1 px vertical `--ink` rule inside `.gantt-row`. Use to mark a cutoff or target date.
- `.key-dates`: auto-fitting grid (170 px minimum) for milestone cards beside or below a timeline.
- `.key-date`: bordered card holding a monospace date in `b` and a short caption in `span`.

## Calculator controls and output

- `.calc-layout`: two-column grid (stacks below 820 px) pairing controls with computed output.
- `.calc-output`: two-column grid of bordered output boxes; put the computed value in `b` and its label in `span` inside each child `div`.
- Plain `input[type=range]` and `input[type=date]` elements are styled by the head. Pair each with a `label` and open on the plan's checked value.

## Tables

- `.table-wrap`: horizontal scroll wrapper around a `table`.
- `.stack-table`: class on `table` that stacks rows below 600 px. Give each `td` a `data-l` attribute with its column header.

## Fact marks

- `.fact-verified`: checked on the vendor's own page, shown with date and source link.
- `.fact-unverified`: not read on a vendor page; stays out of verified totals.
- `.fact-decided`: taken decision from a chart fork.
- `.fact-estimate`: assumed or rough figure, shown with a dotted underline.
- `.fact-calculation`: figure computed from named inputs.

## Build waves

- `.build-groups`: auto-fitting grid (200 px minimum) for build waves or phases.
- `.build-group`: bordered card holding a wave heading and a `ul` of chips.
- `.build-chip`: filled `--sage-500` chip for items built in this wave.
- `.build-chip-outline`: ink-outlined variant paired with `.build-chip` for prerequisites or shared parts.
- `.build-chip-later`: dashed muted variant paired with `.build-chip` for deferred or open-fork items.

## Check list

- `.check-list`: unbulleted vertical list rendering each `li` as a bordered card. Use for conditions, invariants, or failure checks.

## Motion

- Motion comes only from `.flow-line`, `.flow-line-sage`, `.flow-token`, `.loop-ring`, `.loop-ring-dark`, `.bar-fill`, `.bar-fill-light`, `.segment`, `.segment-fixed`, `.segment-own`, `.segment-estimate`, and `.segment-open`.
- Flow lines and loop rings use slow, linear motion solely to show direction; bars and segments grow once on load.
- `.flow-token`: put it on an SVG circle in a swimlane and set the circle's inline `offset-path` in the fragment; the head animates the travel slowly and linearly. It stays under the same pause and reduced-motion rules as the other motion classes.
- The pause button (`.motion-toggle`, which toggles `.motion-paused`) and the `prefers-reduced-motion` rule live in the head and tail. Fragments add no animations or animating scripts.
