import type { BuilderState, ThemeLocks } from "./types";

export const SEMANTIC_VARS: ReadonlyArray<{
  token: string;
  resolvedKey: string;
  en: string;
  zh: string;
}> = [
  { token: "$frame", resolvedKey: "frame_bg", en: "Frame", zh: "外框底色" },
  { token: "$card", resolvedKey: "editor_bg", en: "Card", zh: "纸面底色" },
  { token: "$popup", resolvedKey: "popup_bg", en: "Popup", zh: "浮层底色" },
  { token: "$text", resolvedKey: "text", en: "Text", zh: "主文字" },
  { token: "$text_muted", resolvedKey: "text_muted", en: "Muted Text", zh: "次要文字" },
  { token: "$text_dim", resolvedKey: "text_dim", en: "Dim Text", zh: "弱化文字" },
  { token: "$accent", resolvedKey: "accent", en: "Accent", zh: "强调色" },
  { token: "$accent_fill", resolvedKey: "accent_fill", en: "Accent Fill", zh: "强调填充" },
  { token: "$border", resolvedKey: "border", en: "Border", zh: "边框线" },
];

export const LOCK_DIMENSIONS: ReadonlyArray<{
  key: keyof ThemeLocks;
  en: string;
  zh: string;
}> = [
  { key: "surface", en: "Surface", zh: "纸面氛围" },
  { key: "accent", en: "Accent", zh: "强调配色" },
  { key: "syntax", en: "Syntax", zh: "语法与提示" },
  { key: "fonts", en: "Fonts", zh: "字体搭配" },
  { key: "headings", en: "Headings", zh: "标题层级" },
  { key: "blocks", en: "Blocks", zh: "块级质感" },
  { key: "rhythm", en: "Rhythm", zh: "阅读节奏" },
  { key: "chrome", en: "Chrome", zh: "界面骨骼" },
];

export interface ColorTokenDef {
  id: string;
  tomlKey: string;
  en: string;
  zh: string;
  descEn?: string;
  descZh?: string;
  canLinkVar: boolean;
  nullable?: boolean;
  getRaw: (s: BuilderState) => string | null;
  getResolved: (s: BuilderState) => string;
  buildPatch: (val: string | null, s: BuilderState) => Record<string, unknown>;
}

export interface TokenGroupDef {
  id: string;
  en: string;
  zh: string;
  defaultOpen?: boolean;
  tokens: ColorTokenDef[];
}

function chromeToken(
  key: string,
  en: string,
  zh: string,
  resolvedKey = key,
): ColorTokenDef {
  return {
    id: `chrome.${key}`,
    tomlKey: `chrome.${key}`,
    en,
    zh,
    canLinkVar: true,
    nullable: true,
    getRaw: (s) => s.chrome[key] ?? null,
    getResolved: (s) => s.resolved.palette[resolvedKey] ?? "#888888",
    buildPatch: (val) => ({ chrome: { [key]: val } }),
  };
}

function syntaxToken(key: string, en: string, zh: string): ColorTokenDef {
  return {
    id: `syntax.${key}`,
    tomlKey: `syntax.${key}`,
    en,
    zh,
    canLinkVar: true,
    nullable: true,
    getRaw: (s) => s.syntax[key] ?? null,
    getResolved: (s) => s.resolved.syntax[key] ?? "#888888",
    buildPatch: (val) => ({ syntax: { [key]: val } }),
  };
}

function alertToken(key: string, en: string, zh: string): ColorTokenDef {
  return {
    id: `alerts.${key}`,
    tomlKey: `elements.alerts.${key}`,
    en,
    zh,
    canLinkVar: true,
    nullable: true,
    getRaw: (s) => s.alerts[key] ?? null,
    getResolved: (s) => s.resolved.alerts[key] ?? "#888888",
    buildPatch: (val) => ({ alerts: { [key]: val } }),
  };
}

const ANSI_NAMES: ReadonlyArray<[string, string]> = [
  ["Black", "黑"],
  ["Red", "红"],
  ["Green", "绿"],
  ["Yellow", "黄"],
  ["Blue", "蓝"],
  ["Magenta", "品红"],
  ["Cyan", "青"],
  ["White", "白"],
  ["Bright Black", "亮黑"],
  ["Bright Red", "亮红"],
  ["Bright Green", "亮绿"],
  ["Bright Yellow", "亮黄"],
  ["Bright Blue", "亮蓝"],
  ["Bright Magenta", "亮品红"],
  ["Bright Cyan", "亮青"],
  ["Bright White", "亮白"],
];

export const INTERFACE_GROUPS: TokenGroupDef[] = [
  {
    id: "core-palette",
    en: "Core Palette",
    zh: "核心色板",
    defaultOpen: true,
    tokens: [
      {
        id: "palette.frame",
        tomlKey: "palette.frame",
        en: "Window Frame",
        zh: "窗口外框",
        canLinkVar: false,
        getRaw: (s) => s.palette.frame,
        getResolved: (s) => s.resolved.palette.frame_bg ?? s.palette.frame,
        buildPatch: (val) => ({ palette: { frame: val ?? "#FFFFFF" } }),
      },
      {
        id: "palette.card",
        tomlKey: "palette.card",
        en: "Editor Surface",
        zh: "编辑区纸面",
        canLinkVar: false,
        getRaw: (s) => s.palette.card,
        getResolved: (s) => s.resolved.palette.editor_bg ?? s.palette.card,
        buildPatch: (val) => ({ palette: { card: val ?? "#FFFFFF" } }),
      },
      {
        id: "palette.popup",
        tomlKey: "palette.popup",
        en: "Popup Surface",
        zh: "浮层背景",
        canLinkVar: false,
        nullable: true,
        getRaw: (s) => s.palette.popup,
        getResolved: (s) => s.resolved.palette.popup_bg ?? s.palette.card,
        buildPatch: (val) => ({ palette: { popup: val } }),
      },
      {
        id: "palette.text",
        tomlKey: "palette.text",
        en: "Primary Text",
        zh: "主文字",
        canLinkVar: false,
        getRaw: (s) => s.palette.text,
        getResolved: (s) => s.resolved.palette.text ?? s.palette.text,
        buildPatch: (val) => ({ palette: { text: val ?? "#333333" } }),
      },
      {
        id: "palette.text_muted",
        tomlKey: "palette.text_muted",
        en: "Muted Text",
        zh: "次要文字",
        canLinkVar: false,
        getRaw: (s) => s.palette.text_muted,
        getResolved: (s) => s.resolved.palette.text_muted ?? s.palette.text_muted,
        buildPatch: (val) => ({ palette: { text_muted: val ?? "#737373" } }),
      },
      {
        id: "palette.text_dim",
        tomlKey: "palette.text_dim",
        en: "Dim Text",
        zh: "弱化提示字",
        canLinkVar: false,
        nullable: true,
        getRaw: (s) => s.palette.text_dim,
        getResolved: (s) => s.resolved.palette.text_dim ?? "#999999",
        buildPatch: (val) => ({ palette: { text_dim: val } }),
      },
      {
        id: "palette.accent",
        tomlKey: "palette.accent",
        en: "Accent",
        zh: "强调色",
        canLinkVar: false,
        getRaw: (s) => s.palette.accent,
        getResolved: (s) => s.resolved.palette.accent ?? s.palette.accent,
        buildPatch: (val) => ({ palette: { accent: val ?? "#3975B1" } }),
      },
      {
        id: "palette.accent_fill",
        tomlKey: "palette.accent_fill",
        en: "Accent Fill",
        zh: "实心强调色",
        canLinkVar: false,
        nullable: true,
        getRaw: (s) => s.palette.accent_fill,
        getResolved: (s) => s.resolved.palette.accent_fill ?? s.palette.accent,
        buildPatch: (val) => ({ palette: { accent_fill: val } }),
      },
      {
        id: "palette.selection",
        tomlKey: "palette.selection",
        en: "Selection",
        zh: "文本选区",
        canLinkVar: false,
        nullable: true,
        getRaw: (s) => s.palette.selection,
        getResolved: (s) => s.resolved.palette.selection ?? "#CFE2F8",
        buildPatch: (val) => ({ palette: { selection: val } }),
      },
      {
        id: "palette.error",
        tomlKey: "palette.error",
        en: "Error",
        zh: "错误色",
        canLinkVar: false,
        nullable: true,
        getRaw: (s) => s.palette.error,
        getResolved: (s) => s.resolved.palette.error ?? "#C2373A",
        buildPatch: (val) => ({ palette: { error: val } }),
      },
      {
        id: "palette.warning",
        tomlKey: "palette.warning",
        en: "Warning",
        zh: "警告色",
        canLinkVar: false,
        nullable: true,
        getRaw: (s) => s.palette.warning,
        getResolved: (s) => s.resolved.palette.warning ?? "#9A6200",
        buildPatch: (val) => ({ palette: { warning: val } }),
      },
    ],
  },
  {
    id: "surfaces-bars",
    en: "Surfaces & Bars",
    zh: "表面与栏",
    defaultOpen: false,
    tokens: [
      chromeToken("top_bar_bg", "Top Bar", "顶栏背景"),
      chromeToken("sidebar_bg", "Sidebar", "侧栏背景"),
      chromeToken("editor_bg", "Editor Canvas", "编辑区背景"),
      chromeToken("status_bar_bg", "Status Bar", "状态栏背景"),
      chromeToken("tab_fill", "Active Tab Fill", "当前标签底色"),
      chromeToken("tab_divider", "Tab Divider", "标签分隔线"),
      chromeToken("group_bg", "Group Surface", "分组底色"),
      chromeToken("group_border", "Group Border", "分组边框"),
    ],
  },
  {
    id: "borders-controls",
    en: "Borders & Controls",
    zh: "边框与控件",
    defaultOpen: false,
    tokens: [
      chromeToken("border", "Border", "主边框"),
      chromeToken("card_border", "Card Border", "卡片描边"),
      chromeToken("bevel_light", "Bevel Highlight", "斜角高光"),
      chromeToken("bevel_dark", "Bevel Shadow", "斜角暗边"),
      chromeToken("surface_pattern_color", "Surface Pattern", "纸面底纹色"),
      chromeToken("popup_border", "Popup Border", "浮层边框"),
      chromeToken("separator", "Separator", "分隔线"),
      chromeToken("control_bg", "Control Fill", "控件底色"),
      chromeToken("control_border", "Control Border", "控件描边"),
      chromeToken("switch_off", "Switch Off", "开关关闭底色"),
      chromeToken("switch_knob", "Switch Knob", "开关滑块"),
      chromeToken("shadow", "Drop Shadow", "浮层阴影"),
      chromeToken("scrim", "Modal Scrim", "弹窗遮罩"),
    ],
  },
  {
    id: "interactive",
    en: "Interactive States",
    zh: "交互状态",
    defaultOpen: false,
    tokens: [
      chromeToken("hover", "Hover", "悬停底色"),
      chromeToken("selected", "Selected", "选中底色"),
      chromeToken("selected_inactive", "Selected (Inactive)", "失焦选中底色"),
      chromeToken("selected_unfocused", "Selected (Unfocused)", "非焦点列表选中"),
      chromeToken("text_on_accent", "Text on Accent", "强调色上文字"),
      chromeToken("primary_hover", "Primary Hover", "主按钮悬停"),
      chromeToken("primary_pressed", "Primary Pressed", "主按钮按下"),
      chromeToken("hover_text", "Hover Text", "悬停文字"),
      chromeToken("tab_hover", "Tab Hover", "标签悬停"),
      chromeToken("sidebar_hover", "Sidebar Hover", "侧栏项悬停"),
    ],
  },
  {
    id: "editor-chrome",
    en: "Editor Chrome",
    zh: "编辑器细节",
    defaultOpen: false,
    tokens: [
      {
        id: "palette.gutter.0",
        tomlKey: "palette.gutter[0]",
        en: "Line Number",
        zh: "普通行号",
        canLinkVar: false,
        nullable: true,
        getRaw: (s) => s.palette.gutter?.[0] ?? null,
        getResolved: (s) => s.resolved.palette.gutter_text ?? "#888888",
        buildPatch: (val, s) => {
          if (val === null) return { palette: { gutter: null } };
          const cur = s.resolved.palette.gutter_text_current ?? "#666666";
          return { palette: { gutter: [val, s.palette.gutter?.[1] ?? cur] } };
        },
      },
      {
        id: "palette.gutter.1",
        tomlKey: "palette.gutter[1]",
        en: "Current Line Number",
        zh: "当前行号",
        canLinkVar: false,
        nullable: true,
        getRaw: (s) => s.palette.gutter?.[1] ?? null,
        getResolved: (s) => s.resolved.palette.gutter_text_current ?? "#555555",
        buildPatch: (val, s) => {
          if (val === null) return { palette: { gutter: null } };
          const norm = s.resolved.palette.gutter_text ?? "#888888";
          return { palette: { gutter: [s.palette.gutter?.[0] ?? norm, val] } };
        },
      },
      chromeToken("current_line", "Current Line", "当前行底色"),
      chromeToken("caret", "Caret", "光标颜色"),
      chromeToken("indent_guide", "Indent Guide", "缩进引导线"),
      chromeToken("indent_guide_active", "Active Indent Guide", "当前缩进线"),
      chromeToken("match_brace", "Matched Brace", "匹配括号底色"),
      chromeToken("search_match", "Search Match", "搜索匹配"),
      chromeToken("search_current", "Current Search Match", "当前搜索匹配"),
      chromeToken("scrollbar", "Scrollbar", "滚动条滑块"),
      chromeToken("scrollbar_active", "Scrollbar (Active)", "激活滚动条"),
      chromeToken("folder", "Folder Label", "目录名颜色"),
    ],
  },
  {
    id: "git-status",
    en: "Git Status",
    zh: "Git 状态",
    defaultOpen: false,
    tokens: [0, 1, 2, 3].map((idx) => {
      const meta: Array<[string, string, string]> = [
        ["Modified", "已修改", "git_modified"],
        ["Added", "新增", "git_added"],
        ["Deleted", "删除", "git_deleted"],
        ["Conflict", "冲突", "git_conflict"],
      ];
      const [en, zh, resolvedKey] = meta[idx];
      return {
        id: `palette.git.${idx}`,
        tomlKey: `palette.git[${idx}]`,
        en,
        zh,
        canLinkVar: false,
        nullable: true,
        getRaw: (s) => s.palette.git?.[idx] ?? null,
        getResolved: (s) => s.resolved.palette[resolvedKey] ?? "#888888",
        buildPatch: (val, s) => {
          if (val === null) return { palette: { git: null } };
          const base: [string, string, string, string] = s.palette.git
            ? [...s.palette.git]
            : [
                s.resolved.palette.git_modified ?? "#3673B2",
                s.resolved.palette.git_added ?? "#16805F",
                s.resolved.palette.git_deleted ?? "#C4432F",
                s.resolved.palette.git_conflict ?? "#A43F98",
              ];
          base[idx] = val;
          return { palette: { git: base } };
        },
      };
    }),
  },
];

export const SYNTAX_GROUPS: TokenGroupDef[] = [
  {
    id: "syntax-core",
    en: "Syntax Highlighting",
    zh: "语法高亮",
    defaultOpen: true,
    tokens: [
      syntaxToken("text", "Plain Code", "代码正文"),
      syntaxToken("keyword", "Keyword", "关键字"),
      syntaxToken("builtin", "Type & Builtin", "类型与内建"),
      syntaxToken("string", "String", "字符串"),
      syntaxToken("number", "Number", "数字"),
      syntaxToken("comment", "Comment", "注释"),
      syntaxToken("function", "Function", "函数名"),
      syntaxToken("decorator", "Decorator / Attr", "装饰器 / 注解"),
      syntaxToken("property", "Property / Key", "属性 / 键名"),
    ],
  },
  {
    id: "alerts",
    en: "Callout Alerts",
    zh: "提示块颜色",
    defaultOpen: true,
    tokens: [
      alertToken("note", "Note", "说明"),
      alertToken("tip", "Tip", "技巧"),
      alertToken("important", "Important", "重要"),
      alertToken("warning", "Warning", "警告"),
      alertToken("caution", "Caution", "危险"),
    ],
  },
  {
    id: "ansi",
    en: "Terminal ANSI (16)",
    zh: "终端 16 色",
    defaultOpen: false,
    tokens: ANSI_NAMES.map(([en, zh], index) => ({
      id: `ansi.${index}`,
      tomlKey: `ansi[${index}]`,
      en: `${index} · ${en}`,
      zh: `${index} · ${zh}`,
      canLinkVar: false,
      nullable: true,
      getRaw: (s) => s.ansi?.[index] ?? null,
      getResolved: (s) => s.resolved.ansi[index] ?? "#888888",
      buildPatch: (val) => (val === null ? { ansi: null } : { ansi: { index, value: val } }),
    })),
  },
];

export const MARKDOWN_GROUPS: TokenGroupDef[] = [
  {
    id: "md-inline",
    en: "Headings & Inline",
    zh: "标题与行内",
    defaultOpen: true,
    tokens: [
      {
        id: "elements.headings.color",
        tomlKey: "elements.headings.color",
        en: "Headings Color",
        zh: "标题颜色",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.headings_color,
        getResolved: (s) => s.resolved.elements.headings_color ?? "#333333",
        buildPatch: (val) => ({ elements: { headings_color: val } }),
      },
      {
        id: "elements.link.color",
        tomlKey: "elements.link.color",
        en: "Link Color",
        zh: "链接颜色",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.link.color,
        getResolved: (s) => s.resolved.elements.link_color ?? "#3975B1",
        buildPatch: (val) => ({ elements: { link: { color: val } } }),
      },
      {
        id: "elements.strong.color",
        tomlKey: "elements.strong.color",
        en: "Bold Text",
        zh: "加粗文字",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.strong.color,
        getResolved: (s) => s.resolved.elements.strong_color ?? "#333333",
        buildPatch: (val) => ({ elements: { strong: { color: val } } }),
      },
      {
        id: "elements.em.color",
        tomlKey: "elements.em.color",
        en: "Italic Text",
        zh: "斜体文字",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.em.color,
        getResolved: (s) => s.resolved.elements.em_color ?? "#333333",
        buildPatch: (val) => ({ elements: { em: { color: val } } }),
      },
      {
        id: "elements.mark.bg",
        tomlKey: "elements.mark.bg",
        en: "Highlight Background",
        zh: "高亮底色",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.mark.bg,
        getResolved: (s) => s.resolved.elements.mark_bg ?? "#FFE58F",
        buildPatch: (val) => ({ elements: { mark: { bg: val } } }),
      },
      {
        id: "elements.mark.color",
        tomlKey: "elements.mark.color",
        en: "Highlight Text",
        zh: "高亮文字",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.mark.color,
        getResolved: (s) => s.resolved.elements.mark_color ?? "#333333",
        buildPatch: (val) => ({ elements: { mark: { color: val } } }),
      },
      {
        id: "elements.hr.color",
        tomlKey: "elements.hr.color",
        en: "Horizontal Rule",
        zh: "分割线颜色",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.hr.color,
        getResolved: (s) => s.resolved.elements.hr_color ?? "#E0E0E0",
        buildPatch: (val) => ({ elements: { hr: { color: val } } }),
      },
    ],
  },
  {
    id: "md-blocks",
    en: "Blocks & Code",
    zh: "引用与代码块",
    defaultOpen: true,
    tokens: [
      {
        id: "elements.blockquote.color",
        tomlKey: "elements.blockquote.color",
        en: "Quote Text",
        zh: "引用文字",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.blockquote.color,
        getResolved: (s) => s.resolved.elements.blockquote_color ?? "#666666",
        buildPatch: (val) => ({ elements: { blockquote: { color: val } } }),
      },
      {
        id: "elements.blockquote.bar_color",
        tomlKey: "elements.blockquote.bar_color",
        en: "Quote Bar",
        zh: "引用竖线",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.blockquote.bar_color,
        getResolved: (s) => s.resolved.elements.blockquote_bar_color ?? "#3975B1",
        buildPatch: (val) => ({ elements: { blockquote: { bar_color: val } } }),
      },
      {
        id: "elements.blockquote.bg",
        tomlKey: "elements.blockquote.bg",
        en: "Quote Background",
        zh: "引用底色",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.blockquote.bg,
        getResolved: (s) => s.resolved.elements.blockquote_bg ?? "#F5F5F5",
        buildPatch: (val) => ({ elements: { blockquote: { bg: val } } }),
      },
      {
        id: "elements.inline_code.color",
        tomlKey: "elements.inline_code.color",
        en: "Inline Code Text",
        zh: "行内代码文字",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.inline_code.color,
        getResolved: (s) => s.resolved.elements.inline_code_color ?? "#1D691A",
        buildPatch: (val) => ({ elements: { inline_code: { color: val } } }),
      },
      {
        id: "elements.inline_code.bg",
        tomlKey: "elements.inline_code.bg",
        en: "Inline Code Fill",
        zh: "行内代码底色",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.inline_code.bg,
        getResolved: (s) => s.resolved.elements.inline_code_bg ?? "#F4F4F6",
        buildPatch: (val) => ({ elements: { inline_code: { bg: val } } }),
      },
      {
        id: "elements.inline_code.border",
        tomlKey: "elements.inline_code.border",
        en: "Inline Code Border",
        zh: "行内代码边框",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.inline_code.border,
        getResolved: (s) => s.resolved.elements.inline_code_border ?? "#E0E0E0",
        buildPatch: (val) => ({ elements: { inline_code: { border: val } } }),
      },
      {
        id: "elements.code_block.bg",
        tomlKey: "elements.code_block.bg",
        en: "Code Block Fill",
        zh: "代码块底色",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.code_block.bg,
        getResolved: (s) => s.resolved.elements.code_block_bg ?? "#F4F4F6",
        buildPatch: (val) => ({ elements: { code_block: { bg: val } } }),
      },
      {
        id: "elements.code_block.border",
        tomlKey: "elements.code_block.border",
        en: "Code Block Border",
        zh: "代码块边框",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.code_block.border,
        getResolved: (s) => s.resolved.elements.code_block_border ?? "#E0E0E0",
        buildPatch: (val) => ({ elements: { code_block: { border: val } } }),
      },
    ],
  },
  {
    id: "md-table-list",
    en: "Tables & Lists",
    zh: "表格与列表",
    defaultOpen: false,
    tokens: [
      {
        id: "elements.table.header_bg",
        tomlKey: "elements.table.header_bg",
        en: "Table Header Fill",
        zh: "表头底色",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.table.header_bg,
        getResolved: (s) => s.resolved.elements.table_header_bg ?? "#F4F4F6",
        buildPatch: (val) => ({ elements: { table: { header_bg: val } } }),
      },
      {
        id: "elements.table.header_color",
        tomlKey: "elements.table.header_color",
        en: "Table Header Text",
        zh: "表头文字",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.table.header_color,
        getResolved: (s) => s.resolved.elements.table_header_color ?? "#333333",
        buildPatch: (val) => ({ elements: { table: { header_color: val } } }),
      },
      {
        id: "elements.table.stripe_bg",
        tomlKey: "elements.table.stripe_bg",
        en: "Table Stripe Fill",
        zh: "斑马纹底色",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.table.stripe_bg,
        getResolved: (s) => s.resolved.elements.table_stripe_bg ?? "#FAFAFA",
        buildPatch: (val) => ({ elements: { table: { stripe_bg: val } } }),
      },
      {
        id: "elements.table.border",
        tomlKey: "elements.table.border",
        en: "Table Border",
        zh: "表格外框",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.table.border,
        getResolved: (s) => s.resolved.elements.table_border ?? "#E0E0E0",
        buildPatch: (val) => ({ elements: { table: { border: val } } }),
      },
      {
        id: "elements.table.line",
        tomlKey: "elements.table.line",
        en: "Table Divider",
        zh: "表格内线",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.table.line,
        getResolved: (s) => s.resolved.elements.table_line ?? "#E8E8E8",
        buildPatch: (val) => ({ elements: { table: { line: val } } }),
      },
      {
        id: "elements.list.color",
        tomlKey: "elements.list.color",
        en: "List Marker",
        zh: "列表符号颜色",
        canLinkVar: true,
        nullable: true,
        getRaw: (s) => s.elements.list.color,
        getResolved: (s) => s.resolved.elements.list_color ?? "#666666",
        buildPatch: (val) => ({ elements: { list: { color: val } } }),
      },
    ],
  },
];
