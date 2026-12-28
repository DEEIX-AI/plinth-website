export const categories = [
  ["writing", ["format", "focus", "tasks"]],
  ["library", ["open", "quote", "props"]],
  ["engineering", ["flow", "math", "code"]],
  ["reference", ["split", "sheet", "nodes"]],
  ["export", ["folder", "styles", "export"]],
] as const;

export type Tool = (typeof categories)[number][1][number];
