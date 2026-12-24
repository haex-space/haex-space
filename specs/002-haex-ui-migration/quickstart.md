# Quickstart: validate

Inside `nix develop`:

```bash
pnpm install --frozen-lockfile
pnpm test && pnpm typecheck && pnpm build
node node_modules/@haex-space/ui/scripts/check-design.js
pnpm dev
```

In the browser, light and dark, at phone and desktop width:

1. Every page renders without overlap or cut-off content.
2. Sign-in, registration and reset forms, dropdown menus, dialogs, tabs and selects work; no console errors.
3. Documentation diagrams, code blocks and the text editor are readable.
4. A temporary (not committed) `toast.success` and `toast.error` show in each layout and survive navigation.
