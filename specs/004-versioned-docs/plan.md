# Implementation Plan: Versioned documentation

**Branch**: `feat/versioned-docs` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/004-versioned-docs/spec.md`

## Summary

Each version is one folder with its pages, texts, code examples and navigation. A small
registry names the versions and the current one. The build turns the folders into routes:
`/docs/<version>/…` for every version and `/docs/…` for the current one. Texts and examples
of a version are loaded only when one of its pages opens. Details: [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 5, Vue 3, Nuxt 4.7

**Primary Dependencies**: `@nuxtjs/i18n` 10.8, `@nuxtjs/mdc`, `@haex-space/ui`; no new dependency

**Storage**: files in the repository

**Testing**: `node --test` (`pnpm test`), `pnpm typecheck`, design check, `pnpm diagrams:check`, one run over all rendered pages

**Target Platform**: Node server with server-side rendering, current browsers

**Project Type**: web application

**Performance Goals**: a page transfers the texts of its own version and language only (SC-005)

**Constraints**: existing addresses under `/docs` keep working (SC-002)

**Scale/Scope**: 3 versions with 17 pages each in 2 languages: 136 addresses, the unversioned ones included

## Constitution Check

| Rule | Result |
| ---- | ------ |
| Spec Kit workflow with review gates | pass: spec approved, this plan is up for review |
| Existing code first (graphify, ponytail) | pass: see Reuse; no new dependency |
| `DESIGN.md` and shared components | pass: see UI Building Blocks |
| Tests in separate files, checks for non-trivial logic | pass: `tests/docs-versions.test.ts` |
| Files below 500 lines | pass for code; copied pages keep the size they have |
| Duplication only with a reason | justified, see Complexity Tracking |
| Pull request, no squash, no self-reference | pass |

Checked again after the design: no change.

## Reuse

**Reused as it is**

- `deepMerge` (`i18n/deepMerge.ts:1`) merges the text files of a version.
- `restoreImportMeta` (`app/utils/importMeta.ts`) for the code examples.
- `MermaidDiagram` (`app/components/MermaidDiagram.vue`) for the diagrams of version 2.
- `renderPictures`, `pictureProblems`, `dataProblems` and `lookup` (`app/lib/diagrams/pictures.ts`), apart from the folder below.

**Extended**

- `DocsCodeBlock` (`app/components/docs/CodeBlock.vue`): looks up `path` in the examples of the current page's version instead of one global set. Callers: all documentation pages, unchanged.
- `DocsFlowDiagram` (`app/components/docs/FlowDiagram.vue`): receives the diagram data of its version and reads the pictures from that version's folder. Caller: `architecture/sync.vue` of 3.2 and 3.3.
- `pictures.ts`: the picture folder takes the version. Callers: `scripts/diagrams.ts`, `DocsFlowDiagram`, two tests.
- `scripts/diagrams.ts`: `export` and `check` run over every version that has diagram data.
- `app/layouts/docs.vue`: navigation comes from the version; gains the switcher and the notice.
- `nuxt.config.ts`: a `pages:extend` hook adds the documentation routes.

**New**

- Registry and pure address logic, `app/docs/versions.ts`. Nothing similar exists: the graph shows only the release lookup of the download pages (`server/api/releases/`), which knows app installers, not documentation.
- `useDocs()`, `app/composables/useDocs.ts`: texts and links of the version of the current page. `useI18n` and `useLocalePath` cannot know the version.
- Route middleware `app/middleware/docs.ts`: loads texts and examples before the page renders. The only existing middleware checks sign-in.
- `tests/docs-versions.test.ts`.

## UI Building Blocks

**Reused as it is**

- `ShadcnDropdownMenu*` and `ShadcnBadge` (`@haex-space/ui`) inside the switcher.
- `DocsAlert`, type `info`, for the notice on unreleased and outdated versions. The layer keeps `warning` for the loss of a connection or of state, never for a hint.

**Extended**

- Layout `docs` (`app/layouts/docs.vue`): switcher at the top of the left sidebar, which is also the menu on narrow screens; notice above the content.

**New**

- `DocsVersionSwitcher` (`app/components/docs/VersionSwitcher.vue`): lists all versions with their state. The dropdown of the layer is a set of parts without this logic. It belongs to this site and not to the layer, because only this site has documentation versions.
- `DocsLink` (`app/components/docs/Link.vue`): `NuxtLinkLocale` that stays in the version of the page. `NuxtLinkLocale` belongs to the i18n module and cannot be extended.
- `DESIGN.md`, section 4: both are added to the row of the documentation components.

No action can fail here, so the feature needs no toast. An unknown address shows the existing "not found" page.

## Project Structure

### Documentation (this feature)

```text
specs/004-versioned-docs/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/addresses.md
└── tasks.md             # created by /speckit-tasks
```

### Source Code (repository root)

```text
app/
├── docs/
│   ├── versions.ts              # registry, current version, address logic
│   ├── routes.ts                # routes for the build, from the folders
│   ├── content.ts               # loads the modules of a version
│   ├── 2/                       # one folder per version
│   ├── 3.2/
│   └── 3.3/
│       ├── pages/**.vue
│       ├── texts/{en,de}/**.json
│       ├── examples/**.md
│       ├── parts/**.vue         # optional: parts of a page that is too long
│       ├── navigation.ts
│       ├── diagrams.ts          # only where the version has step diagrams
│       ├── en.ts  de.ts         # texts of the version as one module per language
│       └── content.ts           # examples, navigation and diagrams as one module
├── components/docs/{Link,VersionSwitcher}.vue
├── composables/useDocs.ts
├── layouts/docs.vue
└── middleware/docs.ts
public/diagrams/<version>/*.svg
tests/docs-versions.test.ts
```

Gone afterwards: `app/pages/docs/`, `i18n/locales/{en,de}/docs/`, `app/assets/code-examples/`
and `app/lib/diagrams/connect-flow.ts`. Their content moves into the version folders.

**Structure Decision**: one folder per version, so that a change to a version can only touch
its folder and a new version is a copy of a folder. Components, layout and diagram engine
stay shared.

## Order of work

1. Merge `docs/align-with-code` (pull request 85) into this branch.
2. Move the documentation into `app/docs/3.3`; registry, routes, texts, links and examples work with this one version. First check in a browser what the prototype left open (research.md).
3. Copy it to `app/docs/3.2`, take out what only holds for 3.3, checked against the tag `v3.2.3` of haex-vault; 3.2 becomes the current version.
4. Switcher, notice, search engine hints, automatic check.
5. Restore version 2 from the last commit before `7e38754`, with the component names of today.
6. `README.md`: how to start a version, release it and correct an old one.

Pull request 85 is closed when this feature is merged, because its commits are part of it.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|--------------------------------------|
| Pages and texts exist once per version | Versions must not influence each other (FR-002) | Shared pages with conditions per version: every change to the next version could change an old one |
| Shared components stay unversioned | One design for all versions, no copies of UI code | A copy per version would keep outdated UI code alive; the page run in quickstart.md finds a break |
