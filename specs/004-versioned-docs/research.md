# Research: Versioned documentation

Items 1 to 3 were tried in a throwaway prototype with two small versions, both languages, a
production build, server rendering and a run in Chromium. Not covered by it: links between
versions (item 4), switching versions in an open page, lazily loaded examples, and a proof
that the page becomes interactive in the browser. These are checked first in the implementation.

## 1. Where a version lives

**Decision**: one folder per version, `app/docs/<version>`, with everything that belongs to it.

**Rationale**: FR-002 and FR-010 follow from the structure. Copying a folder starts a version.

**Alternatives considered**: a git branch per version with separate builds (needs several
deployments and hosting changes; an old branch keeps old dependencies); a move to a content
module (rewrites all 51 pages, adds a dependency).

## 2. Routes

**Decision**: the `pages:extend` hook adds every page of a version under `/docs/<version>/…`,
and those of the current version also under `/docs/…`. Each route carries its version.

**Rationale**: the prototype served pages from outside `app/pages`, with layout, and the i18n
module added the German addresses by itself. An unknown version answered 404.

**Alternatives considered**: one catch-all page that picks a component (loses per-page
splitting and route names); a redirect from `/docs` to the version (changes every existing address).

## 3. Texts and examples

**Decision**: one module per version and language, loaded by a route middleware and merged
under a key of the version. `useDocs().t('docs.…')` adds that key, so the text keys in pages
and files stay as they are.

**Rationale**: in the build each version and language became its own file, and a page did not
contain the texts of the others. Because each version has its own key, two loaded versions
cannot mix.
Escaped `@` in the texts still worked.

**Alternatives considered**: all versions in the locale files of the site (about 110 KB per
version and language for every visitor, on every page).

## 4. Links

**Decision**: `DocsLink` writes `/docs/…` as before and adds the version when the page was
opened under a version address.

**Rationale**: pages can be copied to a new version without touching a link. A reader on
`/docs/…` stays there.

## 5. Which version is current

**Decision**: the registry is an ordered list, newest first, plus the current version.
Newer entries are unreleased, older ones outdated.

**Rationale**: one line decides (FR-009), and no version can have a contradictory state.

**Alternatives considered**: reading the latest GitHub release (FR-009 excludes it; the page
would change without a review).

## 6. Search engines

**Decision**: pages of unreleased and outdated versions carry `noindex`. The version address
of the current release names the address without a version as canonical.

**Rationale**: only one address per page is left for search results (FR-013). When a version
becomes current, both follow from the registry.

## 7. Diagrams

**Decision**: the data of the connection diagram and its pictures belong to the version; the
code that draws them is shared.

**Rationale**: data and texts describe how a version connects. A change for 3.3 would
otherwise redraw 3.2. Version 2 has Mermaid diagrams and needs none of this.

## 8. Version 2

**Decision**: pages, texts, examples and the screenshot come from the parent of commit
`7e38754`. Only component names, icons and colour names are adapted, as commit `3a71284` did
for the current pages. The wording stays.

**Rationale**: the site has moved to `@haex-space/ui` since then; the old markup would not build.

## 9. Version 3.2

**Decision**: start from the corrected text for 3.3 and take out what 3.2.3 does not have.

**Rationale**: most corrections of pull request 85 are errors that 3.2 has too (FR-012).
Every sentence changed there is compared with the tag `v3.2.3`. Result, which corrects what this
file said before:

- The rule of exactly one primary-key column holds in both. In 3.2.3 haex-crdt 0.6.8 enforces it.
- Rows with equal values in a unique index: 3.3 (haex-crdt 0.9.1) merges them when all columns
  are NOT NULL, and otherwise records the displaced value in `haex_conflicts`. 3.2.3 has neither:
  it clears a nullable value and holds back the change when all columns are NOT NULL.
- The manifest field `selftest` is only read by 3.3.
- The other statements of pull request 85 hold for 3.2.3 as well.
