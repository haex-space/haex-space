# DESIGN.md: how haex.space looks and behaves

**Extends**: none. The components are generated from shadcn-vue (`components.json`)
and belong to this repository.

## 1. Character

haex.space is bold and colourful: the product site, the documentation, the
marketplace and the developer dashboard share a promotional look. `primary` and
`secondary` mark actions and may also be used as decoration.

## 2. Colour and tokens

**Values live in**: `app/assets/css/tailwind.css` (light and dark)

| Token / role | Use |
| ------------ | --- |
| `background`, `foreground` | page and body text |
| `card`, `popover` (+ `-foreground`) | raised surfaces and overlays |
| `muted`, `muted-foreground` | quiet surfaces, secondary text |
| `accent`, `accent-foreground` | hover and highlighted rows; not a brand colour |
| `primary` | the main action of a view, links, focus ring; decoration |
| `secondary` | the second action beside `primary`; decoration |
| `destructive` | deleting and errors |
| `success` | a successful or passed state (not defined yet, see below) |
| `warning` | a state that needs attention (not defined yet, see below) |
| `border`, `input`, `ring` | outlines and focus |

Status is shown with `destructive`, `success` and `warning` only. A palette
class (`green-…`, `yellow-…`, `amber-…`, `red-…`) is not used for status.
`success` and `warning` are added to the theme stylesheet before their first
use.

[OPEN: may literal palette colours stay for things that are not status, such as
the rating stars and the overlay on screenshots?]

## 3. Typography

The default sans font of Tailwind; `font-mono` for code, keys and versions.

| Role | Size |
| ---- | ---- |
| Hero title (start page) | `text-4xl`, `md:text-6xl` |
| Page title, documentation and marketplace | `text-4xl`, may start at `text-3xl` on small screens |
| Page title, dashboard and tools | `text-3xl` |
| Section title | `text-xl` to `text-2xl` |
| Body, hints | default, `text-sm` |

Titles are `font-bold`, sub-headings `font-semibold`.

## 4. Components

**Shared components live in**: `app/components/ui`; icons come from
`lucide-vue-next`.

| Component | Use it for | Variants | States and behaviour | Path |
| --------- | ---------- | -------- | -------------------- | ---- |
| Button | every action | `default` (main), `secondary` (second), `outline`, `ghost` (minor), `destructive`, `link` | focus ring, disabled; while running it is disabled and shows a spinner | `app/components/ui/button` |
| Badge | short state or tag | `default`, `secondary`, `destructive`, `outline` | | `app/components/ui/badge` |
| Card | a grouped block of content | | | `app/components/ui/card` |
| Input, Textarea, Select, Label | form fields | | every field has a Label | `app/components/ui/{input,textarea,select,label}` |
| AlertDialog | confirming a destructive action | | see section 6 | `app/components/ui/alert-dialog` |
| Dialog | a task in an overlay, such as creating something | | | `app/components/ui/dialog` |
| DropdownMenu, Popover, Command | menus and pickers | | | `app/components/ui/{dropdown-menu,popover,command}` |
| Tabs, Separator, Progress | switching views, dividing, progress | | | `app/components/ui/{tabs,separator,progress}` |
| Toast (`vue-sonner`) | success and failure of an action | | not set up yet: add it to `app/components/ui` before the first use | |
| DocsSection, DocsStep, DocsCodeBlock, DocsAlert, DocsFeatureGrid, DocsFlowDiagram | documentation pages | | | `app/components/docs` |

Actions use Button and fields use the form components, not raw elements.
[OPEN: which raw elements are allowed inside domain components (copy button,
star rating, file drop zone, diagram tabs, documentation sidebars)?]

[OPEN: a link that looks like a button: `<Button as-child>` around the link?
Most places wrap a Button in a link today.]

[OPEN: tables are written as raw `<table>` in every page. Add a shared Table?]

**A missing building block is added to the shared components and to this table
first, then used.** It is not built locally in a page.

## 5. Layouts

| Layout | Use it for | Regions | Path |
| ------ | ---------- | ------- | ---- |
| `default` | all other pages | sticky header, content, footer | `app/layouts/default.vue` |
| `docs` | documentation | header, navigation sidebar, content, table of contents | `app/layouts/docs.vue` |
| `auth` | sign-in, registration, password | logo header, centred card | `app/layouts/auth.vue` |

Pages in `default` wrap their content in `container mx-auto px-4`; forms and
reading text are narrowed with a `max-w-*` step inside it. Breakpoints are
Tailwind's: the header navigation appears at `md`, the documentation sidebar at
`lg`.

A page uses one of these layouts and defines no outer structure of its own.

## 6. Interaction and feedback

- **Success**: a toast. The sign-in, registration and password flows keep their
  full success view. No status lines inside components.
- **Error of an action**: a toast; the user retries with the same control. An
  error is never only logged to the console.
- **Wrong input**: at the field, in `destructive`, with the submit button
  disabled while the form cannot be sent. Native `required` and `type` checks
  are used.
- **Failed loading**: shown in the page where the content would be.
- **Loading**: a spinner (`Loader2`) for pages and cards, and inside the button
  of a running action. A skeleton only where the shape of the content is known
  and a jump would disturb.
- **Empty**: a muted icon and a text, with an action where one helps.
- **Destructive action**: always confirmed with AlertDialog. Typing the name is
  required only when much is lost for good, such as a whole extension. The
  browser's `confirm()` is not used.
- **Keyboard and focus**: the focus ring of the shared components; an icon-only
  button has a label for screen readers.

## 7. Do and don't

- Do: use tokens, so that light and dark both work.
- Don't: build a second version of a shared component in a page.

[OPEN: must every visible text come from `i18n/locales`? Some pages hold
English text in the template.]

## 8. Exceptions

| Place | What it may do differently | Why |
| ----- | -------------------------- | --- |
| `app/pages/auth` | full success view instead of a toast | the success ends the flow |

## 9. Checks

None yet. The rule that most needs one: no palette classes for status colours.
