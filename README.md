# hegemony-sh.github.io

Project website for **[Hegemony](https://github.com/hegemony-sh/hegemony)** — a
proof-of-execution platform for deterministic, long-running infrastructure
workflows on Temporal.

Built with [VitePress](https://vitepress.dev/) and deployed to GitHub Pages at
**[hegemony.sh](https://hegemony.sh)**.

The site is localized in English (default, `/`) and Czech (`/cs/`).

## Local development

Requires Node.js 24.15+ (24.x), or 26+. CI uses Node.js 24.

```bash
npm install        # install dependencies
npm run docs:dev   # start the dev server (http://localhost:5173)
npm run docs:build # production build into .vitepress/dist
npm run docs:preview
npm run verify     # format/lint/typecheck/build + internal link checks
npm run test:e2e:smoke # browser smoke tests for custom interactive behavior
```

The platform documentation and the API reference are synced from a checkout
of the [Hegemony](https://github.com/hegemony-sh/hegemony) repository at
build time (deploys and pull requests always do this; see
`.github/workflows/deploy.yml`). A plain checkout of this repo builds and
verifies without them — pages render links into the synced trees only when
the artifacts exist. To preview or verify the full site locally, sync first:

```bash
npm run release:resolve                          # writes .vitepress/generated/release.json
node scripts/sync-platform-docs.mjs ../hegemony  # check out the resolved tag first
node scripts/sync-plugin-docs.mjs ../hegemony-step-plugins
```

`npm run test:unit` runs the release-resolution unit tests offline, against
captured metadata in `scripts/fixtures/release/`.

## Quality tooling

The site now includes a lightweight quality gate for local development and CI, which includes:

- `oxfmt` for formatting (`npm run format`, `npm run format:check`)
- `oxlint` for VitePress, Playwright, and local utility scripts (`npm run lint`)
- `stylelint` for theme CSS (`npm run lint:css`)
- `markdownlint-cli2` for docs and landing pages (`npm run lint:md`)
- `vue-tsc` for VitePress theme and config type-checking (`npm run typecheck`)
- an internal built-site link checker (`npm run linkcheck:internal`)
- Playwright smoke tests for custom website behavior (`npm run test:e2e:smoke`)
- `npm audit` as a CI dependency gate for moderate-or-worse advisories
  (`npm run audit`, `scripts/audit.mjs`); advisories with no patched release
  can be allowlisted there with a reason and an expiry date
- `npm run verify` to run the full gate plus a production build and link checks

If you use [Task](https://taskfile.dev/), the same workflow is also available
via `task fmt`, `task lint`, `task audit`, `task test`, and `task check`.

The repo uses npm `overrides` to keep dependencies on patched releases while
upstream still depends on an older vulnerable range: `vite` and `esbuild` for
the current `vitepress@1.6.x` toolchain, `katex` for `mermaid@11` and
`markdownlint` (through `micromark-extension-math`), and `smol-toml` for
`markdownlint-cli2`. Drop an override once upstream requires the patched
release.

## Contributing

- Sign off every commit (`git commit -s`) under the
  [Developer Certificate of Origin](https://developercertificate.org/); the DCO
  app checks every PR. See the platform's
  [CONTRIBUTING.md](https://github.com/hegemony-sh/hegemony/blob/main/CONTRIBUTING.md#licensing-and-dco).
- Run `npm run verify` before opening a PR.
- Run `npm run test:e2e:smoke` for changes touching `.vitepress/`, localized
  routing, navigation, or static assets.
- Keep English and Czech pages aligned when updating shared content, or note a
  deliberate translation follow-up in the PR.
- Use the PR and issue templates in `.github/` to capture screenshots,
  affected URLs, and verification details.

## Structure

| Path                   | Purpose                                 |
| ---------------------- | --------------------------------------- |
| `.github/`             | CI workflow, templates, Renovate        |
| `index.md`             | English landing page (default locale)   |
| `docs/`                | English documentation pages             |
| `cs/`                  | Czech landing page and docs             |
| `.vitepress/config.ts` | Site config, locales, nav, theme        |
| `.vitepress/theme/`    | Brand theme overrides                   |
| `e2e/`                 | Playwright smoke tests                  |
| `public/`              | Static assets (brand, favicon, `CNAME`) |
| `scripts/`             | Local utility checks                    |
| `Taskfile.yml`         | Local quality and verification tasks    |

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which audits
dependencies, runs quality checks, validates internal links, executes smoke E2E
tests, and then publishes the site to GitHub Pages. The custom domain is
configured via `public/CNAME`.

### Which release the documentation follows

The first step of every build, `scripts/resolve-release.mjs`, picks the
documented release from the platform's GitHub releases:

- The **latest stable release**: the highest plain `vX.Y.Z` tag that is
  neither a draft nor a prerelease. A later patch of an older line does not
  win by date.
- Its `hegemony-release.json` manifest names the **step plugins release**
  it pins; the plugin pages are synced from that commit. The API reference
  comes from the same platform tag as the documentation.
- The demo release with the same platform version (`v1.2.3` or
  `v1.2.3+demo.N`) and its demo-inventory release.

The build **fails** when there is no stable release or its manifest is
missing or invalid; it never falls back to `main`. A demo that has not
adopted the release yet is a warning. Each run's summary names the
resolved revisions. The data also feeds `/docs/releases` and
`/docs/compatibility`, and the banner on every documentation page.

Overrides, for previews only: the repository variables (or environment
variables, locally) `PLATFORM_REPO_REF` and `PLUGINS_REPO_REF` build from
another revision, labelled as a development build on every page;
`PLATFORM_REPO` and `PLUGINS_REPO` point at forks. Leave them unset for the
public site.

A new stable platform release redeploys the site at once when the platform's
release workflow sends the `platform-release` repository dispatch (it needs
the `WEBSITE_DISPATCH_TOKEN` secret there); the daily run catches it
otherwise.

A separate `/next/` channel for prereleases and `main` is not built: it
would double the build and the link checks. Use the override variables on a
fork or locally to preview unreleased documentation.

### The installer

The workflow also fetches the demo installer from the latest
[hegemony-sh/hegemony-demo](https://github.com/hegemony-sh/hegemony-demo)
release, verifies it against the release's `SHA256SUMS`, and publishes it at
`/install.sh` (and `/install`) — the installer is never committed to this repo.
A daily scheduled run keeps the published copy current.

If that download cannot work (no usable hegemony-demo release), every deploy
fails at that step. Setting the repository variable `INSTALLER_PUBLISH=off`
skips it, so the site deploys without `/install.sh`; delete the variable to
publish the installer again.

Brand assets in `public/brand/` are sourced from the Hegemony application
(`apps/ui/public/brand`).
