# Implementation Plan: Move to the shared haex UI layer

**Branch**: `feat/haex-ui` | **Date**: 2026-12-24 | **Spec**: [spec.md](spec.md)

## Summary

Extend the Nuxt layer `@haex-space/ui` 0.4.0, delete the local shadcn copies,
take theme and tokens from the layer, and shrink `DESIGN.md` to what haex.space
does differently. One pull request, committed in the order of "Design".

## Technical Context

**Language/Version**: TypeScript 5.9, Vue 3.5.26 or newer (see research), Nuxt 4

**Primary Dependencies**: `@haex-space/ui` 0.4.0, `@lucide/vue`, `reka-ui`, Tailwind 4, `vue-sonner`

**Testing**: `pnpm test`, `pnpm typecheck`, `pnpm build`, the layer's `check-design.js`, browser walk-through

## Constitution Check

| Principle | Result |
| --------- | ------ |
| reuse before writing | the layer replaces local components |
| DESIGN.md | rewritten as an extension in the same change |
| files up to 500 lines | no file grows |
| topic branch in `.worktrees/`, pull request | yes |

No violations. The diff is large because it replaces components in about 40
files; most of it is mechanical and is kept in its own commits.

## Reuse

- **Reused as it is**: `contrastRatio`, `oklchToHex`, `composite`, `readTokens` (`app/lib/diagrams/palette.ts`); `useColorMode`, `useI18n`.
- **Extended**: `scripts/diagrams.ts` and `tests/diagram-palette.test.ts` read the layer's `theme.css` instead of the site stylesheet. No signature changes.
- **New**: `design-check.config.json`; a CI step running the layer's check.

## UI Building Blocks

- **Reused as it is** (from the layer): Button, Badge, Card, Input, Textarea, Select, Label, Dialog, AlertDialog, DropdownMenu, Popover, Command, Tabs, Separator, Progress, Sonner; layouts `default`, `docs`, `auth` stay local.
- **Extended**: nothing in the layer.
- **New**: nothing.
- **Feedback**: the Toaster is mounted once; existing inline messages stay (separate change).

## Design

1. Dependencies: add `@haex-space/ui` (exact 0.4.0) and `@lucide/vue`, raise `vue` to `^3.5.26`.
2. `nuxt.config.ts` extends the layer; `app/assets/css/tailwind.css` imports `theme.css` and the layer's components as source, and loses its own colour, radius and sidebar values. Shiki and editor rules stay.
3. Replace component tags with `Shadcn*`, delete `app/components/ui`, the `shadcn-nuxt` module and `components.json`; `cn` comes from the layer or stays in `app/lib/utils.ts` only if still imported.
4. Icons: `lucide-vue-next` to `@lucide/vue`.
5. Neutral uses of `accent` and `secondary` become `muted` or `hover`; `variant="secondary"` buttons are checked one by one.
6. Status palette classes become `success`, `warning`, `destructive` or `tertiary` (info); the rating stars become `tertiary`.
7. Mount `<ShadcnSonner>` in `app/app.vue`, client only, with the colour mode and translated labels.
8. Start page keeps brand decoration.
9. `design-check.config.json` (`migration` on until step 5 is done, then the brand use of `secondary` is allowed); exceptions with reasons for the diagram test fixtures and the start page; CI step.
10. `DESIGN.md`: `Extends` the layer's document; only the additions (documentation components, layouts, start page, toasts for action results).

## Project Structure

```text
nuxt.config.ts  package.json  design-check.config.json  DESIGN.md
app/app.vue  app/assets/css/tailwind.css
app/pages/  app/components/  app/layouts/
scripts/diagrams.ts  tests/diagram-palette.test.ts  public/diagrams/
.github/workflows/deploy.yml
```

No `data-model.md` and no `contracts/`.
