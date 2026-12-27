# Contract: the picture command and the check

> Since spec 004 the pictures, the data and the texts belong to a documentation version: `public/diagrams/<version>/`,
> `app/docs/<version>/diagrams.ts` and `app/docs/<version>/texts/`. Both commands run over every version.

Both are one script, `scripts/diagrams.ts`, run by Node 22 without a build step. It reads files, calls the same
`render.ts` the page uses, and writes or compares files; it holds no drawing logic of its own.

## Commands

| Command | Script entry | Effect |
| --- | --- | --- |
| `pnpm diagrams:export` | `node scripts/diagrams.ts export` | writes the six pictures to `public/diagrams/` |
| `pnpm diagrams:check` | `node scripts/diagrams.ts check` | validates the data, checks the translations and compares the pictures; writes nothing |

`pnpm build` runs `check` first. `pnpm test` runs the same checks as tests, so CI fails on a stale picture without a
separate job.

## Output

`public/diagrams/flow-<flow>-<theme>.svg` for `<flow>` in `same`, `networks`, `blocked` and `<theme>` in `light`,
`dark`. Each file is one SVG: the scene in the final state of that flow (every used connection lit and numbered, a
failure marker where the flow has one), a divider and the numbered English step list below. Colours are baked hex
values from the site's tokens (research R5). The files are deterministic: no timestamps, no random ids, stable order.

## `check` result

Exit code 0 when nothing is wrong. Otherwise exit code 1 and one line per problem on standard error:

| Problem | Line |
| --- | --- |
| data rule broken | the line from [diagram-data.md](diagram-data.md) |
| translation missing or empty, per locale | `i18n <locale>: missing <key>` |
| picture differs | `stale: public/diagrams/<file>` |
| picture missing | `missing: public/diagrams/<file>` |
| picture without a flow | `unexpected: public/diagrams/<file>` |

The fix for `stale`, `missing` and `unexpected` is `pnpm diagrams:export`.

## Inputs it reads

- `app/lib/diagrams/connect-flow.ts` (data)
- `i18n/locales/en/docs/architecture/sync.json` and the German file (texts)
- `node_modules/@haex-space/ui/assets/css/theme.css` (the `:root` and `.dark` token blocks)
