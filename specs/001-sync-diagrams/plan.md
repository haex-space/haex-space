# Implementation Plan: Step-by-step connection diagrams on the sync page

**Branch**: `feat/sync-diagrams` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-sync-diagrams/spec.md`

## Summary

One data description of the connection diagram (parts, connections, flows, steps) drives two outputs through one
rendering function: an inline SVG on the sync page that a small player animates and steps through, and six still SVG
pictures (three flows, light and dark) written by a repository command and checked for staleness by the test suite.
Texts live in the existing translation files, keyed by step so shared steps share one wording. No new dependency:
positions are set by hand in the data, animation uses `@vueuse/core`, which the site already ships, and the page
drops no Mermaid code into this section. The docs sentences that call the iroh relay a fallback only are corrected in
the same change. Decisions and their evidence are in [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5.9 (strict), Vue 3.5, Nuxt 4.2; Node 22 (CI and Docker both use 22, which strips
types natively)

**Primary Dependencies**: existing only: `@nuxtjs/i18n` 10.2, `@nuxtjs/color-mode`, `@vueuse/core` 14, Tailwind 4
tokens. No new package.

**Storage**: files only: translation JSON (`i18n/locales/{en,de}/docs/architecture/sync.json`), committed still
pictures in `public/diagrams/`

**Testing**: `node --test "tests/**/*.test.ts"` (the repository's runner); pure modules are tested in Node, the player
and the page by the checks in [quickstart.md](quickstart.md)

**Target Platform**: the public site (Nuxt, server-rendered, Node 22 container); evergreen browsers; phones from 360 px

**Project Type**: web application (single Nuxt project)

**Performance Goals**: the diagram adds under 30 KB of compressed script to the sync page (SC-003); animation runs
only while the section is visible

**Constraints**: works with JavaScript off (step list and first-flow picture), reduced motion, keyboard and screen
reader; one implementation per rule: the page and the pictures share one render function

**Scale/Scope**: one diagram, three flows, 4 to 5 steps each, eight distinct step texts in two languages

## Constitution Check

Gates from `.spaex/constitution.md` (the project's `.specify/memory/constitution.md` is the unfilled template).

| Gate | Result |
| --- | --- |
| Authored in a repository-local worktree on a topic branch, landing by pull request | pass: `.claude/worktrees/sync-diagrams`, PR #46 |
| Speckit workflow followed (specify, review gate, plan, tasks, implement) | pass: spec approved, this plan is the next gate |
| Conventional Commits; no agent attribution; no squash merge | pass: planned for every commit |
| No local absolute paths, no secrets in committed files | pass: only repository-relative paths are committed |
| Graphify consulted before authoring a new named artifact; extend over duplicate | pass: candidates `MermaidDiagram.vue` (wraps Mermaid, cannot highlight or step; stays for the other diagrams) and `docs/Section.vue` (reused as is). The new component is clearly independent |
| Test code in separate files, never next to production code | pass: tests live in `tests/` |
| 500-line limit for hand-written files | pass: the planned modules stay far below it (see Project Structure) |
| No new dependency if it can be avoided (ponytail) | pass: none added; layout by hand-set positions (R2), animation with `@vueuse/core` (R3) |
| Phasing discipline | pass: nothing from haex-vault spec 105 is shown before it ships (FR-016) |

Re-check after design: unchanged. No violation, so the Complexity Tracking table is empty.

## Project Structure

### Documentation (this feature)

```text
specs/001-sync-diagrams/
├── spec.md
├── plan.md              # this file
├── research.md          # decisions R1 to R12 with evidence
├── data-model.md        # diagram, flow, step, player state, validation rules
├── quickstart.md        # how to run the checks and verify each criterion
├── contracts/
│   ├── diagram-data.md  # the data module and its validation errors
│   ├── i18n-keys.md     # every translation key, plus the docs sentences to correct
│   ├── export-cli.md    # the picture command, the stale check, output names
│   └── component.md     # the page component: props, markup, states
├── reference/           # the agreed prototype pictures (not deliverables)
├── checklists/requirements.md
└── tasks.md             # created by /speckit-tasks
```

### Source Code (repository root)

```text
app/
├── lib/diagrams/
│   ├── connect-flow.ts   # the data: parts, connections, flows, steps (no text)
│   ├── model.ts          # types and validation (FR-013)
│   ├── geometry.ts       # connection paths, badge and failure-marker positions
│   ├── render.ts         # one function: scene SVG for the page and for the pictures
│   ├── player.ts         # pure: which step and marker position at a given time
│   └── palette.ts        # token names, oklch to hex, contrast ratio
├── components/docs/
│   └── FlowDiagram.vue   # tabs, scene (v-html), controls, ordered step list
└── pages/docs/architecture/sync.vue   # places the component in "Finding Each Other"
i18n/locales/{en,de}/docs/architecture/sync.json    # new keys, corrected sentences
i18n/locales/{en,de}/docs/architecture/index.json   # corrected relay sentence
scripts/
└── diagrams.ts           # `export` and `check`; thin: reads files, calls render
public/diagrams/          # six committed pictures
tests/
├── diagram-model.test.ts
├── diagram-render.test.ts
├── diagram-player.test.ts
├── diagram-i18n.test.ts
└── diagram-pictures.test.ts   # fails when the committed pictures are stale
```

**Structure Decision**: a single Nuxt project. Everything that has no Vue or Nuxt import sits in `app/lib/diagrams/`
with `.ts` import extensions, so Node can run it directly for the picture command and the tests (the existing
release-storage test already imports a `.ts` file this way). Only `FlowDiagram.vue` knows Vue.

## Complexity Tracking

None: no constitution violation to justify.
