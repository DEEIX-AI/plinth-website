import rawCatalog from "./font-catalog.json";

export type FontLanguage =
  | "latin"
  | "french"
  | "simplified"
  | "traditional"
  | "hongkong"
  | "japanese"
  | "korean"
  | "greek"
  | "cyrillic";

export type FontShape = "sans" | "serif";
export type FontWidth = "monospace" | "proportional";
export type FontUsage = "interface" | "reading" | "heading" | "code" | "terminal";
export type FontStyle = "pixel" | "hand" | "round" | "book" | "geometric" | "legible";

export interface FontEntry {
  index: number;
  id: string;
  family: string;
  label: string;
  rank: number;
  bytes: number;
  languages: FontLanguage[];
  shape: FontShape | null;
  width: FontWidth;
  usage: FontUsage[];
  style: FontStyle[];
  sourceLabel: string;
  sourceUrl: string;
  licenseLabel: string;
  licenseUrl: string;
}

export const fontCatalog = rawCatalog as readonly FontEntry[];
export const FONT_COUNT = fontCatalog.length;

export const FONT_LANGUAGES: readonly FontLanguage[] = [
  "simplified",
  "traditional",
  "hongkong",
  "japanese",
  "korean",
  "latin",
  "french",
  "greek",
  "cyrillic",
];

export const FONT_USAGES: readonly FontUsage[] = [
  "reading",
  "interface",
  "heading",
  "code",
  "terminal",
];

export const FONT_STYLES: readonly FontStyle[] = [
  "book",
  "hand",
  "pixel",
  "round",
  "geometric",
  "legible",
];

export const FONT_FORM_COUNTS = {
  sans: fontCatalog.filter((f) => f.shape === "sans").length,
  serif: fontCatalog.filter((f) => f.shape === "serif").length,
  monospace: fontCatalog.filter((f) => f.width === "monospace").length,
  cjk: fontCatalog.filter((f) =>
    f.languages.some((l) =>
      ["simplified", "traditional", "hongkong", "japanese", "korean"].includes(l),
    ),
  ).length,
} as const;

export function formatBytes(bytes: number): string {
  if (bytes >= 1_000_000) {
    return `${(bytes / 1_000_000).toFixed(1)} MB`;
  }
  return `${Math.ceil(bytes / 1000)} KB`;
}
