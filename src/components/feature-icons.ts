import type { LucideIcon } from "lucide-react";
import {
  Code2,
  Columns2,
  Eye,
  FileCode2,
  FileDown,
  FolderOpen,
  FolderSearch,
  GitBranch,
  ListChecks,
  Network,
  Palette,
  Search,
  Sigma,
  SlidersHorizontal,
  Table2,
} from "lucide-react";
import type { Tool } from "@/lib/gallery";

export const TOOL_ICONS: Record<Tool, LucideIcon> = {
  format: FileCode2,
  focus: Eye,
  tasks: ListChecks,
  open: FolderSearch,
  quote: Search,
  props: SlidersHorizontal,
  flow: GitBranch,
  math: Sigma,
  code: Code2,
  split: Columns2,
  sheet: Table2,
  nodes: Network,
  folder: FolderOpen,
  styles: Palette,
  export: FileDown,
};

export const TOOL_SHORTCUTS: Partial<Record<Tool, string>> = {
  format: "⌘ /",
  focus: "F8 / F9",
  open: "⌘ P",
  quote: "⌘ F",
};
