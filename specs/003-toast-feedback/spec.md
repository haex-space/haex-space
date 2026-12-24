# Feature Specification: Report action results as toasts

**Feature Branch**: `feat/toast-feedback`

**Created**: 2026-12-24

**Status**: Draft

**Input**: User description: "Move the messages shown inline on pages to toasts, as DESIGN.md section 6 requires."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Publishers see the result of what they did (Priority: P1)

A publisher saves their profile, saves or creates an extension, or creates and
deletes API keys and extensions. The result appears as a toast, visible wherever
they are on the page.

**Why this priority**: These are the actions where work is lost if a failure goes unnoticed.

**Independent Test**: Run each action once successfully and once with the service unreachable.

**Acceptance Scenarios**:

1. **Given** a filled profile form, **When** saving succeeds, **Then** a success toast appears and no inline success line.
2. **Given** unsaved extension changes, **When** saving fails, **Then** an error toast names the failure and the input stays.
3. **Given** the delete dialog of an API key or extension, **When** deletion fails, **Then** an error toast appears and the dialog stays open.
4. **Given** an extension was deleted, **When** the list opens, **Then** the success toast is still visible there.

### User Story 2 - No action fails silently (Priority: P1)

Uploading an icon or an editor image, downloading a version and signing out
currently fail without anything on screen. Each failure is now reported.

**Why this priority**: The user believes the action worked.

**Independent Test**: Make each of these actions fail and watch the page.

**Acceptance Scenarios**:

1. **Given** the icon upload fails while the extension is saved, **When** saving finishes, **Then** an error toast says the icon was not uploaded.
2. **Given** a version download fails, **When** the user clicks download, **Then** an error toast appears.

### User Story 3 - Reviewers and account holders get the same feedback (Priority: P2)

Submitting, updating and deleting a review, and failed sign-in, registration and
password requests, report through toasts.

**Why this priority**: Consistency; these failures are already visible today.

**Independent Test**: Submit a review; sign in with a wrong password.

**Acceptance Scenarios**:

1. **Given** a review, **When** it is submitted successfully, **Then** a success toast appears.
2. **Given** a wrong password, **When** signing in, **Then** an error toast appears and the form keeps the e-mail address.
3. **Given** two passwords that differ, **When** resetting, **Then** the message stays at the field and no toast appears.

### Edge Cases

- The same action fails twice in a row: the user sees it both times.
- An action and a follow-up step fail partly (saved, icon not uploaded): the user learns both facts.
- The user leaves the page while the action runs: the result is still reported.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: A successful save, create, update or delete MUST be reported by a success toast.
- **FR-002**: A failed action MUST be reported by an error toast; no failed action may be visible only in the console.
- **FR-003**: Messages about wrong input MUST stay at the field or file they concern (taken or invalid slug, password mismatch or too short, rejected or already existing bundle, missing rating).
- **FR-004**: A failed load MUST NOT become a toast.
- **FR-005**: The full success and failure views of e-mail confirmation and password flows MUST stay.
- **FR-006**: Inline messages replaced by a toast MUST be removed, not shown twice.
- **FR-007**: Every new text MUST exist in German and English.
- **FR-008**: Secrets and warnings that must remain readable (the new API key and its warning) MUST stay in place.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100 % of the user-triggered actions named above report success or failure on screen.
- **SC-002**: No action result is shown inline and as a toast at the same time.
- **SC-003**: A result is visible without scrolling, from any position on the page.

## Assumptions

- The toaster already mounted for the whole site is used unchanged.
- Out of scope: showing failed loads where the content would be (several pages only log them today), and replacing the browser's `confirm()` for deleting a review.
- Copying to the clipboard keeps its check mark.
- No toast for successful sign-in; the page change shows it.
