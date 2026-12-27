```bash
# Create a new Vite project (npm refuses the SDK next to Vite 8)
npm create vite@7 my-extension -- --template vue-ts

# Navigate to project
cd my-extension

# Install dependencies
npm install

# Install the SDK
npm install @haex-space/vault-sdk

# Initialize extension structure
npx haex init
```
