import { examplesByPath, type DocsContent } from "../content";
import { diagrams } from "./diagrams.ts";
import { navigation } from "./navigation.ts";

const content: DocsContent = {
  navigation,
  examples: examplesByPath(
    import.meta.glob<string>("./examples/**/*.md", { query: "?raw", import: "default", eager: true })
  ),
  diagrams,
};

export default content;
