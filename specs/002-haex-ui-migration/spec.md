# Feature Specification: Move to the shared haex UI layer

**Feature Branch**: `feat/haex-ui`

**Created**: 2026-12-24

**Status**: Draft

**Input**: User description: "Use haex-ui (`@haex-space/ui`, from the haextension repository) as the UI library. Take the calm haex look; keep the bold look on the start page only."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The site looks like the rest of haex (Priority: P1)

A visitor who knows haex-vault or an extension recognises the same buttons, fields, cards and colours on haex.space, in light and dark mode, while everything they could do before still works.

**Why this priority**: It is the point of the change; everything else builds on it.

**Independent Test**: Walk through every page in both modes and on a narrow and a wide window.

**Acceptance Scenarios**:

1. **Given** any page, **When** it is opened, **Then** its controls, surfaces and colours are those of the shared layer.
2. **Given** any flow that works today (sign-in, registration, password reset, publishing and editing an extension, API keys, reviews, downloads), **When** it is carried out, **Then** it still works.
3. **Given** a narrow window, **When** a page is used, **Then** nothing is cut off and controls are large enough for a finger.

---

### User Story 2 - A welcoming start page (Priority: P2)

A first-time visitor sees a start page that stays bold and colourful.

**Why this priority**: The start page is promotional; the calm look applies everywhere else.

**Independent Test**: Compare the start page before and after.

**Acceptance Scenarios**:

1. **Given** the start page, **When** it is opened, **Then** it uses the brand colours as decoration, as it does today.
2. **Given** any other page, **When** it is opened, **Then** colour only marks actions, selection, focus and status.

---

### User Story 3 - Feedback is possible (Priority: P3)

A developer can report success or failure with a message that appears on any page.

**Why this priority**: The layer provides it; pages are moved to it later.

**Independent Test**: Trigger a success and an error message from each layout.

**Acceptance Scenarios**:

1. **Given** any page, **When** an action reports success or failure, **Then** a message appears, follows the colour mode and survives a change of page.

### Edge Cases

- Code examples, the documentation diagrams and the text editor keep readable colours in both modes.
- Pictures of diagrams generated from the theme colours are still correct.
- Something the layer does not offer is added to the layer first, not rebuilt here.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Every button, field, card, badge, dialog, menu, tab and message MUST come from the shared layer; the local copies MUST be removed where the layer has the component.
- **FR-002**: Colours, spacing and radius MUST come from the shared layer; the site declares none of its own.
- **FR-003**: Neutral surfaces MUST NOT use the brand colour roles.
- **FR-004**: The start page is the one declared exception that may use brand colours as decoration.
- **FR-005**: All existing flows, translations and both colour modes MUST keep working.
- **FR-006**: Screen-reader labels and built-in texts of shared components MUST follow the page language.
- **FR-007**: `DESIGN.md` MUST declare that it extends the layer's design document and hold only what haex.space adds or does differently.
- **FR-008**: The layer's design check MUST run for this site and report no finding other than declared exceptions.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: No local copy of a component remains that the layer offers.
- **SC-002**: The design check reports zero findings, or every exception has a reason.
- **SC-003**: All existing tests, the type check and the production build pass.
- **SC-004**: Every page renders in both modes at phone and desktop width without overlap or cut-off content.

## Assumptions

- The published release of the layer is used.
- Moving inline messages to toasts, unifying delete confirmations and replacing status palette colours stay separate changes, except where the design check requires the colour change.
- No change to the layer itself is planned; if one turns out to be necessary, it is raised first.
