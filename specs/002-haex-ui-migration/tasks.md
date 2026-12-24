# Tasks: Move to the shared haex UI layer

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md)

## Phase 1: Setup

- [X] T001 Add `@haex-space/ui` 0.4.0 and `@lucide/vue`, raise `vue` in `package.json`

## Phase 2: Foundation

- [X] T002 Extend the layer in `nuxt.config.ts` and take the theme in `app/assets/css/tailwind.css`
- [X] T003 Read the diagram colours from the layer theme in `scripts/diagrams.ts` and `tests/diagram-palette.test.ts`, regenerate `public/diagrams/`

## Phase 3: User Story 1 - shared look (P1)

**Test**: tests, typecheck, build, browser walk-through.

- [X] T004 [US1] Use the `Shadcn*` components in `app/`, delete `app/components/ui`, `shadcn-nuxt`, `components.json`
- [X] T005 [US1] Move icons to `@lucide/vue` in `app/`
- [X] T006 [US1] Replace neutral `accent`/`secondary` uses and status palette classes in `app/`

## Phase 4: User Story 2 - start page (P2)

- [X] T007 [US2] Keep brand decoration in `app/pages/index.vue` and declare it in `design-check.config.json`

## Phase 5: User Story 3 - feedback (P3)

- [X] T008 [US3] Mount the Toaster in `app/app.vue` with translated labels

## Phase 6: Polish

- [X] T009 Run the design check in `.github/workflows/deploy.yml`
- [X] T010 Rewrite `DESIGN.md` as an extension of the layer's
- [ ] T011 Run all checks and `quickstart.md`

## Dependencies

T001 → T002 → T003 → T004 → T005 → T006 → T007 → T008 → T009 → T010 → T011.
