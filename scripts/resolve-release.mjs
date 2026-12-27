// SPDX-FileCopyrightText: 2026 Rexonix s.r.o.
// SPDX-FileContributor: Jakub Trávník <jakub.travnik@gmail.com>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Decide which platform and step-plugin revisions the site documents, and
// write the release data the compatibility and release pages render.
//
// Usage: node scripts/resolve-release.mjs [--output <file>] [--offline <dir>]
//
// By default the documentation follows the current stable platform release:
// the newest GitHub Release of the platform repository that is not a draft
// and not a prerelease. The step-plugin documentation follows the
// step-plugins release that platform release pins (its hegemony-release.json
// manifest), and the API reference comes from the same platform tag as the
// documentation. Nothing here falls back to a branch: when the stable
// release, its manifest or its step-plugins pin cannot be resolved, the
// script exits non-zero and says why.
//
// Overrides (repository variables in the deploy workflow):
// - PLATFORM_REPO       owner/name of the platform repository.
// - PLATFORM_REPO_REF   build the docs from this ref (a branch, tag or SHA)
//                       instead of the stable release. The pages then say
//                       which ref they show, as a development build. The step
//                       plugins follow that ref's .github/plugin-pins.json.
// - PLUGINS_REPO        owner/name of the step-plugins repository.
// - PLUGINS_REPO_REF    use this step-plugins ref instead of the pinned one, also
//                       labelled as a development build.
//
// Outputs:
// - .vitepress/generated/release.json (or --output): what the docs were built
//   from, the stable release, prereleases, the matching demo and its
//   inventory, and the compatibility data. Git-ignored, like the other
//   generated trees.
// - $GITHUB_OUTPUT, when set: platform_repo, platform_ref, plugins_repo,
//   plugins_ref, docs_version, channel, for the checkout steps.
//
// GITHUB_TOKEN, when set, is sent to api.github.com only (the rate limit for
// anonymous calls is low); every repository read here is public.
//
// --offline <dir> reads the same documents from files instead of the network
// (tests and local previews without a token).

import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEMO_INVENTORY_REPO,
  DEMO_REPO,
  MANIFEST_ASSET,
  PLATFORM_REPO,
  STEP_PLUGINS_REPO,
  UNPINNED_PLUGIN_REPOS,
  buildCompatibility,
  buildUnpinned,
  isStableRelease,
  installerDemoRelease,
  latestStable,
  matchDemoRelease,
  parseEnvFile,
  parseLockDependencies,
  parsePlatformRequirements,
  prereleasesAfter,
  recentStable,
  stepPluginsPin,
  summarizeRelease,
  validateManifest,
} from "./release-data.mjs";

const siteRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const args = process.argv.slice(2);
const optionValue = (name) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
};
const outputPath = resolve(
  optionValue("--output") ?? join(siteRoot, ".vitepress", "generated", "release.json"),
);
const offlineDir = optionValue("--offline") ? resolve(optionValue("--offline")) : null;

const platformRepo = process.env.PLATFORM_REPO || PLATFORM_REPO;
const platformRefOverride = process.env.PLATFORM_REPO_REF || "";
const pluginsRepo = process.env.PLUGINS_REPO || STEP_PLUGINS_REPO;
const pluginsRefOverride = process.env.PLUGINS_REPO_REF || "";
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
const owner = platformRepo.split("/")[0];

const warnings = [];
function warn(message) {
  warnings.push(message);
  console.warn(process.env.GITHUB_ACTIONS ? `::warning::${message}` : `warning: ${message}`);
}
function fail(message) {
  console.error(process.env.GITHUB_ACTIONS ? `::error::${message}` : `error: ${message}`);
  process.exit(1);
}

// --- Fetching ------------------------------------------------------------------

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/** GET with bounded retries on network errors, 429 and 5xx; null on 404. */
async function get(url, { json = true } = {}) {
  if (offlineDir) return readOffline(url, json);
  const headers = {};
  if (json) headers.Accept = "application/vnd.github+json";
  if (token && new URL(url).hostname === "api.github.com") {
    headers.Authorization = `Bearer ${token}`;
  }
  let lastError = "";
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      // oxlint-disable-next-line no-await-in-loop -- retries are sequential by design
      const response = await fetch(url, { headers, redirect: "follow" });
      if (response.status === 404) return null;
      if (response.ok) return json ? response.json() : response.text();
      lastError = `HTTP ${response.status}`;
      if (response.status !== 429 && response.status < 500) break;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    // oxlint-disable-next-line no-await-in-loop -- retries are sequential by design
    if (attempt < 4) await sleep(1000 * 2 ** (attempt - 1));
  }
  throw new Error(`GET ${url} failed: ${lastError}`);
}

// Offline documents are named after the URL: every character outside
// [A-Za-z0-9.-] becomes "_" (see scripts/fixtures/release/).
function readOffline(url, json) {
  const name = url.replace(/^https:\/\//, "").replace(/[^A-Za-z0-9.-]/g, "_");
  const path = join(offlineDir, name);
  if (!existsSync(path)) return null;
  const text = readFileSync(path, "utf8");
  return json ? JSON.parse(text) : text;
}

const api = (path) => `https://api.github.com/${path}`;
const raw = (repo, ref, path) => `https://raw.githubusercontent.com/${repo}/${ref}/${path}`;

/** Every release of a repository (ten pages of 100 at most). */
async function releasesOf(repo) {
  const releases = [];
  for (let page = 1; page <= 10; page += 1) {
    // oxlint-disable-next-line no-await-in-loop -- pages are read in order until a short one
    const batch = await get(api(`repos/${repo}/releases?per_page=100&page=${page}`));
    if (batch === null) throw new Error(`repository ${repo} not found`);
    releases.push(...batch);
    if (batch.length < 100) break;
  }
  return releases;
}

async function commitOfTag(repo, tag) {
  const ref = await get(api(`repos/${repo}/git/ref/tags/${encodeURIComponent(tag)}`));
  if (!ref) return null;
  if (ref.object.type === "commit") return ref.object.sha;
  const annotated = await get(api(`repos/${repo}/git/tags/${ref.object.sha}`));
  return annotated?.object?.sha ?? null;
}

// --- Resolution ----------------------------------------------------------------

async function resolveStable() {
  const releases = await releasesOf(platformRepo);
  const stable = latestStable(releases);
  if (!stable) {
    return { releases, stable: null };
  }
  const asset = (stable.assets ?? []).find((item) => item.name === MANIFEST_ASSET);
  if (!asset) {
    throw new Error(
      `the stable release ${stable.tag_name} of ${platformRepo} has no ${MANIFEST_ASSET} asset`,
    );
  }
  const manifest = await get(asset.browser_download_url);
  if (!manifest) throw new Error(`could not download ${asset.browser_download_url}`);
  const version = stable.tag_name.replace(/^v/, "");
  const problems = validateManifest(manifest, version);
  if (problems.length > 0) {
    throw new Error(`${MANIFEST_ASSET} of ${stable.tag_name}: ${problems.join("; ")}`);
  }
  const commit = await commitOfTag(platformRepo, stable.tag_name);
  if (!commit) throw new Error(`tag ${stable.tag_name} of ${platformRepo} does not resolve`);
  return { releases, stable, manifest, version, commit };
}

async function resolveDemo(platformVersion) {
  const releases = await releasesOf(DEMO_REPO);
  // What /install.sh serves: the deploy copies the "latest" release's file.
  const installer = installerDemoRelease(await get(api(`repos/${DEMO_REPO}/releases/latest`)));
  if (!installer) warn(`${DEMO_REPO} has no stable release marked latest`);
  const match = platformVersion ? matchDemoRelease(releases, platformVersion) : null;
  let inventory = null;
  if (match) {
    const env = await get(raw(DEMO_REPO, match.tag_name, "platform.env"), { json: false });
    const values = env ? parseEnvFile(env) : {};
    if (values.HEGEMONY_PLATFORM_VERSION !== platformVersion) {
      warn(
        `${DEMO_REPO} ${match.tag_name} pins platform ${values.HEGEMONY_PLATFORM_VERSION ?? "?"}, ` +
          `not ${platformVersion}`,
      );
    }
    const inventoryTag = values.HEGEMONY_INVENTORY_REF ?? null;
    if (inventoryTag) {
      const release = await get(
        api(`repos/${DEMO_INVENTORY_REPO}/releases/tags/${encodeURIComponent(inventoryTag)}`),
      );
      if (!release) warn(`${DEMO_INVENTORY_REPO} has no release ${inventoryTag}`);
      inventory = {
        tag: inventoryTag,
        release: `https://github.com/${DEMO_INVENTORY_REPO}/releases/tag/${inventoryTag}`,
        published: release?.published_at ?? null,
      };
    } else {
      warn(`${DEMO_REPO} ${match.tag_name} names no HEGEMONY_INVENTORY_REF`);
    }
  } else if (platformVersion) {
    warn(`${DEMO_REPO} has no stable release for platform ${platformVersion} yet`);
  }
  const installerVersion = installer
    ? parseEnvFile(
        (await get(raw(DEMO_REPO, installer.tag_name, "platform.env"), { json: false })) ?? "",
      ).HEGEMONY_PLATFORM_VERSION
    : null;
  return {
    match: match ? { ...summarizeRelease(DEMO_REPO, match), inventory } : null,
    installer: installer
      ? { ...summarizeRelease(DEMO_REPO, installer), platform: installerVersion ?? null }
      : null,
  };
}

// The plugin repositories release often and keep no maintenance lines, so
// GitHub's own "latest" (the newest release that is neither a draft nor a
// prerelease) is their newest version; one call instead of paging through
// hundreds of releases. A tag that is not a stable vX.Y.Z is ignored.
async function latestReleasesOf(repos) {
  const entries = await Promise.all(
    repos.map(async (repo) => {
      try {
        const release = await get(api(`repos/${repo}/releases/latest`));
        if (!isStableRelease(release)) {
          warn(`${repo} has no stable release`);
          return [repo, null];
        }
        return [repo, release];
      } catch (error) {
        warn(`could not list the releases of ${repo}: ${error.message}`);
        return [repo, null];
      }
    }),
  );
  return Object.fromEntries(entries);
}

async function main() {
  let stableInfo;
  try {
    stableInfo = await resolveStable();
  } catch (error) {
    if (!platformRefOverride) fail(`cannot resolve the stable platform release: ${error.message}`);
    warn(`cannot resolve the stable platform release: ${error.message}`);
    stableInfo = { releases: [], stable: null };
  }
  const { releases, stable, manifest, version, commit } = stableInfo;
  if (!stable && !platformRefOverride) {
    fail(
      `${platformRepo} has no stable release (only drafts or prereleases); ` +
        "set PLATFORM_REPO_REF to build the documentation from a named ref instead",
    );
  }

  // What the documentation is built from.
  let docs;
  if (platformRefOverride) {
    const pinsText = await get(raw(platformRepo, platformRefOverride, ".github/plugin-pins.json"), {
      json: false,
    });
    const pins = pinsText ? JSON.parse(pinsText) : null;
    const pin = pins?.[pluginsRepo.split("/")[1]] ?? null;
    if (!pin && !pluginsRefOverride) {
      fail(
        `${platformRepo}@${platformRefOverride} pins no ${pluginsRepo.split("/")[1]} revision ` +
          "(.github/plugin-pins.json); set PLUGINS_REPO_REF",
      );
    }
    docs = {
      channel: "ref",
      version: `development build (${platformRefOverride})`,
      platform: { repo: platformRepo, ref: platformRefOverride, commit: null },
      // An overridden plugins ref is not the pinned tag: name no tag.
      plugins: {
        repo: pluginsRepo,
        tag: pluginsRefOverride ? null : (pin?.ref ?? null),
        ref: pluginsRefOverride || pin.commit,
      },
    };
  } else if (pluginsRefOverride) {
    // The stable platform docs with other step plugins: a development
    // build too, so no page calls these plugins the stable release's.
    docs = {
      channel: "ref",
      version: `development build (step plugins ${pluginsRefOverride})`,
      platform: { repo: platformRepo, ref: stable.tag_name, commit },
      plugins: { repo: pluginsRepo, tag: null, ref: pluginsRefOverride },
    };
  } else {
    const pin = stepPluginsPin(manifest);
    docs = {
      channel: "stable",
      version,
      platform: { repo: platformRepo, ref: stable.tag_name, commit },
      plugins: { repo: pluginsRepo, tag: pin.tag, ref: pin.commit },
    };
  }
  if (pluginsRefOverride) {
    warn(`PLUGINS_REPO_REF=${pluginsRefOverride} overrides the pinned step-plugins revision`);
  }

  const data = {
    schema: 1,
    generated: new Date().toISOString(),
    docs,
    stable: null,
    prereleases: [],
    recent: [],
    demo: { match: null, installer: null },
    compatibility: null,
    unpinned: [],
    warnings,
  };

  if (stable) {
    let requirements = null;
    const pyproject = await get(raw(platformRepo, stable.tag_name, "pyproject.toml"), {
      json: false,
    });
    if (pyproject) {
      requirements = parsePlatformRequirements(pyproject);
    } else {
      warn(`no pyproject.toml at ${platformRepo}@${stable.tag_name}: bundled packages unknown`);
    }
    let lockGraph = null;
    const uvLock = await get(raw(platformRepo, stable.tag_name, "uv.lock"), { json: false });
    if (uvLock) {
      lockGraph = parseLockDependencies(uvLock);
    } else if (requirements) {
      warn(
        `no uv.lock at ${platformRepo}@${stable.tag_name}: only direct requirements count as bundled`,
      );
    }
    const pinnedRepos = manifest.plugins.map((plugin) => `${owner}/${plugin.repo}`);
    const latest = await latestReleasesOf([...pinnedRepos, ...UNPINNED_PLUGIN_REPOS]);
    data.stable = {
      ...summarizeRelease(platformRepo, stable),
      commit,
      images: manifest.platform.images ?? {},
    };
    data.prereleases = prereleasesAfter(releases, stable.tag_name)
      .slice(0, 5)
      .map((release) => summarizeRelease(platformRepo, release));
    data.recent = recentStable(releases, 5).map((release) =>
      summarizeRelease(platformRepo, release),
    );
    data.compatibility = buildCompatibility({
      manifest,
      requirements,
      lockGraph,
      owner,
      latestPluginReleases: latest,
    });
    data.unpinned = buildUnpinned(latest, pinnedRepos);
    data.demo = await resolveDemo(version);
  }

  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, `${JSON.stringify(data, null, 2)}\n`);
  console.log(
    `docs: ${docs.channel} ${docs.version} - platform ${docs.platform.repo}@${docs.platform.ref}, ` +
      `step plugins ${docs.plugins.repo}@${docs.plugins.tag ?? docs.plugins.ref}`,
  );
  if (data.demo.match) {
    console.log(
      `demo: ${data.demo.match.tag}, inventory ${data.demo.match.inventory?.tag ?? "unknown"}`,
    );
  }
  console.log(`release data: ${outputPath}`);

  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      [
        `platform_repo=${docs.platform.repo}`,
        `platform_ref=${docs.platform.ref}`,
        `plugins_repo=${docs.plugins.repo}`,
        `plugins_ref=${docs.plugins.ref}`,
        `docs_version=${docs.version}`,
        `channel=${docs.channel}`,
        "",
      ].join("\n"),
    );
  }
}

main().catch((error) => fail(error instanceof Error ? error.message : String(error)));
