# Plinth website

[Website](https://plinthwrite.com) · [Documentation](https://plinthwrite.com/docs) · [Desktop releases](https://github.com/DEEIX-AI/plinth/releases)

Use Node 22.18.0 and pnpm 10.30.2. Install Chrome or Chromium for social images.

```sh
pnpm install --frozen-lockfile
pnpm run dev
PLINTH_RELEASE_SOURCE=local pnpm run verify
```

Edit articles in `content/docs/{en,zh}` and navigation in `src/lib/docs`. Keep the two languages aligned. Site translations live in `src/lib/messages`. Submit changes to main. Do not include personal files, service credentials or production configuration.

The static export goes to `out/`. The release workflow verifies the active desktop release and its commit against the upstream repository, checks the site before pushing and reconciles stable releases hourly. Retry with **Sync Plinth release** on main. Production services and deployment credentials are managed separately.

## Static deployment

Connect Workers Builds to `plinth-frontend` on `main` only. Disable preview builds and automatic dependency installation. Use Node 22.18.0, pnpm 10.30.2 and the repository root. Run `bash cloudflare/frontend/build.sh` to verify and package the site and `bash cloudflare/frontend/deploy.sh` to publish the verified revision. The GitHub check runs the same build with a dry run. Linux builds use the locked Chromium binary for social cards.

The static Worker has no public routes or runtime credentials. The production gateway serves it through a service binding. Keep deployment credentials outside the repository and restrict changes to trusted maintainers.

## Copyright

Publication does not grant an additional license to the website, documentation, artwork or trademarks. Third-party terms remain in effect. The browser editor is GPL-3.0-or-later. See [source and build instructions](public/wasm/SOURCE.txt), [license](public/wasm/LICENSE), [notices](public/wasm/NOTICE) and the bundled font and flag licenses.

## Production checks

The daily **Verify GitHub distribution** job on main checks the committed website version, GitHub installer manifest, update feeds and language packs. Hosted runners receive a Cloudflare bot challenge on production domains. For live website and R2 verification, run `node scripts/check-production.mjs` with authenticated GitHub CLI and curl. The full read-only check reports website, mirror, update feed and language package results separately. It reads the checksum manifest and checks direct mirror responses and sizes without downloading the installers. Native package signature verification stays in the desktop release workflow. The expected platform and locale counts track the current stable release policy.

### Release notes

The site uses the synced archive by default. To edit a release for the website, add its version and complete list to `content/notes.en.md` and `content/notes.zh-CN.md`. Group changes by task and explain what the user does and what happens. No release title is required. Use a leading Markdown blockquote for upgrade or privacy notices. Keep one item per original change. If counts differ, the site falls back to the upstream entry. Check the download page, `#releases` and `#v<version>` links with `PLINTH_RELEASE_SOURCE=local`.
