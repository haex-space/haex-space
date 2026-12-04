# Research: Step-by-step connection diagrams on the sync page

Decisions for [plan.md](plan.md). External sources are pinned as repository, full commit SHA and path, as the
constitution requires:

- `haex-space/haex-vault` at `a2776fd2f14aa98ae8c98e502eb99dfef81a7d6d` ("haex-vault main").
- `haex-space/haex-vault` at `dfe1b967c69b5437480ca337242d9157b3f2c075`, branch `docs/105-relay-list-resilience`
  (PR 1213, not merged yet): only the measurements under `specs/105-relay-list-resilience/evidence/relay-dial/`.
- iroh 1.3.0, the crate documentation (`src/lib.rs`, sections "Connection Establishment", "Relay Servers",
  "Connections and Streams").

## R1 One render function for the page and the pictures

**Decision**: `app/lib/diagrams/render.ts` returns the scene as an SVG string from the data, the texts and a colour
set. The page injects it with `v-html` (the server renders it too); the picture command writes the same string with
baked colours, a numbered state and the step list below.

**Rationale**: FR-012 forbids a second copy of the diagram, and FR-014 needs files that equal what the page draws. A
string renderer runs in Node (the picture command, the tests) and in the browser alike, and server rendering gives
the no-JavaScript view (FR-018) for free. All text is escaped; texts come from our own translation files.

**Alternatives**: a Vue template for the page plus a string renderer for the files (two implementations that drift);
rendering the Vue component to a string for the files (it uses Nuxt composables that Node cannot resolve); Vue Flow
or React Flow (a new dependency far above the 30 KB budget); canvas (no text alternative, no server rendering).

## R2 Layout by hand-set positions

**Decision**: every part carries its position in the data; connections are drawn from the sides of two parts with a
fixed vertical offset ("lane") so lines that leave one side do not overlap. No layout engine.

**Evidence**: the agreed prototype first used elkjs. For four parts it produced a 1400 by 260 band, the relays in
separate columns and a direct line off the centre; edge labels widened the columns. With constraints it improved but
stayed wide. Hand-set positions gave a compact 950 by 280 picture with the direct path through the middle.

**Ceiling**: beyond about eight parts, or when someone adds diagrams often, hand-set positions stop being cheap.
elkjs does not depend on a framework and can then compute the positions at build time without changing the data
shape.

## R3 Animation with what the site already ships

**Decision**: a pure function `frameAt(flow, elapsedMs)` in `player.ts` returns the active step, the segment the
marker is on and its progress. The component drives it with `useRafFn`, pauses it with `useIntersectionObserver` when
the section is out of view and starts paused when `usePreferredReducedMotion()` says `reduce` (all from
`@vueuse/core`). The marker position comes from `getPointAtLength` on the connection's own path element.

**Rationale**: stepping, pausing and jumping to a step need a clock the code controls, and the clock logic must be
testable without a browser (`tests/diagram-player.test.ts`). The first prototype's loop failed on a negative segment
index because a click set the start time after the frame time; the pure function clamps elapsed time to zero and is
tested for it.

**Alternatives**: SVG `animateMotion` (cannot pause at a step or jump); CSS `offset-path` (needs the same path
strings and gives no frame function to test).

## R4 Text lives in the translation files, keyed by step

**Decision**: texts sit under `docs.sync.sections.discovery.connect` in `i18n/locales/{en,de}/docs/architecture/sync.json`:
part titles and subtitles, connection labels, flow names, and one text per distinct step. A step has an id; flows
list step ids, so "announce" and "hear" are one text used by three flows. Keys: [contracts/i18n-keys.md](contracts/i18n-keys.md).

**Rationale**: FR-007 and the site's existing pattern (keyed objects such as `linking.steps.step1`). Shared steps
share one wording in both languages. The picture command reads only the English file with `node:fs`, because Node
cannot import the Nuxt i18n setup.

**Alternatives**: arrays with `tm()`/`rt()` (positional, breaks when a step moves); texts inside the data file
(breaks FR-007).

## R5 Colours come from the site's tokens

**Decision**: on the page the SVG uses `var(--primary)`, `var(--card)`, `var(--border)`, `var(--muted-foreground)`,
`var(--foreground)`, `var(--background)` and `var(--destructive)`, so it follows the theme with no JavaScript. The
picture command reads the same variables from `app/assets/css/tailwind.css` (`:root` and `.dark` blocks), converts
oklch to hex in `palette.ts` and bakes them.

**Gotchas**: `--border` in the dark block is `oklch(1 0 0 / 10%)` (with alpha): the converter composites it over
`--background`. The failure marker uses `--destructive` plus a cross symbol, so colour is never the only signal
(FR-006). Contrast (FR-008) is tested with the WCAG ratio on the token pairs actually used for text: foreground on
card and muted-foreground on card, in both blocks. A badge is a card-coloured pill with a primary outline and a
foreground number, because the site's own `--primary-foreground` on `--primary` is 2.56 to 1 in the light theme (the
dark theme has 9.06 to 1), below the 4.5 that text needs. Label text is muted-foreground for the same reason: `--primary`
on `--card` is 2.56 to 1 in the light theme. Dimmed parts belong to no active step and are a state, not content; the step
list carries the same information at full contrast.

**Alternatives**: hard-coded hex (a second palette); `prefers-color-scheme` inside the SVG (the site uses a class,
`colorMode.classSuffix` is empty, so the media query would disagree with the site toggle).

## R6 Validation and the build

**Decision**: `model.ts` validates the data (FR-013): unknown part or connection ids, a step naming a missing
connection, a flow naming a missing step, a duplicate id. `tests/diagram-i18n.test.ts` checks that every key of
[contracts/i18n-keys.md](contracts/i18n-keys.md) exists, is a non-empty string and is different from the key itself in
both locales. `scripts/diagrams.ts check` runs both and the stale-picture comparison; `package.json` runs it before
`nuxt build` (`"build": "node scripts/diagrams.ts check && nuxt build"`), because pnpm does not run `pre` scripts by
default. CI runs `pnpm test`, which includes the same checks, so a pull request fails before a build is needed.

## R7 Still pictures: where and how they are checked

**Decision**: six files `public/diagrams/flow-<flow>-<theme>.svg`, committed, written by `pnpm diagrams:export`.
`tests/diagram-pictures.test.ts` renders them in memory and compares byte for byte with the committed files, naming
the stale ones (FR-014, SC-004). Details: [contracts/export-cli.md](contracts/export-cli.md).

**Rationale**: the haex-vault README needs files, not a build step. Being under `public/`, they are also served by the
site at `/diagrams/...` (the README can link them or copy them; that is the follow-up in haex-vault).

**Alternatives**: generate at build time only (nothing to link from a README); a separate CI step (the existing test
job already runs the test suite).

## R8 What each step claims, and where it comes from

The texts must describe what the product does today (FR-016). Each claim and its source:

| Claim in a step text | Source |
| --- | --- |
| A device announces its direct addresses and its iroh relay in a short-lived, encrypted message | haex-vault main: `src-tauri/src/sync/presence.rs`, `PresenceContent` (device key, endpoint, `iroh_relay`, `addrs`, `ts`), module comment on the mailbox key, event kind 21059 (ephemeral, never stored) |
| Only devices of the same vault can read it; it holds no vault data | same file: mailbox key derived from the vault's content key and the day; site text `docs.sync.sections.discovery.nostrSees` |
| The other device recognizes the sender from the device list | haex-vault main: `src-tauri/src/sync/presence_loop.rs`, handling of a presence meeting (`roster.effective_devices`, then `record_listed`) |
| It tries the direct addresses and the relay at once; a direct address that answers gives a direct connection | iroh 1.3.0 documentation, "Connection Establishment" ("possible to use both a `RelayUrl` and direct addresses at the same time"); measured: haex-vault PR 1213 evidence, case S11 (starts on the direct path) |
| With no direct address answering, it starts through the relay and moves to a direct path | iroh 1.3.0 documentation, same section; measured: evidence cases S1 and S2 (relay first, then `relay+ip`) |
| Relay only forwards encrypted traffic | iroh 1.3.0 documentation, "Relay Servers" |
| If no direct path opens, the connection stays on the relay | iroh 1.3.0 documentation, "Relay Servers" ("keep flowing over the relay server as a fallback") |
| Both prove they hold a key from the signed device list before any vault data flows | existing site text `docs.architecture.sections.security.transport`; haex-vault spec 024 FR-009 |

**Limits to state, not hide**: the "same network" flow rests on a loopback measurement and the iroh documentation;
real home networks and phones are unmeasured. The quickstart has one check on real devices (a phone and a desktop on
one network, then on different networks) before the texts are called final. The step text for the direct case says "A
direct address answers", which is what happens, not a promise about every network.

## R9 Where the diagram sits

**Decision**: inside the section "Finding Each Other" of `sync.vue`, right after its intro and before the Nostr and
iroh cards, as `<DocsFlowDiagram diagram="connect" />` (auto-imported from `components/docs/FlowDiagram.vue`, like
`DocsSection`). No new table-of-contents entry: it belongs to that section.

## R10 Docs sentences to correct (FR-016)

Four sentences present the iroh relay as used only when devices cannot connect directly, or say that a device "connects
directly": `discovery.intro`, `discovery.nostr.description`, `discovery.iroh.description` (sync page) and
`services.relays.description` (architecture overview), each in English and German. Proposed wording:
[contracts/i18n-keys.md](contracts/i18n-keys.md). The existing Mermaid diagram of the sync page is not touched.

## R11 Accessibility and no JavaScript

**Decision**: the scene is `role="img"` with an `aria-label` from the translation file; the steps are a real `<ol>` of
buttons, the active one `aria-current="step"`, with the full text; controls are buttons with visible focus; a polite
live region announces "Step 2 of 5". Tabs for the flows follow the tab pattern (`role="tablist"`, arrow keys). The
server renders the scene and the list in step 1 of the first flow; the controls render only on the client
(`ClientOnly`), so with JavaScript off the visitor sees the picture and the full list (FR-018). The scene sits in a
box with `overflow-x: auto` and a minimum width, so a 360 px screen scrolls the box, not the page (FR-011).

## R12 Measuring the budget, and what could go wrong

- **Budget (SC-003)**: build, then compare the gzip size of the sync page's chunks before and after
  ([quickstart.md](quickstart.md)). The estimate is under 10 KB: no library is added.
- **`.ts` import extensions** in `app/lib/diagrams/*` are needed for Node and are accepted by Vite; whether
  `nuxt typecheck` accepts them in `app/` is checked first in implementation (the release-storage test already does
  it for `server/`). If not, the fallback is a small `scripts`-only import map, not a second renderer.
- **Token parsing** reads `tailwind.css` with a narrow pattern for `--name: oklch(...)`. A test fails when a needed
  token is missing or in another format, so a CSS change cannot silently change the pictures.
- **Texts and haex-vault spec 105**: if that spec ships (a second route through the relay list, a grace period), the
  diagram and the sentences are updated in a later change; this plan shows none of it.
