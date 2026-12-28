// The Wasm build uses the Ctrl keymap. Passing Meta as well would produce a
// Ctrl+Super chord. Keep recordings and the interactive editor on the same map.
export function editorKey(key: string, code: string, ctrl: boolean, meta: boolean) {
  if (meta && key === "ArrowDown") return { key: "End", code: "End", ctrl: true };
  if (meta && key === "ArrowUp") return { key: "Home", code: "Home", ctrl: true };
  return { key, code, ctrl: ctrl || meta };
}
