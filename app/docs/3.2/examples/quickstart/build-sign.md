```bash
# Build for production
npm run build

# Sign and package the build output; the key defaults to ./haextension/private.key
npx haex sign ./dist

# This creates <name>-<version>.xt from package.json, for example my-extension-0.0.0.xt

# Optional: check the bundle the way haex-vault does
npx haex verify my-extension-0.0.0.xt
```
