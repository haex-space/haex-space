# Contract: the page component

File: `app/components/docs/FlowDiagram.vue`, auto-imported as `DocsFlowDiagram` (like `docs/Section.vue` is
`DocsSection`). Used once in `app/pages/docs/architecture/sync.vue`, inside the section "Finding Each Other", after its
intro paragraph.

```vue
<DocsFlowDiagram diagram="connect" />
```

## Props

| Prop | Type | Notes |
| --- | --- | --- |
| `diagram` | string | a key of `diagrams` (`connect`); an unknown key renders nothing and logs one development warning |

No events, no slots, no model. The component reads its texts with `useI18n().t` from
`docs.sync.sections.discovery.connect` and its colours from the page's CSS variables.

## Markup

```text
<section aria-labelledby="…">
  <h3>title</h3>
  <div role="tablist">          one tab per flow (arrow keys move, Enter or Space selects)
  <div class="scene">           overflow-x: auto; min-width 900 px on the scene (the 11 px text then draws at 10.4 px); v-html of render()
    <svg role="img" aria-label="aria"> … </svg>
  <ClientOnly>                  controls exist only with JavaScript
    <div> previous · play/pause · next · <span aria-live="polite">position</span>
  <ol>                          the steps; each a <button>, active one aria-current="step"
```

## Behaviour

- When the scene is wider than its box (a narrow screen), the box scrolls to the connections of the step that was selected or reached, once per step and not per frame; for reduced motion it jumps instead of gliding. The marker and the step list stay the primary guide.

- Starts on the first flow, step 1; playing unless `usePreferredReducedMotion()` is `reduce` (FR-010).
- Plays only while the section is visible (`useIntersectionObserver`); leaving pauses, returning resumes if it was
  playing (FR-005).
- Selecting a tab, a step or a control changes the state at once; the active step keeps its index across a language or
  theme change, because both only change texts and colours.
- The scene is replaced through the render function; per-connection `data-state` values (data-model.md) are updated on
  the existing elements while playing, so the DOM is not rebuilt every frame.
- The travelling marker is one circle moved with `getPointAtLength`; it is hidden when no marker travels.
- Escape and Tab behave natively; nothing traps focus.

## Server-rendered and no-JavaScript view

The server renders the heading, the tabs, the scene in step 1 of the first flow and the `<ol>`. The controls are inside
`ClientOnly`. With JavaScript off the visitor sees the first flow's picture and its full step list (FR-018).

## Test hooks

The component has no test of its own; its logic is `player.ts` and `render.ts`, tested in Node. The browser checks are
in [quickstart.md](../quickstart.md).
