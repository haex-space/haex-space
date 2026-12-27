# haex.space

The website of [HaexVault](https://github.com/haex-space/haex-vault): landing page, install and download pages, the extension marketplace with its developer portal, and the developer documentation.

Built with Nuxt 4, Vue 3, Tailwind CSS and shadcn-vue. English and German texts live in `i18n/locales/`.

## Development

Requires Node.js 22 and pnpm in the version `package.json` pins (`corepack enable`). The repository's Nix devShell (`nix develop`, or direnv with the checked-in `.envrc`) provides both.

```bash
pnpm install
cp .env.example .env   # then fill in the values you need
pnpm dev               # http://localhost:3000
```

Pages that talk to the marketplace need the `NUXT_PUBLIC_MARKETPLACE_*` variables; everything else runs without configuration.

## Checks

```bash
pnpm typecheck
pnpm test
node node_modules/@haex-space/ui/scripts/check-design.js
pnpm build
```

CI runs the first three on every pull request. `pnpm build` first checks that the connection diagrams in `public/diagrams/` match their data, texts and colours (`pnpm diagrams:check`); `pnpm diagrams:export` redraws them.

Read [DESIGN.md](DESIGN.md) before changing the interface.

## Documentation content

The developer documentation under `app/pages/docs/` describes haex-vault and `@haex-space/vault-sdk`. Its prose is in `i18n/locales/<locale>/docs/`, its code samples in `app/assets/code-examples/`. When either project changes behaviour that the docs describe, the docs change with it.

## Release and deployment

Commits follow [Conventional Commits](https://www.conventionalcommits.org/). release-please opens a release pull request from them; merging it tags the version and builds the container image `ghcr.io/haex-space/haex-space`, which the server pulls.

The site can mirror the installers of the latest haex-vault release (`server/api/releases/`), fed by a GitHub release webhook or the manual sync endpoint. Without a mirror it links to the GitHub release assets. See `.env.example` for the settings.
