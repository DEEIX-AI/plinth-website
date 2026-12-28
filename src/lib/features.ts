export const examples = [
  "scroll",
  "library",
  "engineering",
  "config",
  "report",
  "meeting",
  "clip",
  "research",
  "studio",
] as const;
export type Example = (typeof examples)[number];
export type Workspace = Example | "journal";
