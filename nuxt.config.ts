import tailwindcss from "@tailwindcss/vite";

import { docsRoutes } from "./app/docs/routes";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  extends: ["@haex-space/ui"],
  devtools: { enabled: true },
  css: ["~/assets/css/tailwind.css"],

  build: {
    transpile: ["@supabase/supabase-js"],
  },

  // The pure diagram modules in app/lib/diagrams import each other with their .ts extension so that
  // Node can run them directly (picture command, tests)
  typescript: {
    tsConfig: {
      compilerOptions: { allowImportingTsExtensions: true },
    },
  },

  runtimeConfig: {
    githubToken: process.env.NUXT_GITHUB_TOKEN,
    public: {
      marketplaceSupabaseUrl: process.env.NUXT_PUBLIC_MARKETPLACE_SUPABASE_URL,
      marketplaceSupabaseKey: process.env.NUXT_PUBLIC_MARKETPLACE_SUPABASE_KEY,
      marketplaceApiUrl: process.env.NUXT_PUBLIC_MARKETPLACE_API_URL,
    },
  },

  vite: {
    plugins: [tailwindcss()],
    resolve: {
      preserveSymlinks: false,
    },
    optimizeDeps: {
      exclude: ["@vueuse/core"],
      // postgrest-js reaches the browser as raw CommonJS ("exports is not defined") unless it is
      // pre-bundled itself; the nested form is how pnpm's layout resolves it.
      include: ["@supabase/supabase-js", "@supabase/supabase-js > @supabase/postgrest-js"],
    },
  },

  // The documentation lives in one folder per version, not in app/pages. Restart the dev server after adding a page.
  hooks: {
    "pages:extend"(pages) {
      pages.push(...docsRoutes());
    },
  },

  modules: [
    "@nuxtjs/i18n",
    "@nuxt/icon",
    "@nuxtjs/mdc",
    "@nuxtjs/color-mode",
    "@pinia/nuxt",
    "@nuxtjs/turnstile",
  ],

  turnstile: {
    siteKey: process.env.NUXT_PUBLIC_TURNSTILE_SITE_KEY,
  },

  colorMode: {
    classSuffix: "",
  },

  icon: {
    serverBundle: "auto",
  },

  mdc: {
    highlight: {
      theme: {
        light: "github-light",
        dark: "github-dark",
      },
      langs: [
        "typescript",
        "javascript",
        "vue",
        "vue-html",
        "tsx",
        "jsx",
        "bash",
        "json",
        "jsonc",
        "svelte",
        "html",
        "css",
        "sql",
        "rust",
      ],
    },
  },

  i18n: {
    locales: [
      { code: "en", language: "en-US", name: "English", file: "en.ts" },
      { code: "de", language: "de-DE", name: "Deutsch", file: "de.ts" },
    ],
    defaultLocale: "en",
    langDir: "../i18n/locales",
    strategy: "prefix_except_default",
  },
});
