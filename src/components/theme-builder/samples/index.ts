import type { BuilderLocale, PreviewScene } from "../types";

export interface SpecimenFile {
  path: string;
  content: string;
}

export interface SpecimenSceneTarget {
  path: string;
  mode: "preview" | "split" | "source" | "";
}

export interface SpecimenWorkspace {
  wasmLocale: "en" | "zh-CN";
  root: string;
  files: SpecimenFile[];
  scenes: Record<PreviewScene, SpecimenSceneTarget>;
}

const workspaceCache = new Map<BuilderLocale, SpecimenWorkspace>();

export function getSpecimenWasmLocale(locale: BuilderLocale): "en" | "zh-CN" {
  return locale === "zh-CN" ? "zh-CN" : "en";
}

async function importSpecimenWorkspace(locale: BuilderLocale): Promise<SpecimenWorkspace> {
  switch (locale) {
    case "zh-CN":
      return (await import("./workspaces/zh-CN")).default;
    case "zh-TW":
      return (await import("./workspaces/zh-TW")).default;
    case "ja":
      return (await import("./workspaces/ja")).default;
    case "ko":
      return (await import("./workspaces/ko")).default;
    case "de":
      return (await import("./workspaces/de")).default;
    case "es":
      return (await import("./workspaces/es")).default;
    case "fr":
      return (await import("./workspaces/fr")).default;
    case "it":
      return (await import("./workspaces/it")).default;
    case "nl":
      return (await import("./workspaces/nl")).default;
    case "pl":
      return (await import("./workspaces/pl")).default;
    case "pt-BR":
      return (await import("./workspaces/pt-BR")).default;
    case "sv":
      return (await import("./workspaces/sv")).default;
    case "hi":
      return (await import("./workspaces/hi")).default;
    default:
      return (await import("./workspaces/en")).default;
  }
}

export async function loadSpecimenWorkspace(locale: BuilderLocale): Promise<SpecimenWorkspace> {
  const cached = workspaceCache.get(locale);
  if (cached) return cached;
  const ws = await importSpecimenWorkspace(locale);
  workspaceCache.set(locale, ws);
  return ws;
}
