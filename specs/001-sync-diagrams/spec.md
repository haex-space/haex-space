# Feature Specification: Step-by-step connection diagrams on the sync page

**Feature Branch**: `feat/sync-diagrams`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description (operator, 2026-12-01), translated: use the idea of the system-design-explainer project to
make better diagrams and visualizations of how haex-vault works, with ordered steps so a reader sees what happens in
which order, for the haex.space docs and for the haex-vault README. The operator reviewed a prototype on 2026-12-01
and approved its direction; its four pictures are kept in [`reference/`](reference/) as the visual reference.

## Background

The documentation pages under `docs/architecture` draw their diagrams with Mermaid. The sync page shows one flowchart
(a change travelling from device A to device B). Nothing on the site explains how two devices **find and connect** to
each other, which is the part readers ask about most: which messages go through which server, and when. Mermaid
cannot show a message moving along a connection, highlight the part of a diagram a step is about, or follow the
colors of the site, and its output looks like every other Mermaid diagram.

What happens when two devices of one vault connect, as far as the product and the iroh documentation say:

1. A device announces where it can be reached, in a short-lived, encrypted message on Nostr relays. The message holds
   no vault data and only devices of the same vault can read it.
2. The other device hears it and recognizes the sender from the vault's device list.
3. The message names the iroh relay and the direct addresses of the sender, and the other device tries both at the
   same time. If a direct address answers (for example on the same network), the connection is direct from the start.
   If none does yet, it starts through the relay and moves onto a direct path as soon as one can be opened, and then
   the relay is no longer involved.
4. Both devices prove they hold a key from the signed device list. Only then does vault data flow.
5. If no direct path can be opened, the connection stays on the relay, still encrypted.

The site's current wording ("when two devices cannot reach each other directly, an iroh relay forwards the
connection") covers only step 5, and so understates the relay's part.

## Clarifications

### Session 2026-12-01 (operator)

- Q: Is the iroh relay only a fallback? → A: No. Devices try the direct addresses and the relay at once. On the same
  network the connection is direct from the start (measured, see [research.md](research.md) R8); across networks it
  starts through the relay and moves to a direct path; the relay stays only when no direct path opens. The three
  cases are three named flows: "Same network", "Different networks" and "Direct path blocked".
- Q: Does Nostr carry connection data for own devices? → A: Yes, the announcement of where a device can be reached
  (not vault data, not chat). The diagram must say so plainly, because readers expect Nostr to be for chat only.
- Q: Which other diagrams does this change? → A: None. The existing Mermaid diagrams stay; this spec adds one new
  diagram to the sync page.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - A visitor sees how two devices connect, step by step (Priority: P1)

On the sync page, a visitor finds a diagram of two devices, a Nostr relay and an iroh relay, with three named flows:
"Same network", "Different networks" and "Direct path blocked". Each flow is a numbered list of steps. The diagram lights up the
parts the current step uses and shows a marker moving along the connection, and the visitor can play, pause, go to
the previous or next step, or choose a step.

**Why this priority**: it is the whole point of the feature; without it the sync page still cannot answer how
devices find each other.

**Independent Test**: open the sync page, play all three flows to the end, and step through them by hand. Each step's
text matches what the diagram highlights.

**Acceptance Scenarios**:

1. **Given** the sync page is open, **When** the diagram section comes into view, **Then** the flow "Same network"
   is shown with step 1 active and the marker moving.
2. **Given** a flow is playing, **When** the last step has been shown, **Then** it starts again from step 1.
3. **Given** a step is active, **When** the visitor presses "Next", **Then** the next step becomes active, the
   marker moves along that step's connection and parts of earlier steps stay marked.
4. **Given** the flow "Direct path blocked", **When** its fourth step is active, **Then** the direct connection shows
   a failure marker (a cross, not color alone) and the step text says that no direct path can be opened.
5. **Given** a step in which data goes both ways, **When** it is active, **Then** the marker travels there and back.
6. **Given** the visitor chooses a step in the list, **When** they select it, **Then** that step becomes active at
   once.

---

### User Story 2 - Everyone can use it (Priority: P2)

The diagram works for visitors who use the keyboard, a screen reader, a phone, the dark theme, reduced motion or the
German site.

**Why this priority**: documentation that only some visitors can read does not do its job.

**Independent Test**: use the diagram with the keyboard only; with a screen reader; at a width of 360 pixels; in
both themes and both languages; with reduced motion switched on.

**Acceptance Scenarios**:

1. **Given** reduced motion is on, **When** the page loads, **Then** nothing moves on its own: the flow is paused on
   step 1 and moves only when the visitor presses a control.
2. **Given** a screen reader, **When** it reads the section, **Then** it finds the flow name, the ordered steps with
   their full text and the controls; the diagram carries a text alternative and nothing is only in the picture.
3. **Given** the German site, **When** the section is shown, **Then** all names, labels and step texts are German.
4. **Given** a width of 360 pixels, **When** the section is shown, **Then** the diagram stays legible inside its own
   box and the page itself does not scroll sideways.
5. **Given** the site theme changes, **When** the section is shown, **Then** the diagram follows it with readable
   contrast.

---

### User Story 3 - The same diagrams exist as pictures (Priority: P3)

For places that cannot run script, such as the haex-vault README, each flow exists as a still picture in a light and
a dark version: the used connections are numbered and the step list is part of the picture.

**Why this priority**: the README is read more often than the docs, but needs only the still version; the page comes
first.

**Independent Test**: run the repository's picture command and compare the files with the page: the numbers and texts
agree.

**Acceptance Scenarios**:

1. **Given** the diagram data, **When** the picture command runs, **Then** it writes six files: three flows, each in
   light and dark.
2. **Given** a picture, **When** it is opened on its own, **Then** it shows the diagram with numbered connections and
   below it the numbered steps in English.
3. **Given** the data changed and the pictures were not regenerated, **When** the checks run, **Then** they fail and
   name the stale files.

### Edge Cases

- JavaScript is switched off: the section shows the flow's step list and a still picture of the first flow.
- The visitor switches language or theme while a flow plays: the active step stays.
- A German step text is longer than the English one: it wraps and neither the text nor the diagram is cut off.
- A step names no connection (the failed direct path): it shows the failure marker and no moving marker.
- Two steps use the same connection (connecting, then exchanging data): its badge shows both numbers.
- The visitor leaves the section while it plays: it keeps running only while visible.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The sync page MUST show a diagram of how two devices of one vault find and connect to each other, made
  of two devices, a Nostr relay, an iroh relay and the direct path between the devices.
- **FR-002**: The diagram MUST offer three named flows. "Same network" (four steps): announce, hear, connect
  directly to an announced address, prove keys and exchange data. "Different networks" (five steps): announce, hear,
  connect through the relay, move to the direct path, prove keys and exchange data. "Direct path blocked" (five
  steps): announce, hear, connect through the relay, the direct path cannot be opened, stay on the relay and prove
  keys and exchange data there.
- **FR-003**: Each flow MUST be an ordered, numbered list of steps. The diagram MUST mark the parts the active step
  uses, dim the parts the flow does not use and keep the parts of earlier steps marked.
- **FR-004**: A moving marker MUST show the direction of the active step along its connection, and both ways for a
  step in which data goes both ways.
- **FR-005**: The visitor MUST be able to play and pause, go to the previous and next step and select a step from
  the list. A playing flow MUST start again after its last step and MUST run only while the section is visible.
- **FR-006**: A step in which a connection fails MUST show a failure marker that does not rely on color alone.
- **FR-007**: All names, labels, step texts and the text alternative MUST come from the site's German and English
  translation files; no text is fixed in the diagram.
- **FR-008**: The diagram MUST follow the site's light and dark theme, with text contrast that meets WCAG 2.1 AA.
- **FR-009**: Every control MUST work with the keyboard and show a visible focus. The steps MUST be readable by a
  screen reader as an ordered list with their full text, and the diagram MUST have a text alternative.
- **FR-010**: With reduced motion on, the section MUST NOT move on its own; it MUST start paused on step 1.
- **FR-011**: At a width of 360 pixels the section MUST stay legible without making the page scroll sideways.
- **FR-012**: One data description of the diagram (parts, connections, flows and their steps) MUST drive both the page
  and the still pictures; it MUST NOT be copied.
- **FR-013**: The build MUST fail when the data description names a connection that does not exist, or when a step
  has no text in German or English.
- **FR-014**: A repository command MUST write the still pictures (three flows, light and dark, numbered connections and
  the English step list inside the picture), and a check MUST fail when the committed pictures differ from what the
  data would produce.
- **FR-015**: The diagram MUST state that the Nostr relay carries only the announcement of where a device can be
  reached, no vault data and no chat, and that the iroh relay carries only encrypted traffic.
- **FR-016**: The texts MUST describe what the product does today. The docs sentences that present the iroh relay as
  used only when devices cannot reach each other directly (on the sync page and in the architecture overview) MUST
  be corrected to match the diagram. Behavior planned in haex-vault specs but not shipped MUST NOT appear.
- **FR-017**: The new diagram MUST NOT load the Mermaid library and MUST keep the page light (SC-003).
- **FR-018**: With JavaScript off, the section MUST still show the step list and a still picture of the first flow.

### Key Entities

- **Diagram**: the parts (devices and relays), the connections between them and the flows. One per topic; this
  feature has one.
- **Flow**: a named, ordered list of steps (for example "Direct path blocked").
- **Step**: a short text in each language, the connections it uses, whether data goes both ways, and the connection
  that fails in it, if any.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: In a check with five people who do not know the product, at least four can say, after one pass through
  the flow, in which order the devices exchange messages and in which step a relay is involved.
- **SC-002**: Every step of all three flows can be reached, played and read with the keyboard alone, in both languages and
  both themes.
- **SC-003**: The new diagram adds less than 30 KB of script (compressed) to the sync page.
- **SC-004**: A build with a missing German or English step text, or a step naming a missing connection, fails; a
  stale still picture fails the checks.
- **SC-005**: With reduced motion on, nothing in the section moves for 30 seconds after load without a visitor action.
- **SC-006**: At a width of 360 pixels the page has no sideways scrollbar and all text of the section is readable.

## Assumptions

- Scope is the sync page of the docs. The other Mermaid diagrams (architecture overview, extensions) stay; moving
  them is a separate change.
- The still pictures are produced here and committed to this repository. Putting them into the haex-vault README is a
  follow-up change in that repository; this spec only delivers the files.
- The reference pictures in [`reference/`](reference/) show the agreed look and the content of the three flows. They are
  a reference, not the deliverable: the shipped diagram takes its texts from the translation files and its colors
  from the site's tokens.
- The step texts follow the product behavior and the iroh documentation as of 2026-12-01. If haex-vault spec 105 (a
  second route through the relay list, a grace period for removed relays) ships, the diagram is updated in a later
  change.
- No new third-party runtime dependency is needed for the diagram; the plan decides how it is drawn and laid out.
- The flow "Same network" still shows the announcement over Nostr relays. Whether devices on one network can find
  each other without internet access is not claimed by the diagram; haex-vault has not settled that question.
- Diagram text uses the product's own terms: "Nostr relay", "iroh relay", "device list", "direct path".
