# Research

## Where the message text comes from

- **Decision**: translated title per action, server message as `description`.
- **Rationale**: today's pages show the raw server message, often English only;
  keeping it loses no information and the title is always in the user's language.
- **Alternative**: translated text only. Rejected: hides why it failed.

## Toasts while a dialog is open

- **Risk**: the toaster lies outside the dialog. A click on a toast may count as
  a click outside and close a `ShadcnDialog`, or may not reach the toast at all.
- **Decision**: check in the browser during implementation. An error raised from
  a dialog must leave the dialog and its input in place.
- **Result**: confirmed. Clicking a toast's close button closed the dialog.
  Toasts now keep pointer events (`app/assets/css/tailwind.css`) and the two
  `ShadcnDialog`s of the API keys ignore clicks on them
  (`app/utils/keepOpenOnToast.ts`). The better home for both is `@haex-space/ui`.

## Captcha message

- **Decision**: stays inline; it is wrong or missing input at the widget.
