# Implementation Plan: Report action results as toasts

**Branch**: `feat/toast-feedback` | **Date**: 2026-12-24 | **Spec**: [spec.md](spec.md)

## Summary

Call `toast` from `vue-sonner` where an action finishes, and remove the inline
line it replaces. The title says which action succeeded or failed; a failure
carries the server's message as description.

## Technical Context

**Language/Version**: TypeScript, Vue 3.5, Nuxt 4
**Primary Dependencies**: `vue-sonner` 2, `@haex-space/ui` 0.4.1 (toaster mounted in `app/app.vue`)
**Storage**: N/A
**Testing**: `node --test`, `nuxt typecheck`, `nuxt build`, design check, manual walkthrough
**Project Type**: web application
**Constraints**: German and English texts; source files of at most 500 lines

## Constitution Check

Worktree and topic branch, Spec Kit with review gates, tests in separate files,
delivery by pull request: met. No violation to justify.

## Reuse

- **Reused as it is**: `toast` (`vue-sonner`); toaster (`app/app.vue:15`); the
  slug field error (`app/composables/useSlug.ts`); file errors of
  `app/composables/useExtensionUpload.ts`.
- **Extended**: `errorMessage(error)` (`app/components/developer/ApiKeysCard.vue:28`)
  moves to `app/utils/errorMessage.ts`; its callers and the pages that repeat
  `instanceof Error ? …` use it.
- **New**: `keepOpenOnToast` (`app/utils/keepOpenOnToast.ts`, found necessary
  during implementation, see `research.md`). No toast wrapper: it would
  only rename `toast.success` and `toast.error`.

## UI Building Blocks

- **Reused as it is**: `ShadcnSonnerToaster` of `@haex-space/ui`.
- **Extended**: none.
- **New**: none. `DESIGN.md` section 6 already states the rule.

## Changes

| File (under `app/`) | Toast | Stays inline |
| --- | --- | --- |
| `pages/developer/settings.vue` | profile saved / failed | slug taken or invalid |
| `pages/developer/extensions/[slug]/index.vue` | saved / failed, icon upload, editor image upload | bundle rejected, version exists |
| `pages/developer/extensions/new.vue` | created / failed, icon upload | bundle rejected, version exists |
| `pages/developer/extensions/[slug]/versions.vue` | download failed | |
| `components/developer/ApiKeysCard.vue` | deleted, create or delete failed | list load error, new key and warning |
| `components/developer/DeleteExtensionCard.vue` | deleted / failed | |
| `components/marketplace/ReviewForm.vue` | submitted, updated, deleted, failed | missing rating |
| `components/DeveloperHeaderActions.vue`, `layouts/default.vue` | sign-out failed | |
| `pages/auth/{login,register,forgot-password,reset-password}.vue` | request failed | captcha, password rules, full success and no-session views |

Texts go to the matching files under `i18n/locales/{de,en}/`.

## Project Structure

```text
specs/003-toast-feedback/  spec.md, plan.md, research.md, quickstart.md, tasks.md
app/utils/errorMessage.ts
tests/error-message.test.ts
```
