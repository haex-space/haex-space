# Feature Specification: Versioned documentation

**Feature Branch**: `feat/versioned-docs`

**Created**: 2026-12-27

**Status**: Draft

**Input**: User description: "Every haex-vault version line has its own documentation that later changes never overwrite. Visitors see the docs of the current release by default, can switch to older versions and to the upcoming version, which is published before its release and marked as a preview."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Readers see the documentation of the version they use (Priority: P1)

A reader opens the documentation and gets the one of the current haex-vault
release. A reader with another version picks it in a version switcher and stays
in that version while reading on.

**Why this priority**: The documentation is wrong for a reader as soon as it describes another version than theirs.

**Independent Test**: Open the documentation, switch to another version, follow links and the sidebar, and check that every page belongs to the chosen version.

**Acceptance Scenarios**:

1. **Given** a documentation address without a version, **When** a reader opens it, **Then** the page of the current release appears.
2. **Given** a page that exists in another version, **When** the reader switches to that version, **Then** the same page of that version opens.
3. **Given** a page that does not exist in the chosen version, **When** the reader switches, **Then** the start page of that version opens.
4. **Given** a reader in an older version, **When** they follow a link, the sidebar or change the language, **Then** they stay in that version.
5. **Given** any documentation page, **When** a reader looks at it, **Then** the version it describes is visible.

### User Story 2 - The next version is documented before its release (Priority: P1)

The maintainer publishes the documentation of the upcoming version while the
current one stays as it is. When the version is released, it becomes the
current one, and the previous one stays available.

**Why this priority**: Today a change for the next version overwrites what users of the released version read.

**Independent Test**: Change a page of the upcoming version and check that the current version is unchanged; then make the upcoming version the current one.

**Acceptance Scenarios**:

1. **Given** a published upcoming version, **When** a reader opens one of its pages, **Then** a notice says that it describes an unreleased version and links to the current one.
2. **Given** a change to the upcoming version, **When** it is published, **Then** no page of another version changes.
3. **Given** a release, **When** the maintainer makes its version the current one, **Then** addresses without a version show it, and the previous version stays reachable under its own address.
4. **Given** a version whose release failed, **When** nothing is changed, **Then** it stays marked as unreleased.

### User Story 3 - The documentation of the previous app generation is back (Priority: P2)

Users and extension authors who still have haex-vault 2 can read its
documentation as it was before it was replaced.

**Why this priority**: The text exists only in the project history; fewer readers need it.

**Independent Test**: Choose version 2 and open every page in both languages.

**Acceptance Scenarios**:

1. **Given** the version switcher, **When** a reader chooses version 2, **Then** its pages appear with the content they last had for that version.
2. **Given** a page of an older version, **When** a reader opens it, **Then** a notice says that it is outdated and links to the current version.

### Edge Cases

- An address with an unknown version shows the normal "not found" page.
- A page that only an older version has is not offered in the navigation of the others.
- An existing link into the documentation, including one to a section, keeps working and leads to the current release.
- A search engine should lead to the current release, not to an older or unreleased version of the same page.
- An error in an older version can still be corrected without touching the others.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Each documented version MUST have its own pages, texts in English and German, code examples and navigation.
- **FR-002**: A change to one version MUST NOT change what another version shows.
- **FR-003**: Exactly one version MUST be the current one, and addresses without a version MUST show it.
- **FR-004**: Every version, the current one included, MUST have an address that keeps showing that version after later releases.
- **FR-005**: Every documentation page MUST show its version and offer a switcher with all versions, marked as current, unreleased or outdated.
- **FR-006**: Switching MUST open the same page in the chosen version, or that version's start page when the page does not exist there.
- **FR-007**: Links, navigation and the language choice MUST keep the reader in the chosen version.
- **FR-008**: Pages of an unreleased and of an outdated version MUST carry a notice with a link to the current version.
- **FR-009**: Making a version the current one MUST be a single deliberate change by the maintainer; it MUST NOT follow from a tag or a failed release.
- **FR-010**: Starting a new version MUST begin from a copy of an existing one, and the steps MUST be documented for maintainers.
- **FR-011**: The first published set MUST contain haex-vault 2 (outdated), 3.2 (current) and 3.3 (unreleased).
- **FR-012**: Version 3.2 MUST contain the corrections already made for 3.3 wherever they also hold for 3.2.
- **FR-013**: Search engines MUST be told to prefer the current version of a page.
- **FR-014**: An automatic check MUST fail when a version lacks a text in one language, or when a link inside a version leads to a page that version does not have.

### Key Entities

- **Documentation version**: a name such as 3.2, a state (current, unreleased, outdated) and its own set of pages. It covers a minor release line; patch releases share it.
- **Page**: belongs to exactly one version and may have a counterpart in others.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From any documentation page, a reader reaches the same page of another version with two actions at most.
- **SC-002**: All documentation addresses that work today still work and show the current release.
- **SC-003**: Publishing changes to the unreleased version changes 0 pages of the other versions.
- **SC-004**: All pages of all versions open in both languages without missing texts and without broken links inside the documentation.
- **SC-005**: Loading a documentation page does not transfer the texts of versions the reader has not opened.

## Assumptions

- A version is a minor release line, because behaviour changes between minor releases (3.3 has other database rules than 3.2). A new version is only created when the documentation differs.
- Version 3.2 also stands for 3.0 and 3.1; their documentation is not reconstructed separately.
- The documentation of haex-vault 2 is taken from the last state before it was rewritten for haex-vault 3. It is not checked against the old app again.
- Outdated versions stay online without an end date. They get corrections only when someone asks.
- The SDK has its own version numbers. Each documentation version names the SDK version it describes; there is no separate switcher for it.
- The legal texts, the marketplace and the download pages are not versioned.
- Pull request 85, which describes 3.3, is not merged before this feature: it would overwrite the text for 3.2. Its content becomes the version 3.3.
