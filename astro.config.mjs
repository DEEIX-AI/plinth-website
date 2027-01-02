import react from "@astrojs/react";
import { defineConfig } from "astro/config";
import { homePreloads } from "./scripts/home-preloads.mjs";

// Preserve the existing build environment without exposing any private Worker bindings.
const publicKeys = ["SITE_URL", "ASSETS_URL", "DOWNLOAD_BASE_URL"];

export default defineConfig({
  output: "static",
  outDir: "./out",
  build: { format: "file" },
  trailingSlash: "never",
  integrations: [react(), homePreloads()],
  devToolbar: { enabled: false },
  vite: {
    // Handle legacy URLs before Astro strips the query from prerendered routes.
    plugins: [{
      name: "plinth-local-release-redirects",
      apply: "serve",
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const url = new URL(req.url, "http://localhost");
          const match = /^\/(?:(\w[\w-]*)\/)?(?:changelog|releases(?:\/v?(\d+\.\d+\.\d+(?:-(?:alpha|beta|rc)\.\d+)?))?)\/?$/.exec(url.pathname);
          if (!match) return next();
          const { languageForSlug, localizedPath } = await server.ssrLoadModule("/src/lib/languages.ts");
          const locale = languageForSlug(match[1] || "");
          if (!locale && match[1] !== "en") return next();
          const hash = match[2] ? "#v" + match[2] : "#releases";
          res.writeHead(302, { Location: localizedPath(locale ?? "en", "/downloads") + url.search + hash });
          res.end();
        });
      },
    }],
    define: Object.fromEntries(
      publicKeys.map((key) => {
        const name = "NEXT_PUBLIC_" + key;
        return ["process.env." + name, JSON.stringify(process.env[name] || "")];
      }),
    ),
  },
});
