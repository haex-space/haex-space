# Quickstart: check the versioned documentation

```bash
pnpm install
pnpm test && pnpm typecheck && pnpm build
node .output/server/index.mjs
```

1. **All pages**: request every address of [contracts/addresses.md](contracts/addresses.md) for all versions and both languages. Expected: 136 times status 200, no unresolved text key.
2. **Default**: `/docs/sdk/web` shows 3.2 and no notice. `/docs/3.3/sdk/web` shows the preview notice, `/docs/2/sdk/web` the outdated one.
3. **Stay in the version**: open `/docs/2`, use sidebar, links and language choice. The address keeps `/2`.
4. **Switch**: from `/docs/3.3/sdk/web` to 2. The same page opens.
5. **Separation**: change a text in `app/docs/3.3`. Only pages of 3.3 change, and `git status` shows no file outside that folder.
6. **Release**: set `currentVersion` to `3.3`. `/docs` shows 3.3, `/docs/3.2` stays and is marked as outdated. Undo.
7. **Check fails when it should**: delete a German text, then break a link. `pnpm test` names both.
8. **Transfer**: open a page of 3.2 with the network view. No file with texts of 2 or 3.3 is loaded.
9. **Narrow screen**: the switcher is reachable in the menu, in light and dark.
