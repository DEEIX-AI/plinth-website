import rawCatalog from "./extensions-catalog.json";

export type ExtensionCategory = "languages" | "themes" | "icons" | "templates";

export const EXTENSION_CATEGORIES: readonly ExtensionCategory[] = [
  "languages",
  "themes",
  "icons",
  "templates",
];

export interface ExtensionEntry {
  id: string;
  name: string;
  version: string;
  official: boolean;
  repository: string;
  tag: string;
  asset: string;
  sha256: string;
  minPlinth: string;
  summary: {
    en: string;
    zh: string;
  };
  categories: ExtensionCategory[];
  permissions: string[];
}

export const extensionsCatalog = rawCatalog as readonly ExtensionEntry[];
export const EXTENSION_COUNT = extensionsCatalog.length;

export function extensionDownloadUrl(ext: ExtensionEntry): string {
  return `https://github.com/${ext.repository}/releases/download/${encodeURIComponent(ext.tag)}/${encodeURIComponent(ext.asset)}`;
}

export function extensionRepoUrl(ext: ExtensionEntry): string {
  return `https://github.com/${ext.repository}`;
}
