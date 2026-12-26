# Quickstart: verifying the connection diagrams

How to prove each success criterion once the feature is built. Run everything from the worktree root. The project's
Node and pnpm come from the Nix development shell (`nix develop --command <command>`); CI uses Node 22 and pnpm
10.28.2.

## 1. Automatic checks (SC-004)

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm diagrams:check
```

Expected: all pass. `pnpm test` covers the data rules, the translation completeness of both locales, the contrast of
the token pairs, the player's clock logic and the stale-picture comparison.

Break something on purpose and see it fail, then undo it:

- rename a connection id in a step: `pnpm diagrams:check` prints `step "…" names unknown connection "…"`;
- delete one German step text: the check prints `i18n de: missing …steps.<id>`;
- change a colour token in `node_modules/@haex-space/ui/assets/css/theme.css`: the check prints `stale: public/diagrams/…`; fix with
  `pnpm diagrams:export` and review the picture diff.

## 2. Look at the page

```sh
pnpm dev
```

Open `/docs/architecture/sync#discovery` and `/de/docs/architecture/sync#discovery`.

| Check | How | Criterion |
| --- | --- | --- |
| Three flows, steps match the highlighted parts | play each flow to the end, then step by hand | US1, FR-002 to FR-005 |
| Failure marker | flow "Direct path blocked", step 4: a cross on the direct line, text says no direct path | FR-006 |
| Keyboard only | Tab to the tabs, arrows between flows, Tab to the controls, Enter on each, Tab into the step list | SC-002, FR-009 |
| Screen reader | the section reads as heading, tabs, ordered steps with full text, the diagram's text alternative | FR-009 |
| Reduced motion | browser dev tools: emulate `prefers-reduced-motion: reduce`, reload: paused on step 1, nothing moves for 30 s | SC-005, FR-010 |
| 360 px | dev tools device width 360: no sideways scrollbar on the page, the diagram scrolls inside its box | SC-006, FR-011 |
| Dark theme and German | toggle the site theme and language while a flow plays: the active step stays | FR-007, FR-008 |
| No JavaScript | dev tools: disable JavaScript, reload: the first flow's picture and the full step list show | FR-018 |

## 3. Pictures (US3)

```sh
pnpm diagrams:export
git status public/diagrams
```

Expected: six files, `flow-<same|networks|blocked>-<light|dark>.svg`. Open one on its own: the diagram with numbered
connections and the English step list below. Running the command twice changes nothing.

## 4. Size (SC-003)

Build before and after the change on the same machine and compare the compressed size of the sync page's script:

```sh
pnpm build
find .output/public/_nuxt -name '*.js' -newer package.json -exec sh -c 'printf "%s %s\n" "$(gzip -c "$1" | wc -c)" "$1"' _ {} \; | sort -n | tail
```

Expected: the sync page's chunk grows by less than 30 KB compressed. The page still loads Mermaid for its other
diagram; the new component does not import it.

## 5. Real devices, before the texts are final (research R8)

The "same network" flow rests on a loopback measurement and the iroh documentation. Put a phone and a desktop with one
vault on one Wi-Fi: the connection shown in the devices list should be direct. Move the phone to mobile data: it
should connect through the relay and, after a short time, report a direct path or stay on the relay. If what you see
differs from a step text, change the text, not the check.

## 6. Readers (SC-001)

Show the sync section to five people who do not know the product, one pass through "Different networks". At least
four should be able to say in which order the devices exchange messages and in which step a relay is involved.
