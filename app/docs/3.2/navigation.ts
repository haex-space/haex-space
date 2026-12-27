import { BookOpen, Code, Database, ExternalLink, Layers, Plug, Puzzle, RefreshCw, Rocket, Settings, Shield, Table } from "@lucide/vue";

import type { DocsNavigationSection } from "../content.ts";

export const navigation: DocsNavigationSection[] = [
  {
    title: "docs.nav.gettingStarted",
    items: [
      { title: "docs.nav.introduction", href: "/docs", icon: BookOpen },
      { title: "docs.nav.quickstart", href: "/docs/quickstart", icon: Rocket },
    ]
  },
  {
    title: "docs.nav.architecture",
    items: [
      { title: "docs.nav.archOverview", href: "/docs/architecture", icon: Layers },
      { title: "docs.nav.archSync", href: "/docs/architecture/sync", icon: RefreshCw },
      { title: "docs.nav.archExtensions", href: "/docs/architecture/extensions", icon: Puzzle },
      { title: "docs.nav.archDatabase", href: "/docs/architecture/database", icon: Table },
    ]
  },
  {
    title: "docs.nav.extensions",
    items: [
      { title: "docs.nav.buildExtension", href: "/docs/extensions", icon: Puzzle },
      { title: "docs.nav.manifest", href: "/docs/extensions/manifest", icon: Code },
      { title: "docs.nav.permissions", href: "/docs/extensions/permissions", icon: Shield },
      { title: "docs.nav.database", href: "/docs/extensions/database", icon: Database },
      { title: "docs.nav.publishing", href: "/docs/extensions/publishing", icon: Rocket },
    ]
  },
  {
    title: "docs.nav.sdkReference",
    items: [
      { title: "docs.nav.sdkOverview", href: "/docs/sdk", icon: Code },
      { title: "docs.nav.sdkDatabase", href: "/docs/sdk/database", icon: Database },
      { title: "docs.nav.sdkStorage", href: "/docs/sdk/storage", icon: Settings },
      { title: "docs.nav.sdkFilesystem", href: "/docs/sdk/filesystem", icon: Code },
      { title: "docs.nav.sdkWeb", href: "/docs/sdk/web", icon: ExternalLink },
      { title: "docs.nav.sdkExternalBridge", href: "/docs/sdk/external-bridge", icon: Plug },
    ]
  }
];
