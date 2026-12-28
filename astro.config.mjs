import react from "@astrojs/react";
import { defineConfig } from "astro/config";
import { homePreloads } from "./scripts/home-preloads.mjs";

// Preserve the existing build environment without exposing any private Worker bindings.
const publicKeys = ["SITE_URL", "DOCS_URL", "ASSETS_URL", "DOWNLOAD_BASE_URL"];

export default defineConfig({
  output: "static",
  outDir: "./out",
  build: { format: "file" },
  trailingSlash: "never",
  integrations: [react(), homePreloads()],
  devToolbar: { enabled: false },
  vite: {
    define: Object.fromEntries(
      publicKeys.map((key) => {
        const name = "NEXT_PUBLIC_" + key;
        return ["process.env." + name, JSON.stringify(process.env[name] || "")];
      }),
    ),
  },
});
