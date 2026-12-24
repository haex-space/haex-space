# Research

Trial in a throwaway copy of the repository with `@haex-space/ui` 0.4.0.

- **Coverage**: the layer has all 15 local components.
- **Build**: passes. Warnings about circular chunks between the layer's `index.ts` and component files: verify in the browser.
- **Typecheck**: fails in `components/shadcn/drawer/index.vue` with `vue` 3.5.25 and passes with 3.5.26, independent of the `reka-ui` version. **Decision**: raise `vue`; no change to the layer.
- **Design check**: 194 findings before any change (87 in the theme stylesheet, about 30 in local components, 27 in the diagram palette test, the rest palette classes in pages and components).
- **Alternative rejected**: keep local components and copy only the layer's theme (would drift, against FR-001).
