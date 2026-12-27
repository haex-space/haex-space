# Tasks: Versioned documentation

**Input**: Design documents from `/specs/004-versioned-docs/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/addresses.md

**Tests**: FR-014 asks for an automatic check, so its tests are part of the tasks.

## Phase 1: Setup

- [x] T001 Merge the branch `docs/align-with-code` (pull request 85) into `feat/versioned-docs`

## Phase 2: Foundation (blocks all stories)

One version, 3.3, works through the new structure.

- [x] T002 Create the registry `app/docs/versions.ts`: ordered list, newest first, with `id` ("equals the folder name, unique") and `sdk`, `currentVersion`, the derived state and the address helpers
- [x] T003 Move `app/pages/docs`, `i18n/locales/{en,de}/docs`, `app/assets/code-examples`, `app/lib/diagrams/connect-flow.ts` and `public/diagrams/*.svg` into `app/docs/3.3` and `public/diagrams/3.3`; take their imports out of `i18n/locales/{en,de}.ts`
- [x] T004 Create the text modules `app/docs/3.3/{en,de}.ts`, the examples and navigation modules in `app/docs/3.3`
- [x] T005 Add the routes in `app/docs/routes.ts` and the `pages:extend` hook in `nuxt.config.ts`, as in contracts/addresses.md
- [x] T006 Load texts and content of a version in `app/middleware/docs.ts` and give them to pages through `app/composables/useDocs.ts`
- [x] T007 Create `app/components/docs/Link.vue`; use it and `useDocs()` in all pages of `app/docs/3.3/pages`
- [x] T008 Read examples and diagrams from the version in `app/components/docs/CodeBlock.vue` and `app/components/docs/FlowDiagram.vue`
- [x] T009 Make the diagram pipeline work per version in `app/lib/diagrams/pictures.ts`, `scripts/diagrams.ts` and `tests/diagram-*.test.ts`
- [x] T010 Take the navigation from the version in `app/layouts/docs.vue`
- [x] T011 Check in a browser what the prototype left open: links, change of version in an open page, language choice, lazily loaded examples, the page becomes interactive

**Checkpoint**: `/docs` and `/docs/3.3` show the same documentation as before.

## Phase 3: User Story 1 - Readers see the version they use (P1)

**Goal**: 3.2 is the default, and a reader can switch and stay in a version.

**Independent Test**: quickstart.md, steps 2 to 4.

- [x] T012 [US1] Copy 3.3 to `app/docs/3.2` and `public/diagrams/3.2`; compare every statement changed since `main` with the tag `v3.2.3` of haex-vault and correct what does not hold there
- [x] T013 [US1] Make `3.2` the `currentVersion` in `app/docs/versions.ts`
- [x] T014 [US1] Create `app/components/docs/VersionSwitcher.vue` and place it in `app/layouts/docs.vue`; its texts in `i18n/locales/{en,de}/docsVersions.json`
- [x] T015 [US1] Set robots and canonical in `app/layouts/docs.vue`, as in contracts/addresses.md
- [x] T016 [US1] Write `tests/docs-versions.test.ts` with the rules of data-model.md and tests of the address helpers

## Phase 4: User Story 2 - The next version is documented before its release (P1)

**Goal**: 3.3 is public, marked as unreleased, and becomes current by one change.

**Independent Test**: quickstart.md, steps 5 and 6.

- [x] T017 [US2] Show the notice of unreleased and outdated versions with a link to the current version in `app/layouts/docs.vue`
- [x] T018 [US2] Describe in `README.md` how to start a version, make it current and correct an old one

## Phase 5: User Story 3 - Version 2 is back (P2)

**Goal**: The documentation of haex-vault 2 with the content it last had.

**Independent Test**: every page of `/docs/2` opens in both languages.

- [x] T019 [US3] Restore pages, texts, examples and `dev-extension-settings.png` from the parent of `7e38754` into `app/docs/2` and `public/images/docs/2`
- [x] T020 [US3] Adapt component names, icons, colour names and links in `app/docs/2/pages`; leave the wording as it was
- [x] T021 [US3] Add `2` to `app/docs/versions.ts`

## Phase 6: Finish

- [x] T022 [P] Add the new components to section 4 of `DESIGN.md`
- [x] T023 Run all steps of quickstart.md, in both languages, narrow and wide, light and dark

## Dependencies

- Phase 2 blocks everything. US1 needs only phase 2.
- US2 needs T012 and T013, because the notice needs a current version besides 3.3.
- US3 needs phase 2 and T016 (its check finds broken links and missing texts in the restored pages).

## Parallel work

T012 (content) can run beside T014 to T016 (interface and check). T019 and T020 can run beside phase 4.

## Strategy

The first usable state is the end of US1. All stories ship in one pull request, because FR-011
asks for the three versions together.
