# Data model: Versioned documentation

## Version (entry in `app/docs/versions.ts`)

| Field | Meaning | Rule |
| ----- | ------- | ---- |
| `id` | `2`, `3.2`, `3.3` | equals the folder name, unique |
| `sdk` | version of `@haex-space/vault-sdk` it describes | shown in the switcher |

The list is ordered, newest first. `currentVersion` names one of its entries.

## State (derived, never stored)

| State | Condition |
| ----- | --------- |
| unreleased | before the current version in the list |
| current | the current version |
| outdated | after the current version |

Releasing a version means changing `currentVersion`. The old one becomes outdated by that.

## Page

Identified by version and path, for example `3.2` and `sdk/web`. Its counterpart in another
version is the page with the same path. The build knows all pages from the folders.

## Rules the automatic check enforces

- Every entry has a folder and every folder an entry.
- `currentVersion` is in the list.
- English and German texts of a version have the same keys.
- Every text key a page uses exists in its version.
- Every internal link and navigation entry leads to a page of the same version.
- Every example a page names exists in its version.
