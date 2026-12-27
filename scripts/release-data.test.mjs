// SPDX-FileCopyrightText: 2026 Rexonix s.r.o.
// SPDX-FileContributor: Jakub Trávník <jakub.travnik@gmail.com>
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// Tests for the stable release selection and the compatibility data
// (scripts/release-data.mjs, scripts/resolve-release.mjs). Run with
// `npm run test:unit`.
//
// scripts/fixtures/release/ holds real public metadata captured on
// 2026-12-13 (platform 1.0.3, demo 1.0.3, step plugins 0.59.2 pinned, 0.62.1
// newest): GitHub Releases lists trimmed to the fields the resolver reads,
// the hegemony-release.json manifest of v1.0.3, and the platform pyproject
// and demo platform.env at those tags. Each file is named after its URL, as
// `resolve-release.mjs --offline` reads it.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  buildCompatibility,
  buildUnpinned,
  compareVersions,
  isStableRelease,
  installerDemoRelease,
  latestStable,
  matchDemoRelease,
  parseDemoTag,
  parseEnvFile,
  parseLockDependencies,
  parsePlatformRequirements,
  parseVersion,
  prereleasesAfter,
  stepPluginsPin,
  validateManifest,
} from "./release-data.mjs";

const fixtures = fileURLToPath(new URL("./fixtures/release/", import.meta.url));
const resolver = fileURLToPath(new URL("./resolve-release.mjs", import.meta.url));
const fixture = (name) => readFileSync(join(fixtures, name), "utf8");
const fixtureJson = (name) => JSON.parse(fixture(name));

const PLATFORM_RELEASES = "api.github.com_repos_hegemony-sh_hegemony_releases_per_page_100_page_1";
const DEMO_RELEASES = "api.github.com_repos_hegemony-sh_hegemony-demo_releases_per_page_100_page_1";
const MANIFEST = "github.com_hegemony-sh_hegemony_releases_download_v1.0.3_hegemony-release.json";
const PYPROJECT = "raw.githubusercontent.com_hegemony-sh_hegemony_v1.0.3_pyproject.toml";
// The hegemony-* packages of the v1.0.3 uv.lock (name, version, source and
// runtime dependencies), trimmed from the full lock file.
const DEMO_LATEST = "api.github.com_repos_hegemony-sh_hegemony-demo_releases_latest";
const UV_LOCK = "raw.githubusercontent.com_hegemony-sh_hegemony_v1.0.3_uv.lock";

const release = (tag, extra = {}) => ({
  tag_name: tag,
  draft: false,
  prerelease: false,
  published_at: "2026-01-01T00:00:00Z",
  ...extra,
});

describe("versions", () => {
  test("parse plain, prerelease and build-metadata tags", () => {
    assert.equal(parseVersion("v1.0.3").version, "1.0.3");
    assert.deepEqual(parseVersion("v1.1.0-rc.1").prerelease, ["rc", "1"]);
    assert.equal(parseVersion("v1.0.1+demo.2").build, "demo.2");
    assert.equal(parseVersion("main"), null);
    assert.equal(parseVersion("v1.0"), null);
  });

  test("order by semantic-version precedence", () => {
    const sorted = ["v1.0.4-rc.2", "v1.0.3", "v1.0.4-rc.10", "v1.0.4", "v0.9.9", "v1.0.4-rc.1"]
      .toSorted(compareVersions)
      .join(" ");
    assert.equal(sorted, "v0.9.9 v1.0.3 v1.0.4-rc.1 v1.0.4-rc.2 v1.0.4-rc.10 v1.0.4");
    assert.equal(compareVersions("v1.0.1+demo.1", "v1.0.1"), 0);
  });
});

describe("stable release selection", () => {
  test("the real platform releases resolve to v1.0.3, not the newer candidates", () => {
    const releases = fixtureJson(PLATFORM_RELEASES);
    assert.ok(releases.some((item) => item.tag_name === "v1.1.0-rc.1"));
    assert.equal(latestStable(releases).tag_name, "v1.0.3");
  });

  test("drafts, marked prereleases and rc tags never count as stable", () => {
    assert.equal(isStableRelease(release("v2.0.0", { draft: true })), false);
    assert.equal(isStableRelease(release("v2.0.0", { prerelease: true })), false);
    // Tagged as a candidate but not marked as one: still not stable.
    assert.equal(isStableRelease(release("v2.0.0-rc.1")), false);
    assert.equal(isStableRelease(release("nightly")), false);
    assert.equal(isStableRelease(release("v2.0.0")), true);
    // Exactly vX.Y.Z: build metadata or a missing "v" is not the release tag.
    assert.equal(isStableRelease(release("v2.0.0+build.1")), false);
    assert.equal(isStableRelease(release("2.0.0")), false);
    const releases = [
      release("v1.0.3"),
      release("v2.0.0", { draft: true }),
      release("v2.0.0-rc.1"),
      release("v1.1.0", { prerelease: true }),
    ];
    assert.equal(latestStable(releases).tag_name, "v1.0.3");
  });

  test("a later patch to an older line does not replace the newest version", () => {
    const releases = [
      release("v2.0.0", { published_at: "2026-02-01T00:00:00Z" }),
      release("v1.4.5", { published_at: "2026-03-01T00:00:00Z" }),
    ];
    assert.equal(latestStable(releases).tag_name, "v2.0.0");
  });

  test("no stable release at all resolves to nothing, never to a branch", () => {
    assert.equal(latestStable([release("v1.0.0-rc.1", { prerelease: true })]), null);
    assert.equal(latestStable([]), null);
  });

  test("prereleases newer than the stable release, newest first", () => {
    const tags = prereleasesAfter(fixtureJson(PLATFORM_RELEASES), "v1.0.3").map(
      (item) => item.tag_name,
    );
    assert.deepEqual(tags, ["v1.1.0-rc.1", "v1.0.4-rc.2", "v1.0.4-rc.1"]);
    assert.ok(!tags.includes("v1.0.2-rc.1"), "a candidate older than stable is not listed");
  });
});

describe("demo matching", () => {
  test("demo tags name the platform release they run", () => {
    assert.deepEqual(parseDemoTag("v1.0.1+demo.2"), { platform: "1.0.1", fix: 2 });
    assert.deepEqual(parseDemoTag("v1.0.3"), { platform: "1.0.3", fix: 0 });
    assert.equal(parseDemoTag("v1.0.1+demo.0"), null);
  });

  test("the newest demo-only fix wins for a platform release", () => {
    const releases = fixtureJson(DEMO_RELEASES);
    assert.equal(matchDemoRelease(releases, "1.0.1").tag_name, "v1.0.1+demo.2");
    assert.equal(matchDemoRelease(releases, "1.0.3").tag_name, "v1.0.3");
    assert.equal(matchDemoRelease(releases, "9.9.9"), null);
  });

  test("a demo tag for a candidate is never a stable demo, marked or not", () => {
    const rc = { tag_name: "v2.0.0-rc.1", draft: false, prerelease: false };
    assert.equal(matchDemoRelease([rc], "2.0.0-rc.1"), null);
    assert.equal(installerDemoRelease(rc), null);
  });

  test("the installer is the release marked latest, not the highest version", () => {
    const marked = { tag_name: "v1.0.2+demo.1", draft: false, prerelease: false };
    assert.equal(installerDemoRelease(marked), marked);
    assert.equal(installerDemoRelease(null), null);
    assert.equal(installerDemoRelease({ ...marked, prerelease: true }), null);
  });

  test("platform.env values are read without a parser", () => {
    const values = parseEnvFile(
      fixture("raw.githubusercontent.com_hegemony-sh_hegemony-demo_v1.0.3_platform.env"),
    );
    assert.equal(values.HEGEMONY_PLATFORM_VERSION, "1.0.3");
    assert.equal(values.HEGEMONY_INVENTORY_REF, "v2026.11.09");
  });
});

describe("manifest and compatibility", () => {
  const manifest = fixtureJson(MANIFEST);
  const requirements = parsePlatformRequirements(fixture(PYPROJECT));

  test("the real v1.0.3 manifest is valid and pins step plugins v0.59.2", () => {
    assert.deepEqual(validateManifest(manifest, "1.0.3"), []);
    assert.deepEqual(stepPluginsPin(manifest), {
      tag: "v0.59.2",
      commit: "143f89c3c41830b06cadb0d4262169ad68c973ab",
    });
  });

  test("missing or mismatched manifest metadata is reported", () => {
    assert.match(validateManifest({ ...manifest, schema_version: 2 }, "1.0.3")[0], /schema/);
    const noVersion = structuredClone(manifest);
    noVersion.plugins[0].packages = [{}];
    assert.deepEqual(validateManifest(noVersion, "1.0.3"), [
      "plugins[0].packages[0] needs a name and a version",
    ]);
    assert.match(validateManifest(manifest, "1.0.4").join(), /expected 1\.0\.4/);
    const noPackages = structuredClone(manifest);
    delete noPackages.plugins[0].packages;
    assert.match(validateManifest(noPackages, "1.0.3").join(), /no packages list/);
    assert.match(validateManifest({ ...manifest, plugins: undefined }, "1.0.3").join(), /plugins/);
    assert.deepEqual(validateManifest(null, "1.0.3"), [
      "hegemony-release.json is not a JSON object",
    ]);
    assert.throws(() => stepPluginsPin({ ...manifest, plugins: [] }), /pins no hegemony-step/);
  });

  test("platform requirements come from the dependency arrays only", () => {
    assert.equal(requirements["hegemony-step-sdk"], ">=1.1.1,<1.2.0");
    assert.equal(requirements["hegemony-steps-ansible"], ">=0.59.2,<0.60.0");
    assert.equal(requirements["hegemony-inventory-git"], undefined);
  });

  test("package versions are their own, not the repository release version", () => {
    const data = buildCompatibility({ manifest, requirements });
    const step = data.plugins.find((plugin) => plugin.repo.endsWith("/hegemony-step-plugins"));
    assert.equal(step.tag, "v0.59.2");
    const sdk = data.sdks.find((item) => item.name === "hegemony-step-sdk");
    assert.equal(sdk.version, "1.1.1");
    assert.equal(sdk.repo, "hegemony-sh/hegemony-step-plugins");
    assert.equal(sdk.range, ">=1.1.1,<1.2.0");
    // A synthetic release whose packages carry different versions.
    const mixed = structuredClone(manifest);
    mixed.plugins[0].packages[0].version = "0.6.1";
    const inventory = buildCompatibility({ manifest: mixed, requirements }).plugins[0];
    assert.deepEqual(
      inventory.packages.map((pkg) => pkg.version),
      ["0.6.1", "0.6.3"],
    );
    assert.equal(
      inventory.packages[0].pypi,
      "https://pypi.org/project/hegemony-inventory-git/0.6.1/",
    );
  });

  test("the lock file gives each package its runtime dependencies only", () => {
    const graph = parseLockDependencies(fixture(UV_LOCK));
    assert.deepEqual(graph["hegemony-transport-netmiko"], [
      "hegemony-step-sdk",
      "hegemony-transport-support",
      "netmiko",
      "paramiko",
    ]);
    const synthetic = [
      "version = 1",
      "",
      "[[package]]",
      'name = "a"',
      'dependencies = [{ name = "b" }]',
      "",
      "[package.optional-dependencies]",
      'extra = [{ name = "c" }]',
      "",
      "[[package]]",
      'name = "b"',
      "dependencies = [",
      '    { name = "d", extra = ["x"] },',
      '    { name = "e" },',
      "]",
      "",
      "[[package]]",
      'name = "f"',
      "",
    ].join("\n");
    assert.deepEqual(parseLockDependencies(synthetic), { a: ["b"], b: ["d", "e"], f: [] });
  });

  test("bundled packages are the ones the platform requires; the rest are optional", () => {
    const lockGraph = parseLockDependencies(fixture(UV_LOCK));
    const data = buildCompatibility({ manifest, requirements, lockGraph });
    const packages = Object.fromEntries(
      data.plugins.flatMap((plugin) => plugin.packages).map((pkg) => [pkg.name, pkg]),
    );
    assert.equal(packages["hegemony-steps-ansible"].bundled, true);
    assert.equal(packages["hegemony-secret-vault"].bundled, true);
    assert.equal(packages["hegemony-inventory-git"].bundled, false);
    assert.equal(packages["hegemony-secret-1password"].bundled, false);
    assert.equal(packages["hegemony-steps-ansible"].via, null);
    // Not required by the platform, but a bundled package depends on it.
    assert.equal(packages["hegemony-transport-support"].bundled, true);
    assert.equal(packages["hegemony-transport-support"].via, "hegemony-transport-netmiko");
    assert.equal(packages["hegemony-transport-support"].range, null);
    assert.equal(packages["hegemony-transport-scrapli"].bundled, false);
    // Without the lock file only direct requirements count.
    const direct = buildCompatibility({ manifest, requirements }).plugins.flatMap(
      (plugin) => plugin.packages,
    );
    assert.equal(direct.find((pkg) => pkg.name === "hegemony-transport-support").bundled, false);
    // Unknown requirements say unknown rather than guessing.
    const unknown = buildCompatibility({ manifest, requirements: null });
    assert.equal(unknown.requirementsKnown, false);
    assert.equal(unknown.plugins[0].packages[0].bundled, null);
  });

  test("a newer plugin release is independently available, not compatible by default", () => {
    const latest = {
      "hegemony-sh/hegemony-step-plugins": release("v0.62.1"),
      "hegemony-sh/hegemony-notification-plugins": release("v0.3.5"),
    };
    const data = buildCompatibility({ manifest, requirements, latestPluginReleases: latest });
    const byRepo = Object.fromEntries(data.plugins.map((plugin) => [plugin.repo, plugin]));
    assert.equal(byRepo["hegemony-sh/hegemony-step-plugins"].latest.newer, true);
    assert.equal(byRepo["hegemony-sh/hegemony-notification-plugins"].latest.newer, false);
    assert.equal(byRepo["hegemony-sh/hegemony-secret-plugins"].latest, null);
  });

  test("unpinned plugin repositories carry no compatibility statement", () => {
    const latest = { "hegemony-sh/hegemony-audit-sink-plugins": release("v0.1.0") };
    const unpinned = buildUnpinned(latest, ["hegemony-sh/hegemony-step-plugins"]);
    assert.deepEqual(unpinned, [
      {
        repo: "hegemony-sh/hegemony-audit-sink-plugins",
        latest: {
          tag: "v0.1.0",
          release: "https://github.com/hegemony-sh/hegemony-audit-sink-plugins/releases/tag/v0.1.0",
        },
      },
    ]);
    // Once a release pins the repository, it is listed with the pinned ones only.
    assert.deepEqual(buildUnpinned(latest, ["hegemony-sh/hegemony-audit-sink-plugins"]), []);
  });
});

/** A file's text, or null when it does not exist. */
function readIfPresent(path) {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return null;
  }
}

describe("resolve-release.mjs end to end (offline)", () => {
  const work = mkdtempSync(join(tmpdir(), "resolve-release-"));
  after(() => rmSync(work, { recursive: true, force: true }));

  function run(fixtureDir, env = {}) {
    const output = join(work, `release-${Math.random().toString(36).slice(2)}.json`);
    const githubOutput = join(work, `github-output-${Math.random().toString(36).slice(2)}`);
    writeFileSync(githubOutput, "");
    const result = spawnSync(
      process.execPath,
      [resolver, "--offline", fixtureDir, "--output", output],
      {
        encoding: "utf8",
        env: {
          PATH: process.env.PATH,
          GITHUB_OUTPUT: githubOutput,
          ...env,
        },
      },
    );
    return {
      ...result,
      data: readIfPresent(output) && JSON.parse(readIfPresent(output)),
      outputs: readIfPresent(githubOutput),
    };
  }

  function variant(name, change) {
    const dir = join(work, name);
    cpSync(fixtures, dir, { recursive: true });
    change(dir);
    return dir;
  }

  test("the documentation follows the stable release and its pinned step plugins", () => {
    const result = run(fixtures);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(result.data.docs, {
      channel: "stable",
      version: "1.0.3",
      platform: {
        repo: "hegemony-sh/hegemony",
        ref: "v1.0.3",
        commit: "cea5352cab36a1c4c7119aca14d0a2fb74310f4a",
      },
      plugins: {
        repo: "hegemony-sh/hegemony-step-plugins",
        tag: "v0.59.2",
        ref: "143f89c3c41830b06cadb0d4262169ad68c973ab",
      },
    });
    assert.match(result.outputs, /^platform_ref=v1\.0\.3$/m);
    assert.match(result.outputs, /^plugins_ref=143f89c3c41830b06cadb0d4262169ad68c973ab$/m);
    assert.match(result.outputs, /^docs_version=1\.0\.3$/m);
    assert.equal(result.data.demo.match.tag, "v1.0.3");
    assert.equal(result.data.demo.match.inventory.tag, "v2026.11.09");
    assert.equal(result.data.demo.installer.platform, "1.0.3");
    assert.deepEqual(
      result.data.prereleases.map((item) => item.tag),
      ["v1.1.0-rc.1", "v1.0.4-rc.2", "v1.0.4-rc.1"],
    );
    assert.deepEqual(result.data.warnings, []);
    const support = result.data.compatibility.plugins
      .flatMap((plugin) => plugin.packages)
      .find((pkg) => pkg.name === "hegemony-transport-support");
    assert.deepEqual([support.bundled, support.via], [true, "hegemony-transport-netmiko"]);
  });

  test("a release without uv.lock warns and counts direct requirements only", () => {
    const dir = variant("no-lock", (path) => rmSync(join(path, UV_LOCK)));
    const result = run(dir);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.data.warnings.join(), /no uv\.lock at hegemony-sh\/hegemony@v1\.0\.3/);
  });

  test("only prereleases: it fails and never substitutes a branch", () => {
    const dir = variant("prerelease-only", (path) => {
      const file = join(path, PLATFORM_RELEASES);
      const releases = JSON.parse(readFileSync(file, "utf8"));
      for (const item of releases) item.prerelease = true;
      writeFileSync(file, JSON.stringify(releases));
    });
    const result = run(dir);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /has no stable release/);
    assert.equal(result.data, null);
    assert.equal(result.outputs, "");
  });

  test("a stable release without its manifest fails visibly", () => {
    const dir = variant("no-manifest", (path) => rmSync(join(path, MANIFEST)));
    const result = run(dir);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /could not download .*hegemony-release\.json/);
  });

  test("a demo that has not adopted the release yet is a warning, not a failure", () => {
    const dir = variant("no-demo", (path) => {
      const file = join(path, DEMO_RELEASES);
      const releases = JSON.parse(readFileSync(file, "utf8")).filter(
        (item) => item.tag_name !== "v1.0.3",
      );
      writeFileSync(file, JSON.stringify(releases));
      writeFileSync(
        join(path, DEMO_LATEST),
        JSON.stringify(releases.find((item) => item.tag_name === "v1.0.2")),
      );
    });
    const result = run(dir);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.data.demo.match, null);
    assert.equal(result.data.demo.installer.tag, "v1.0.2");
    assert.match(result.data.warnings.join(), /no stable release for platform 1\.0\.3/);
  });

  test("an explicit PLATFORM_REPO_REF builds a labelled development build", () => {
    const dir = variant("override", (path) => {
      writeFileSync(
        join(path, "raw.githubusercontent.com_hegemony-sh_hegemony_main_.github_plugin-pins.json"),
        JSON.stringify({
          "hegemony-step-plugins": {
            ref: "v0.61.0",
            commit: "715ff6b1e40e253ea2945a75c368835b03655652",
          },
        }),
      );
    });
    const result = run(dir, { PLATFORM_REPO_REF: "main" });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.data.docs.channel, "ref");
    assert.equal(result.data.docs.version, "development build (main)");
    assert.equal(result.data.docs.plugins.ref, "715ff6b1e40e253ea2945a75c368835b03655652");
    // The release pages still describe the stable release.
    assert.equal(result.data.stable.tag, "v1.0.3");
    assert.match(result.outputs, /^channel=ref$/m);
  });

  test("a PLUGINS_REPO_REF alone is a development build, not the stable release", () => {
    const result = run(fixtures, { PLUGINS_REPO_REF: "main" });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.data.docs.channel, "ref");
    assert.equal(result.data.docs.version, "development build (step plugins main)");
    assert.equal(result.data.docs.platform.ref, "v1.0.3");
    assert.deepEqual(
      { tag: result.data.docs.plugins.tag, ref: result.data.docs.plugins.ref },
      { tag: null, ref: "main" },
    );
    assert.match(result.outputs, /^plugins_ref=main$/m);
    assert.match(result.outputs, /^channel=ref$/m);
  });
});
