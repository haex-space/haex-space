```bash
# 1. Build your extension
npm run build

# 2. Sign and package the build output (run from the project root)
npx haex sign dist -k haextension/private.key

# Produces: my-extension-1.0.0.xt
# (-o <file> chooses another output path)

# 3. Check the bundle the way haex-vault does
npx haex verify my-extension-1.0.0.xt
```
