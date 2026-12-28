import type { SiteLocale } from "@/lib/languages";

export type BuilderLocale = SiteLocale;

export type SidebarTab = "interface" | "syntax" | "markdown" | "source";

export type PreviewScene = "markdown" | "article" | "split" | "source" | "json";

export type ThemeMood = "auto" | "editorial" | "engineering" | "atmospheric" | "minimal";

export interface BuiltinThemeMeta {
  id: string;
  name: string;
  description: string | null;
  has_light: boolean;
  has_dark: boolean;
}

export interface ContrastRatio {
  variant: string;
  pair: string;
  ratio: number;
  minimum: number;
}

export interface Diagnostics {
  errors: string[];
  warnings: string[];
  contrast_ratios: ContrastRatio[];
}

export interface RecipeSummary {
  seed: string;
  title_en: string;
  title_zh: string;
  dimensions_en: string[];
  dimensions_zh: string[];
  surface: string;
  accent: string;
}

export interface ThemeLocks {
  surface: boolean;
  accent: boolean;
  syntax: boolean;
  fonts: boolean;
  headings: boolean;
  blocks: boolean;
  rhythm: boolean;
  chrome: boolean;
}

export interface ThemeMeta {
  id: string;
  name: string;
  version: string;
  author: string | null;
  description: string | null;
}

export interface ThemePaletteDraft {
  frame: string;
  card: string;
  text: string;
  text_muted: string;
  accent: string;
  popup: string | null;
  text_dim: string | null;
  accent_fill: string | null;
  selection: string | null;
  error: string | null;
  warning: string | null;
  tinted_tab: boolean | null;
  gutter: [string, string] | null;
  git: [string, string, string, string] | null;
}

export interface ThemeHeadingDraft {
  scale: number | null;
  weight: number | null;
  rule: string | null;
  color: string | null;
  rule_color: string | null;
}

export interface ThemeElementsDraft {
  headings_color: string | null;
  headings_weight: number | null;
  headings_align: string | null;
  h1: ThemeHeadingDraft;
  h2: ThemeHeadingDraft;
  blockquote: {
    style: string | null;
    color: string | null;
    bar_color: string | null;
    bg: string | null;
  };
  inline_code: {
    color: string | null;
    bg: string | null;
    border: string | null;
  };
  code_block: {
    style: string | null;
    bg: string | null;
    border: string | null;
  };
  table: {
    style: string | null;
    header_bg: string | null;
    header_color: string | null;
    stripe_bg: string | null;
    border: string | null;
    line: string | null;
  };
  list: {
    bullet: string | null;
    color: string | null;
  };
  hr: {
    color: string | null;
  };
  link: {
    underline: string | null;
    color: string | null;
  };
  strong: {
    color: string | null;
  };
  em: {
    color: string | null;
  };
  mark: {
    bg: string | null;
    color: string | null;
  };
}

export interface ThemeTypographyDraft {
  ui_font: string[];
  ui_cjk_font: string[];
  body_font: string[];
  body_cjk_font: string[];
  heading_font: string[];
  heading_cjk_font: string[];
  mono_font: string[];
  mono_cjk_font: string[];
  font_size: number | null;
  line_height: number | null;
  letter_spacing: number | null;
  paragraph_gap: number | null;
  content_width: number | null;
}

export interface InspectResult {
  rect: [number, number, number, number];
  name_en: string;
  name_zh: string;
  tab: SidebarTab;
  tokens: string[];
}

export interface ThemeLayoutDraft {
  surface_inset: number | null;
  surface_radius: number | null;
  surface_gap: number | null;
  sidebar_inset: number | null;
  sidebar_radius: number | null;
  tree_radius: number | null;
  page_padding: number | null;
  control_radius: number | null;
  tab_radius: number | null;
  popup_radius: number | null;
  tabs_inside: boolean | null;
  density: string | null;
  card_shadow: string | null;
  card_border_width?: number | null;
  window_frame?: string | null;
  surface_border_style?: string | null;
  window_controls?: string | null;
  surface_pattern?: string | null;
  surface_pattern_opacity?: number | null;
  surface_pattern_scale?: number | null;
  scrollbar_radius?: number | null;
  scrollbar_width?: number | null;
  outline_minimap?: string | null;
  tab_style: string | null;
}

export interface BuilderState {
  toml: string;
  dark: boolean;
  is_adaptive: boolean;
  meta: ThemeMeta;
  palette: ThemePaletteDraft;
  chrome: Record<string, string>;
  syntax: Record<string, string>;
  alerts: Record<string, string>;
  ansi: string[] | null;
  elements: ThemeElementsDraft;
  typography: ThemeTypographyDraft;
  layout: ThemeLayoutDraft;
  resolved: {
    palette: Record<string, string>;
    syntax: Record<string, string>;
    ansi: string[];
    alerts: Record<string, string>;
    elements: Record<string, string>;
  };
  diagnostics: Diagnostics;
  recipe_summary: RecipeSummary | null;
}

export interface SavedThemeEntry {
  id: string;
  name: string;
  dark: boolean;
  toml: string;
  surface: string;
  accent: string;
  savedAt: number;
}
