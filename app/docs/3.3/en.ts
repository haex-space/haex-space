import { deepMerge } from "~~/i18n/deepMerge";

export default deepMerge(
  ...Object.values(import.meta.glob<Record<string, unknown>>("./texts/en/**/*.json", { import: "default", eager: true }))
);
