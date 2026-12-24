# Quickstart

`pnpm test`, `pnpm typecheck`, `pnpm build`, then
`node node_modules/@haex-space/ui/scripts/check-design.js`.

Walkthrough with `pnpm dev` and a `.env` following `.env.example`:

1. Sign in with a wrong password: error toast, e-mail stays.
2. Save the publisher profile: success toast, no inline line.
3. Block the API in the browser tools and save again: error toast, input stays.
4. Delete an API key with the API blocked: toast, dialog stays; dismiss the
   toast and confirm that the dialog is still open.
5. Delete an extension: the success toast is visible on the list page.
6. Switch to German and repeat one success and one failure.
