import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "plinth-frontend",
    compatibilityDate: "2026-12-16",
    workersDev: false,
    previewUrls: false,
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
  },
});
