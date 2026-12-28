export const scenes = ["journal", "report", "engineering", "library", "studio"] as const;
export type Scene = (typeof scenes)[number];

// The other two clips saved little or grew after resizing. Keep their original streams.
export function hasCompactVideo(scene: Scene) {
  return scene === "journal" || scene === "report" || scene === "library";
}
