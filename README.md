# Plinth website

[Website](https://plinthwrite.com) · [Documentation](https://docs.plinthwrite.com) · [Desktop releases](https://github.com/DEEIX-AI/plinth/releases)

Use Node 22.18.0 and pnpm 10.30.2. Install Chrome or Chromium for social images.

```sh
pnpm install --frozen-lockfile
pnpm run dev
PLINTH_RELEASE_SOURCE=local pnpm run verify
```

Edit articles in `content/docs/{en,zh}` and navigation in `src/lib/docs`. Keep the two languages aligned. Site translations live in `src/lib/messages`. Submit changes to main. Do not include personal files, service credentials or production configuration.

The static export goes to `out/`. The release workflow verifies the active desktop release and its commit against the upstream repository, checks the site before pushing and reconciles stable releases hourly. Retry with **Sync Plinth release** on main. Production services and deployment credentials are managed separately.

## Copyright

Publication does not grant an additional license to the website, documentation, artwork or trademarks. Third-party terms remain in effect. The browser editor is GPL-3.0-or-later. See [source and build instructions](public/wasm/SOURCE.txt), [license](public/wasm/LICENSE), [notices](public/wasm/NOTICE) and the bundled font and flag licenses.

## Production checks

Run **Verify stable distribution** on main or run `node scripts/check-production.mjs` with authenticated GitHub CLI and curl. The daily read-only check reports website, mirror, update feed and language package results separately. It reads the checksum manifest and checks direct mirror responses and sizes without downloading the installers. Native package signature verification stays in the desktop release workflow. The expected platform and locale counts track the current stable release policy.
