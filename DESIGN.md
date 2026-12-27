# DESIGN.md: what haex.space does differently

**Extends**: `node_modules/@haex-space/ui/DESIGN.md` (the design document of the
shared layer `@haex-space/ui`). Read it first; only additions and differences
follow. Sections not listed here apply unchanged.

## 3. Typography

| Role | Size |
| ---- | ---- |
| Hero title (start page) | `text-4xl`, `md:text-6xl` |
| Page title, documentation and marketplace | `text-4xl`, may start at `text-3xl` on small screens |
| Page title, dashboard and tools | `text-3xl` |
| Section title | `text-xl` to `text-2xl` |

## 4. Components

Components come from the layer (`Shadcn*`, `Ui*`); icons from `@lucide/vue`.
Components of this site:

| Component | Use it for | Path |
| --------- | ---------- | ---- |
| `LoadError` | a load that failed, in place of the content, with a retry | `app/components/LoadError.vue` |
| `MobileNav` | the header links on narrow screens | `app/components/MobileNav.vue` |
| `DocsSection`, `DocsStep`, `DocsCodeBlock`, `DocsAlert`, `DocsFeatureGrid`, `DocsFlowDiagram`, `DocsLink`, `DocsVersionSwitcher` | documentation pages | `app/components/docs` |

The Toaster is mounted once in `app/app.vue`; features call `toast` from
`vue-sonner`.

In `DocsAlert`, `info` is `tertiary`, `warning` is `warning`, `danger` is
`destructive`.

## 5. Layouts

| Layout | Use it for | Path |
| ------ | ---------- | ---- |
| `default` | all other pages | `app/layouts/default.vue` |
| `docs` | documentation | `app/layouts/docs.vue` |
| `auth` | sign-in, registration, password | `app/layouts/auth.vue` |

## 6. Interaction and feedback

- **Success** of an action: a toast; the sign-in, registration and password
  flows keep their full success view.
- **Error** of an action: a toast; never only a console entry. A failed load is
  shown where the content would be, wrong input at the field.
- **Loading**: a spinner; a skeleton only where the shape of the content is
  known.
- **Destructive action**: confirmed with AlertDialog; typing the name only when
  much is lost for good. The browser's `confirm()` is not used.

## 8. Exceptions

| Place | What it may do differently | Why |
| ----- | -------------------------- | --- |
| `app/pages/index.vue` | use `primary` and `secondary` as decoration | the start page is promotional |
| `tests/diagram-palette.test.ts` | hold colour literals | fixtures of the colour conversion tests |

## 9. Checks

`node node_modules/@haex-space/ui/scripts/check-design.js` (also in CI), set up
in `design-check.config.json`.
