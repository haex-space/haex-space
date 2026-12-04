---
description: "Task list for the step-by-step connection diagrams on the sync page"
---

# Tasks: Step-by-step connection diagrams on the sync page

**Input**: Design documents from `specs/001-sync-diagrams/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md),
[contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: Requested by the spec (FR-013, FR-014, SC-004): the data rules, the translation completeness, the contrast of
the token pairs, the player clock and the stale-picture comparison are tests. Test code lives in `tests/`, never next to
production code. The component and the page have no test of their own; their checks are the browser checks of
[quickstart.md](quickstart.md) (T022, T030, T043).

**Organization**: grouped by user story. The shared render function and the data come first (Phase 2) because the page
and the pictures both use them (FR-012).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: US1 (the diagram on the page), US2 (everyone can use it), US3 (the still pictures)
- Paths are relative to the repository root. Commands run in the Nix development shell
  (`nix develop --command <command>`); Node 22 strips types, so the pure modules use `.ts` import extensions.

## Delivery in slices (one pull request each)

| PR | Tasks | What it delivers |
| --- | --- | --- |
| A | T001 to T015 | data, validation, geometry, palette, render function, translation keys, their tests; nothing visible on the site yet |
| B | T016 to T025 | US1: the player and the component on the sync page, in both languages |
| C | T026 to T031 | US2: the accessibility and theme work the component needs beyond B, and the contrast test |
| D | T032 to T038 | US3: the picture command, the six pictures, the stale check, `pnpm build` runs the check |
| E | T039 to T046 | the corrected docs sentences, the size check, the manual checks and the closing of the spec |

PR C may be folded into B if the component is written with the accessibility rules from the start; the tasks stay
separate so each criterion has a place where it is checked.

---

## Phase 1: Setup

**Purpose**: the folders and scripts the later tasks fill.

- [x] T001 Create `app/lib/diagrams/` and add the `diagrams:export` and `diagrams:check` scripts to `package.json`
  (`node scripts/diagrams.ts export` and `node scripts/diagrams.ts check`); `scripts/diagrams.ts` starts as a stub that
  prints its usage and exits 1, so the scripts exist before PR D fills them. Do not change `build` yet (T038).
- [x] T002 [P] Check that `node --test "tests/**/*.test.ts"` loads a test that imports a `.ts` file from `app/lib/diagrams/`
  with an explicit extension, as `tests/release-storage.test.ts` does; this is the pattern every module test below
  uses. Record the result as a comment-free passing test in T006, not as a separate file.

---

## Phase 2: Foundational (blocks every story)

**Purpose**: the data, the checks on it and the one render function (research R1, R2, R5).

- [x] T003 [P] Write `app/lib/diagrams/model.ts`: the types `Diagram`, `Part`, `Connection`, `Step`, `Flow` exactly as in
  [data-model.md](data-model.md) and `validateDiagram(diagram): string[]` with the seven rules and the problem lines of
  [contracts/diagram-data.md](contracts/diagram-data.md). No Vue or Nuxt import.
- [x] T004 [P] Write `tests/diagram-model.test.ts`: a valid diagram returns `[]`; one broken diagram per rule returns the
  exact problem line of the contract (duplicate id, unknown part, unknown connection, `uses` and `failed` both or neither,
  unknown or empty flow, unused step, unused connection, part outside `size`). Runs first and fails until T003 exists.
- [x] T005 Write `app/lib/diagrams/connect-flow.ts`: `connectDiagram` and `diagrams = { connect: connectDiagram }` with the
  four parts (`phone`, `nostr`, `iroh`, `desktop`), the five connections (`announce`, `hear`, `direct`, `toRelay`,
  `fromRelay`), the eight steps and the three flows (`same`, `networks`, `blocked`) of [data-model.md](data-model.md).
  Positions and lanes are set by hand so the scene is about 950 by 280 units and the direct path runs through the middle
  (research R2); take them from the reference pictures in `specs/001-sync-diagrams/reference/`. Structure only, no text.
- [x] T006 Extend `tests/diagram-model.test.ts` (same file as T004, so not parallel): `validateDiagram(connectDiagram)` is `[]`;
  each flow has the steps of the table in [data-model.md](data-model.md); "same" has 4, "networks" and "blocked" 5; the
  file loads through a plain `import` with its `.ts` extension (this closes T002).
- [x] T007 [P] Write `app/lib/diagrams/palette.ts`: token names used by the scene (`--primary`,
  `--card`, `--border`, `--muted-foreground`, `--foreground`, `--background`, `--destructive`),
  `oklchToHex`, `composite(color, over)` for the
  alpha border of the dark block, `contrastRatio(a, b)` (WCAG 2.1) and `readTokens(css): { light, dark }` that parses the
  `:root` and `.dark` blocks of `app/assets/css/tailwind.css` (research R5). Pure, no I/O: the caller passes the CSS text.
- [x] T008 [P] Write `app/lib/diagrams/geometry.ts`: the connection path (side of `from` to the opposite side of `to`, the
  lane offset, horizontal-vertical-horizontal with rounded corners), the badge position, the label position (on the
  vertical run or above a straight line) and the failure-marker position (middle of the failed connection), as in the
  "Derived values" section of [data-model.md](data-model.md). Part size is the constant 190 by 62.
- [x] T009 Write `app/lib/diagrams/render.ts`: one function `renderScene(diagram, flowId, state, texts, colors)` that returns
  the SVG string, where `state` is the step index (the last step for a picture) and `colors` is either CSS variables
  (page) or baked hex values (pictures). It draws parts, connection states `dim`, `later`, `lit`, `cur`, `fail` as
  `data-state` values on stable element ids, number badges ("4·5": a circle for one number, a pill for several), labels,
  the failure cross, the `role="img"` and `aria-label`, and escapes every text. It also exports `renderPicture(…)`, the
  scene plus a divider and the numbered English step list, with no timestamps and no random ids (deterministic, see
  [contracts/export-cli.md](contracts/export-cli.md)). Depends on T003, T005, T007, T008.
- [x] T010 [P] Add the keys of [contracts/i18n-keys.md](contracts/i18n-keys.md) under `docs.sync.sections.discovery.connect` in
  `i18n/locales/en/docs/architecture/sync.json` and `i18n/locales/de/docs/architecture/sync.json`, with the wording of the
  contract. Before keeping a step text, check it against its source in [research.md](research.md) R8 (the contract says so)
  and change the text, not the source, when they differ. Do not touch the sentences to correct yet (T039).
- [x] T011 [P] Write `tests/diagram-i18n.test.ts`: every key of the contract exists, is a non-empty string and differs from
  the key itself in both locales; every `parts.<id>`, `steps.<id>`, `flows.<id>` and labelled `connections.<id>` of
  `connectDiagram` has a key (so adding a part without a text fails); the error line is `i18n <locale>: missing <key>`.
- [x] T012 [P] Write `tests/diagram-render.test.ts`: for each flow and each step index, `renderScene` marks exactly the
  connections of the data model's state table as `cur`, `lit`, `later`, `dim` or `fail`; the badge of a shared connection
  shows both numbers; the failed step draws the cross and no moving connection; the output is escaped (a text with `<`
  stays text); two calls give identical strings.
- [x] T013 [P] Write `tests/diagram-palette.test.ts`: `oklchToHex` against known values, `composite` of the dark border over
  the dark background, `readTokens` on the real `app/assets/css/tailwind.css` returns both blocks with every token the
  scene uses, and a missing token is an error that names it.
- [x] T014 [P] Write `tests/diagram-geometry.test.ts`: the path of every connection of `connectDiagram` starts at a part side
  and ends at the opposite side of the other part, stays inside `size`, and two connections that leave one side with
  different lanes do not share a start point.
- [x] T015 Run `pnpm test` and `pnpm typecheck`; fix what they show. Open PR A.

**Checkpoint**: the data, its rules, the texts and the render function exist and are tested; the site shows nothing new.

---

## Phase 3: User Story 1 - A visitor sees how two devices connect, step by step (P1)

**Goal**: the sync page shows the diagram with three flows, numbered steps, a moving marker and the controls.

**Independent test**: open the sync page, play all three flows to the end and step through them by hand; each step's text
matches what the diagram highlights.

- [x] T016 [US1] Write `app/lib/diagrams/player.ts` (pure): the player state, `selectFlow`, `selectStep`, `next` and
  `previous` (clamped, not wrapping), `play`, `pause`, `tick(dt)` that advances and, after the last step, wraps to step 0
  while playing, and `frameAt(flow, step, elapsed)` returning `{ segment, reverse, progress }` or `null`. Constants
  `SEGMENT_MS = 1400` and `DWELL_MS = 1400`; a step lasts `segments * SEGMENT_MS + DWELL_MS`, with `segments` doubled when
  `both` ([data-model.md](data-model.md), "Player state"). `elapsed` is clamped at zero (research R3).
- [x] T017 [P] [US1] Write `tests/diagram-player.test.ts`: step durations of every step of `connectDiagram`; `tick` crosses a
  step boundary and wraps after the last step only while playing; `next` at the last step and `previous` at the first
  stay put; `selectStep` resets `elapsed`; a negative `elapsed` (a click that sets the start after the frame time, the bug of
  the prototype) is clamped and never gives a negative segment; `frameAt` is `null` for the failed step and during the
  dwell; a two-way step travels there and back (`reverse`).
- [x] T018 [US1] Write `app/components/docs/FlowDiagram.vue` after [contracts/component.md](contracts/component.md): the `diagram`
  prop (an unknown key renders nothing and logs one development warning), the tabs, the scene through `v-html` of
  `renderScene` with CSS-variable colours, the controls inside `ClientOnly`, the `<ol>` of steps as buttons with
  `aria-current="step"`, the position text `connect.position`. Texts come from `useI18n().t` under
  `docs.sync.sections.discovery.connect`; nothing is typed into the component. Stays under 500 lines.
- [x] T019 [US1] Drive the component with the player: `useRafFn` for the clock, `useIntersectionObserver` so it runs only while
  visible and resumes after leaving only if it was playing, one marker circle moved with `getPointAtLength` on the
  connection's own path element and hidden when no marker travels, and `data-state` updated on the existing elements so
  the DOM is not rebuilt every frame. A flow, tab or step change takes effect at once (FR-005).
- [x] T020 [US1] Keep the active step across a language or theme change: the state lives in the component, the scene is
  re-rendered from the same `(flow, step)` with the new texts, and colours follow the CSS variables on their own.
- [x] T021 [US1] Place `<DocsFlowDiagram diagram="connect" />` in `app/pages/docs/architecture/sync.vue`, in the section
  "Finding Each Other", after its intro paragraph ([contracts/component.md](contracts/component.md)).
- [x] T022 [US1] Check in the running site (quickstart, section 2, first two rows): play each flow to the end, step by hand,
  the failure marker in step 4 of "Direct path blocked", the two-way step travels there and back, selecting a step from the
  list works, the flow starts again after the last step. Fix what the check shows.
- [x] T023 [US1] Check the diagram text in both languages against FR-015: the Nostr relay card says announcements only and no
  vault data and no chat, the iroh relay card says encrypted traffic only. If the part subtitles of the contract do not say
  this plainly enough, change the keys of T010 in both locales and the contract in the same change.
- [x] T024 [US1] Run `pnpm test` and `pnpm typecheck`.
- [x] T025 [US1] Open PR B.

**Checkpoint**: US1 works on the page for sighted mouse users; the rest of the audience is Phase 4.

---

## Phase 4: User Story 2 - Everyone can use it (P2)

**Goal**: keyboard, screen reader, phone, dark theme, reduced motion and the German site all work.

**Independent test**: keyboard only; a screen reader; 360 px wide; both themes and languages; reduced motion on.

- [ ] T026 [US2] Keyboard and focus in `app/components/docs/FlowDiagram.vue`: the tabs follow the tablist pattern (arrow keys
  move, Enter or Space selects), every control and step button shows a visible focus ring from the site's tokens, nothing
  traps focus (FR-009, SC-002).
- [ ] T027 [US2] Reduced motion: `usePreferredReducedMotion()` is `reduce` at load starts the flow paused on step 1 and
  nothing moves for 30 seconds without a visitor action; pressing a control moves it (FR-010, SC-005).
- [ ] T028 [US2] 360 px: the scene sits in a box with `overflow-x: auto` and the SVG has a `min-width`, the controls and the tab
  row wrap, long German step texts wrap, and the page has no sideways scrollbar (FR-011, SC-006).
- [ ] T029 [P] [US2] Extend `tests/diagram-palette.test.ts` (so after T013) with the contrast test of research R5: the WCAG
  ratio of foreground on card and muted-foreground on card (the pairs the scene draws text with; the badge number is foreground on card, not on the primary colour) is at least 4.5 in both the `:root`
  and the `.dark` block; the failure message prints the pair, the block and the ratio (FR-008).
- [ ] T030 [US2] Check in the running site: quickstart section 2, rows "Keyboard only", "Screen reader", "Reduced motion",
  "360 px", "Dark theme and German" (switch language and theme while a flow plays: the active step stays), and "No
  JavaScript" (the first flow's picture and the full step list show; the picture comes from T033, so repeat this row in T043
  if the pictures are not in yet). Fix what the check shows.
- [ ] T031 [US2] Run `pnpm test` and `pnpm typecheck`; open PR C (or fold it into PR B).

**Checkpoint**: US1 and US2 are complete on the page.

---

## Phase 5: User Story 3 - The same diagrams exist as pictures (P3)

**Goal**: six committed pictures, written by one command, checked for staleness.

**Independent test**: run the picture command and compare the files with the page: the numbers and texts agree.

- [ ] T032 [US3] Write `scripts/diagrams.ts` after [contracts/export-cli.md](contracts/export-cli.md): `export` writes
  `public/diagrams/flow-<flow>-<theme>.svg` for the three flows and both themes through `renderPicture` with colours baked
  from `readTokens` of `app/assets/css/tailwind.css` and texts from the English file; `check` validates the data, checks the
  translations of both locales, compares the committed pictures and writes nothing. Problem lines and exit codes as in the
  contract (`stale:`, `missing:`, `unexpected:`, `i18n <locale>: missing <key>`). It reads files and calls the render
  function; it holds no drawing logic.
- [ ] T033 [US3] Run `pnpm diagrams:export`, open one picture of each flow on its own in a browser (numbered connections, the
  English step list below), commit the six files, and run the command a second time: nothing changes (deterministic).
- [ ] T034 [P] [US3] Write `tests/diagram-pictures.test.ts`: renders the six pictures in memory and compares byte for byte with
  the committed files; the failure names each stale or missing file and says `pnpm diagrams:export` fixes it; a picture
  without a flow is reported as `unexpected`.
- [ ] T035 [US3] Prove that the checks fail when they should (quickstart section 1, the three "break something" cases) and undo
  each: rename a connection id in a step, delete one German step text, change a colour token. Note the three results in the PR
  description.
- [ ] T036 [US3] Compare a picture with the page: the step numbers and texts agree (US3 acceptance scenario 2).
- [ ] T037 [US3] Run `pnpm test` and `pnpm diagrams:check`.
- [ ] T038 [US3] Change `package.json` so `build` is `node scripts/diagrams.ts check && nuxt build` (research R6; pnpm does not run
  `pre` scripts by default), run `pnpm build` once, and open PR D.

**Checkpoint**: all three stories work; the pictures are ready for the README follow-up in haex-vault.

---

## Phase 6: Docs sentences, size and closing

**Purpose**: FR-016 and the measurements that need the finished page.

- [ ] T039 Correct the sentences of [contracts/i18n-keys.md](contracts/i18n-keys.md), section "Sentences to correct", in
  `i18n/locales/{en,de}/docs/architecture/sync.json` (`discovery.intro`, `discovery.iroh.description`, the one sentence of
  `discovery.nostr.description`) and in `i18n/locales/{en,de}/docs/architecture/index.json`
  (`sections.services.relays.description`). Grep both locales and the page for any other sentence that presents the iroh
  relay as used only when devices cannot reach each other directly and correct it the same way (FR-016, every call site).
- [ ] T040 [P] Check that nothing from haex-vault spec 105 appears in a text, a picture or a comment: no second route through the
  relay list, no grace period (FR-016). If spec 105 is fully shipped by then, that is a separate change, as the spec says.
- [ ] T041 [P] Size (SC-003, quickstart section 4): build before and after on the same machine and compare the compressed script
  of the sync page; it grows by less than 30 KB, and the component does not import Mermaid (FR-017). Put both numbers into the
  PR description.
- [ ] T042 [P] Real devices (quickstart section 5, research R8): a phone and a desktop with one vault on one Wi-Fi connect directly;
  the phone on mobile data connects through the relay and then moves to a direct path or stays. If what is seen differs from a
  step text, change the text, not the check. Needs a person; record the result in the PR description.
- [ ] T043 Repeat the "No JavaScript" row of the quickstart (FR-018) now that the pictures exist, and look at the corrected
  sentences on the page in both languages.
- [ ] T044 [P] Readers (SC-001, quickstart section 6): show the section to five people who do not know the product, one pass through
  "Different networks"; at least four say in which order the devices exchange messages and in which step a relay is involved.
  Needs people; record the result.
- [ ] T045 Update `specs/001-sync-diagrams/spec.md` status from Draft to Done once T042 and T044 are recorded, and note in the PR that
  putting the pictures into the haex-vault README is the follow-up in that repository.
- [ ] T046 Run `pnpm typecheck`, `pnpm test`, `pnpm diagrams:check`; open PR E.

---

## Dependencies and order

- Phase 1 first. Phase 2 blocks everything: T003 and T004 first; T005 needs T003; T009 needs T003, T005, T007, T008; T012, T013,
  T014 follow the modules they test; T010 and T011 are independent of the code.
- Phase 3 needs Phase 2 (T016 needs T003 and T005; T018 needs T009 and T010). T017 can run in parallel with T018.
- Phase 4 edits the component of Phase 3, so it follows PR B unless the two are folded together.
- Phase 5 needs only Phase 2 (the render function and the tokens), so PR D can start before PR B is merged; T038 comes last
  because `build` then runs the check.
- Phase 6: T039 to T041 can run once the page exists; T042 and T044 need people and gate the status change of T045.

## Parallel examples

- Phase 2, after T003: T004, T007, T008, T010, T011 together; then T012, T013, T014 once their modules exist.
- Phase 5: T034 while T033 is being reviewed.
- Phase 6: T040, T041, T042 and T044 together.

## Implementation strategy

MVP is PR A plus PR B: the diagram on the page in both languages. PR C closes the accessibility criteria, PR D adds the pictures
the README needs, PR E corrects the sentences and records the checks that need people. Each PR leaves `pnpm test` and
`pnpm typecheck` green.
