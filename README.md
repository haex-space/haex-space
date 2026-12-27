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

CI runs the first three on every pull request. `pnpm build` first checks that the connection diagrams in `public/diagrams/<version>/` match their data, texts and colours (`pnpm diagrams:check`); `pnpm diagrams:export` redraws them.

Read [DESIGN.md](DESIGN.md) before changing the interface.

## Documentation content

The developer documentation describes haex-vault and `@haex-space/vault-sdk`. Every version has a folder of its own, `app/docs/<version>/`, with its pages, texts (`texts/<locale>/`), code samples (`examples/`), navigation and diagram data. Its diagram pictures are in `public/diagrams/<version>/`. A change in one folder never changes another version.

`app/docs/versions.ts` lists the versions, newest first, and names the current one. `/docs/…` shows the current version, `/docs/<version>/…` always shows that version. Versions above the current one are marked as preview, those below as outdated.

- **Describe a change of the next release**: edit the newest folder. Links are written as `/docs/…` with `DocsLink`, which adds the version.
- **Correct an error**: edit every version that has it.
- **Start a version**: copy the newest folder in `app/docs/` and in `public/diagrams/`, then add the version at the top of the list. A version stands for a minor release; start one only when the documentation differs.
- **Make a version current**: when users can install the release, change `currentVersion`. The previous version stays available and becomes outdated.

`pnpm test` checks that every version has the same texts in both languages and that its links, texts and code samples exist. Restart the dev server after adding a page.

## Release and deployment

Commits follow [Conventional Commits](https://www.conventionalcommits.org/). release-please opens a release pull request from them; merging it tags the version and builds the container image `ghcr.io/haex-space/haex-space`, which the server pulls.

The site can mirror the installers of the latest haex-vault release (`server/api/releases/`), fed by a GitHub release webhook or the manual sync endpoint. Without a mirror it links to the GitHub release assets. See `.env.example` for the settings.
