// SPDX-FileCopyrightText: 2026 Rexonix s.r.o.
// SPDX-FileContributor: Jakub Trávník <jakub.travnik@gmail.com>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Pure functions behind scripts/resolve-release.mjs: choosing the stable
// platform release, reading its manifest, matching the demo and its
// inventory, and building the data the compatibility and release pages
// render. No network and no file system here, so scripts/release-data.test.mjs
// can test every rule against fixed metadata.
//
// Sources of truth, none of them maintained by hand in this repository:
// - the platform's GitHub Releases (stable = not a draft, not a prerelease,
//   and a plain vX.Y.Z tag);
// - hegemony-release.json, the manifest each platform release attaches: the
//   plugin repository releases it was built and tested with, each package's
//   own version, the SDK versions and the image references;
// - the platform's pyproject.toml at that tag: which plugin packages the
//   images install and the version ranges the platform declares;
// - the demo's GitHub Releases and its platform.env at the matching tag: the
//   platform version it runs and the demo-inventory tag it uses.

export const PLATFORM_REPO = "hegemony-sh/hegemony";
export const DEMO_REPO = "hegemony-sh/hegemony-demo";
export const DEMO_INVENTORY_REPO = "hegemony-sh/hegemony-demo-inventory";
export const STEP_PLUGINS_REPO = "hegemony-sh/hegemony-step-plugins";
export const MANIFEST_ASSET = "hegemony-release.json";

// Plugin repositories that publish packages for Hegemony but that a platform
// release may not pin. Those the documented release does not pin are listed as
// independently available, with no compatibility statement.
export const UNPINNED_PLUGIN_REPOS = ["hegemony-sh/hegemony-audit-sink-plugins"];

const SEMVER =
  /^v?(?<major>0|[1-9]\d*)\.(?<minor>0|[1-9]\d*)\.(?<patch>0|[1-9]\d*)(?:-(?<pre>[0-9A-Za-z.-]+))?(?:\+(?<build>[0-9A-Za-z.-]+))?$/;

/** Parse a vX.Y.Z[-pre][+build] tag; null when it is not one. */
export function parseVersion(tag) {
  const match = typeof tag === "string" ? tag.match(SEMVER) : null;
  if (!match) return null;
  const { major, minor, patch, pre, build } = match.groups;
  return {
    major: Number(major),
    minor: Number(minor),
    patch: Number(patch),
    prerelease: pre ? pre.split(".") : [],
    build: build ?? "",
    core: `${major}.${minor}.${patch}`,
    version: `${major}.${minor}.${patch}${pre ? `-${pre}` : ""}`,
  };
}

function compareIdentifiers(a, b) {
  const aNumeric = /^\d+$/.test(a);
  const bNumeric = /^\d+$/.test(b);
  if (aNumeric && bNumeric) return Number(a) - Number(b);
  if (aNumeric) return -1;
  if (bNumeric) return 1;
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Semantic-version precedence of two tags (build metadata ignored). */
export function compareVersions(left, right) {
  const a = typeof left === "string" ? parseVersion(left) : left;
  const b = typeof right === "string" ? parseVersion(right) : right;
  if (!a || !b) throw new Error(`not a version: ${!a ? left : right}`);
  for (const key of ["major", "minor", "patch"]) {
    if (a[key] !== b[key]) return a[key] - b[key];
  }
  if (a.prerelease.length === 0 || b.prerelease.length === 0) {
    return b.prerelease.length - a.prerelease.length;
  }
  const length = Math.max(a.prerelease.length, b.prerelease.length);
  for (let index = 0; index < length; index += 1) {
    if (a.prerelease[index] === undefined) return -1;
    if (b.prerelease[index] === undefined) return 1;
    const order = compareIdentifiers(a.prerelease[index], b.prerelease[index]);
    if (order !== 0) return order;
  }
  return 0;
}

/**
 * A stable release: published (not a draft), not marked as a prerelease,
 * and tagged exactly vX.Y.Z: no prerelease part, no build metadata, no
 * missing "v". A release whose tag says "rc" but that someone forgot to mark
 * as a prerelease does not count either.
 */
export function isStableRelease(release) {
  if (!release || release.draft || release.prerelease) return false;
  const version = parseVersion(release.tag_name);
  return Boolean(version) && release.tag_name === `v${version.core}`;
}

/**
 * The newest stable release by version, not by date: a patch for an older
 * line published after a newer release must not replace it.
 */
export function latestStable(releases) {
  const stable = releases.filter(isStableRelease);
  if (stable.length === 0) return null;
  return stable.reduce((best, release) =>
    compareVersions(release.tag_name, best.tag_name) > 0 ? release : best,
  );
}

/** Published prereleases newer than the given stable version, newest first. */
export function prereleasesAfter(releases, stableTag) {
  return releases
    .filter((release) => !release.draft)
    .filter((release) => {
      const version = parseVersion(release.tag_name);
      return Boolean(version) && (release.prerelease || version.prerelease.length > 0);
    })
    .filter((release) => !stableTag || compareVersions(release.tag_name, stableTag) > 0)
    .toSorted((a, b) => compareVersions(b.tag_name, a.tag_name));
}

/** Stable releases, newest first, at most `limit`. */
export function recentStable(releases, limit) {
  return releases
    .filter(isStableRelease)
    .toSorted((a, b) => compareVersions(b.tag_name, a.tag_name))
    .slice(0, limit);
}

// Demo tags follow the platform release they run: v<platform>, or
// v<platform>+demo.<n> for a later demo-only fix.
const DEMO_TAG = /^v(?<platform>\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)(?:\+demo\.(?<n>[1-9]\d*))?$/;

/** The platform version a demo tag runs, and its demo-only fix number. */
export function parseDemoTag(tag) {
  const match = typeof tag === "string" ? tag.match(DEMO_TAG) : null;
  if (!match) return null;
  return { platform: match.groups.platform, fix: match.groups.n ? Number(match.groups.n) : 0 };
}

/** A stable demo release: published, not a prerelease, for a stable platform version. */
function isStableDemoRelease(release) {
  const tag = parseDemoTag(release?.tag_name);
  return Boolean(tag) && !release.draft && !release.prerelease && !tag.platform.includes("-");
}

function compareDemoTags(a, b) {
  const left = parseDemoTag(a);
  const right = parseDemoTag(b);
  return compareVersions(left.platform, right.platform) || left.fix - right.fix;
}

/** The newest stable demo release for a platform version, or null. */
export function matchDemoRelease(demoReleases, platformVersion) {
  const matching = demoReleases.filter(
    (release) =>
      isStableDemoRelease(release) && parseDemoTag(release.tag_name).platform === platformVersion,
  );
  if (matching.length === 0) return null;
  return matching.reduce((best, release) =>
    compareDemoTags(release.tag_name, best.tag_name) > 0 ? release : best,
  );
}

/**
 * The release /install.sh serves: the deploy copies GitHub's "latest"
 * release's installer, so this is that release when it is a stable demo
 * release, else null. Never the highest version: the two differ while an
 * older release holds the Latest mark.
 */
export function installerDemoRelease(latestRelease) {
  return isStableDemoRelease(latestRelease) ? latestRelease : null;
}

/** KEY=value lines (platform.env), quotes stripped; comments ignored. */
export function parseEnvFile(text) {
  const values = {};
  for (const line of String(text).split("\n")) {
    const match = line.match(/^([A-Z][A-Z0-9_]*)=(.*)$/);
    if (match) values[match[1]] = match[2].trim().replace(/^"(.*)"$/, "$1");
  }
  return values;
}

/**
 * The hegemony-* requirements a platform pyproject.toml declares, name ->
 * version range (the first declaration wins; the extras repeat them). Only
 * the dependency arrays are read: [project] dependencies and
 * [project.optional-dependencies].
 */
export function parsePlatformRequirements(pyproject) {
  const requirements = {};
  const text = String(pyproject);
  const sections = text.split(/^\[/m);
  for (const section of sections) {
    const header = section.slice(0, section.indexOf("]"));
    if (header !== "project" && header !== "project.optional-dependencies") continue;
    for (const match of section.matchAll(/"(hegemony-[a-z0-9-]+)\s*([^";]*)/g)) {
      const [, name, range] = match;
      if (!(name in requirements)) requirements[name] = range.trim();
    }
  }
  return requirements;
}

/**
 * The runtime dependency graph of a uv.lock: package name -> the names it
 * depends on. Only each package's own `dependencies` array is read; extras
 * and dev groups are left out, since installing a package does not pull them.
 */
export function parseLockDependencies(uvLock) {
  const graph = {};
  for (const block of String(uvLock)
    .split(/^\[\[package\]\]$/m)
    .slice(1)) {
    const body = block.split(/^\[/m)[0];
    const name = body.match(/^name = "([^"]+)"/m)?.[1];
    if (!name) continue;
    // One line (`dependencies = [{ name = "a" }]`) or one entry a line up
    // to a closing `]` of its own; an entry can hold `extra = ["x"]`.
    const deps =
      body.match(/^dependencies = \[(.*)\]$/m)?.[1] ??
      body.match(/^dependencies = \[$([\s\S]*?)^\]$/m)?.[1] ??
      "";
    graph[name] = [...deps.matchAll(/\{ name = "([^"]+)"/g)].map((match) => match[1]);
  }
  return graph;
}

/**
 * The packages the images install: each one the platform requires, and each
 * package those pull in through the lock file. Maps a package to null when
 * the platform requires it directly, or to the required package that pulls
 * it in.
 */
export function bundledPackages(requirements, lockGraph = {}) {
  const via = {};
  const queue = [];
  for (const name of Object.keys(requirements)) {
    via[name] = null;
    queue.push([name, name]);
  }
  while (queue.length > 0) {
    const [name, root] = queue.shift();
    for (const dependency of lockGraph[name] ?? []) {
      if (dependency in via) continue;
      via[dependency] = root;
      queue.push([dependency, root]);
    }
  }
  return via;
}

/** Fail loudly on a manifest that is not the shape the platform documents. */
export function validateManifest(manifest, expectedVersion) {
  const problems = [];
  if (!manifest || typeof manifest !== "object") {
    return [`${MANIFEST_ASSET} is not a JSON object`];
  }
  if (manifest.schema_version !== 1) {
    problems.push(`unsupported schema_version ${JSON.stringify(manifest.schema_version)}`);
  }
  if (manifest.platform?.version !== expectedVersion) {
    problems.push(
      `platform.version is ${JSON.stringify(manifest.platform?.version)}, expected ${expectedVersion}`,
    );
  }
  if (!manifest.sdks || typeof manifest.sdks !== "object") problems.push("sdks is missing");
  if (!Array.isArray(manifest.plugins)) {
    problems.push("plugins is missing");
  } else {
    for (const [index, plugin] of manifest.plugins.entries()) {
      if (!plugin?.repo || !plugin?.tag || !/^[0-9a-f]{40}$/.test(plugin?.commit ?? "")) {
        problems.push(`plugins[${index}] needs repo, tag and a 40-hex commit`);
      }
      if (!Array.isArray(plugin?.packages)) {
        problems.push(`plugins[${index}] (${plugin?.repo ?? "?"}) has no packages list`);
      } else {
        for (const [n, pkg] of plugin.packages.entries()) {
          if (
            typeof pkg?.name !== "string" ||
            !pkg.name ||
            typeof pkg?.version !== "string" ||
            !pkg.version
          ) {
            problems.push(`plugins[${index}].packages[${n}] needs a name and a version`);
          }
        }
      }
    }
  }
  return problems;
}

/** The pinned step-plugins release (tag and commit) of a manifest. */
export function stepPluginsPin(manifest) {
  const repoName = STEP_PLUGINS_REPO.split("/")[1];
  const entry = manifest.plugins.find((plugin) => plugin.repo === repoName);
  if (!entry) throw new Error(`${MANIFEST_ASSET} pins no ${repoName} release`);
  return { tag: entry.tag, commit: entry.commit };
}

const pypiUrl = (name, version) => `https://pypi.org/project/${name}/${version}/`;
const releaseUrl = (repo, tag) => `https://github.com/${repo}/releases/tag/${tag}`;

/**
 * The compatibility data for one stable platform release.
 *
 * - `pinned`: the plugin repository releases the platform release was built
 *   and tested with (from its manifest), each package at its own version.
 *   A package the platform requires is bundled in the images, and so is a
 *   package one of those depends on (from the lock file, when given); the
 *   others of the same release are optional and installed separately.
 * - `latest`: the newest stable release of each plugin repository. When it
 *   is newer than the pinned one it is independently available and untested
 *   with this platform release.
 */
export function buildCompatibility({
  manifest,
  requirements,
  lockGraph = null,
  owner = "hegemony-sh",
  latestPluginReleases = {},
}) {
  const requirementsKnown = requirements !== null && requirements !== undefined;
  const bundled = requirementsKnown ? bundledPackages(requirements, lockGraph ?? {}) : {};
  const sdkNames = new Set(Object.keys(manifest.sdks));
  const sdkOwner = {};
  const plugins = manifest.plugins.map((plugin) => {
    const repo = `${owner}/${plugin.repo}`;
    const latest = latestPluginReleases[repo] ?? null;
    const packages = plugin.packages.map((pkg) => ({
      name: pkg.name,
      version: pkg.version,
      pypi: pypiUrl(pkg.name, pkg.version),
      bundled: requirementsKnown ? pkg.name in bundled : null,
      via: bundled[pkg.name] ?? null,
      range: requirementsKnown ? (requirements[pkg.name] ?? null) : null,
    }));
    return {
      repo,
      tag: plugin.tag,
      commit: plugin.commit,
      release: releaseUrl(repo, plugin.tag),
      packages,
      latest: latest
        ? {
            tag: latest.tag_name,
            release: releaseUrl(repo, latest.tag_name),
            newer: compareVersions(latest.tag_name, plugin.tag) > 0,
          }
        : null,
    };
  });
  // Each SDK lives in the repository whose packages need it; the package
  // name says which one (hegemony-step-sdk -> hegemony-step-plugins).
  for (const name of sdkNames) {
    const family = name.replace(/^hegemony-/, "").replace(/-sdk$/, "");
    sdkOwner[name] = plugins.find((plugin) => plugin.repo.endsWith(`/hegemony-${family}-plugins`));
  }
  const sdks = [...sdkNames].toSorted().map((name) => ({
    name,
    version: manifest.sdks[name],
    pypi: pypiUrl(name, manifest.sdks[name]),
    repo: sdkOwner[name]?.repo ?? null,
    range: requirementsKnown ? (requirements[name] ?? null) : null,
  }));
  return { plugins, sdks, requirementsKnown };
}

/** Plugin repositories the documented release does not pin: listed, never vouched for. */
export function buildUnpinned(latestPluginReleases, pinnedRepos) {
  return UNPINNED_PLUGIN_REPOS.filter((repo) => !pinnedRepos.includes(repo)).map((repo) => {
    const latest = latestPluginReleases[repo] ?? null;
    return {
      repo,
      latest: latest ? { tag: latest.tag_name, release: releaseUrl(repo, latest.tag_name) } : null,
    };
  });
}

/** The short form of a release for the generated data. */
export function summarizeRelease(repo, release) {
  return release
    ? {
        tag: release.tag_name,
        version: parseVersion(release.tag_name)?.version ?? release.tag_name,
        published: release.published_at ?? null,
        release: release.html_url ?? releaseUrl(repo, release.tag_name),
      }
    : null;
}
