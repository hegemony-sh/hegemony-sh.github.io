import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import type { ReleaseData } from "../.vitepress/theme/release-data";

// The release data scripts/resolve-release.mjs writes. The deploy workflow
// resolves it before these tests run; a plain local checkout without it
// checks only the pages' fallback text.
const dataPath = resolve(".vitepress/generated/release.json");
const data: ReleaseData | null = existsSync(dataPath)
  ? JSON.parse(readFileSync(dataPath, "utf8"))
  : null;

/** Skip the test when a part of the release data is missing; else return it. */
function need<T>(value: T | null | undefined, why: string): T {
  test.skip(value == null, why);
  return value as T;
}

test.describe("Release data @smoke", () => {
  test("the start pages exist in both languages", async ({ page }) => {
    await page.goto("/docs/getting-started");
    await expect(page.getByRole("heading", { level: 1, name: "Choose your path" })).toBeVisible();
    await expect(page.getByRole("link", { name: "A self-hosted evaluation" })).toBeVisible();

    await page.goto("/cs/docs/getting-started");
    await expect(page.getByRole("heading", { level: 1, name: "Vyberte si cestu" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Vlastní zkušební instalace" })).toBeVisible();
  });

  test("without release data the pages say so instead of inventing versions", async ({ page }) => {
    test.skip(data !== null, "this build has release data");
    await page.goto("/docs/releases");
    await expect(page.getByTestId("release-channels")).toContainText(
      "This build has no release data",
    );
    await page.goto("/cs/docs/compatibility");
    await expect(page.getByTestId("compatibility-matrix")).toContainText("Údaje o kompatibilitě");
  });

  test("documentation pages name the release they document", async ({ page }) => {
    const { docs } = need(data, "no release data in this build");
    await page.goto("/docs/");
    const banner = page.getByTestId("docs-version-banner");
    await expect(banner).toBeVisible();
    if (docs.channel === "stable") {
      await expect(banner).toContainText(`Documentation for Hegemony ${docs.version}`);
    } else {
      await expect(banner).toContainText("Development build");
    }
    await expect(banner.getByRole("link", { name: "Releases and compatibility" })).toHaveAttribute(
      "href",
      "/docs/releases",
    );

    await page.goto("/cs/docs/");
    await expect(page.getByTestId("docs-version-banner")).toContainText(
      docs.channel === "stable" ? `Hegemony ${docs.version}` : "Vývojové sestavení",
    );
  });

  test("the releases page shows the stable release and the prereleases", async ({ page }) => {
    const stable = need(data?.stable, "no stable release data in this build");
    const { prereleases, demo } = data as ReleaseData;
    await page.goto("/docs/releases");
    const channels = page.getByTestId("release-channels");
    await expect(channels).toContainText(`Hegemony ${stable.version}`);
    await Promise.all(
      prereleases.map((prerelease) =>
        expect(channels.getByRole("link", { name: prerelease.version })).toBeVisible(),
      ),
    );
    if (demo.match) {
      await expect(channels).toContainText(`hegemony-demo ${demo.match.tag}`);
    }

    await page.goto("/cs/docs/releases");
    await expect(page.getByTestId("release-channels")).toContainText("Doporučené stabilní vydání");
  });

  test("the compatibility page lists every pinned plugin release", async ({ page }) => {
    const compatibility = need(data?.compatibility, "no compatibility data in this build");
    await page.goto("/docs/compatibility");
    const matrix = page.getByTestId("compatibility-matrix");
    await Promise.all([
      ...compatibility.plugins.flatMap((plugin) => [
        expect(matrix.getByRole("heading", { name: plugin.repo.split("/").pop() })).toBeVisible(),
        // By URL: two plugin repositories can release the same tag.
        expect(matrix.locator(`a[href="${plugin.release}"]`)).toContainText(plugin.tag),
      ]),
      ...compatibility.sdks.map((sdk) =>
        expect(matrix.getByRole("link", { name: sdk.name })).toBeVisible(),
      ),
    ]);
    // A package pulled in by a bundled one says which.
    const transitive = compatibility.plugins
      .flatMap((plugin) => plugin.packages)
      .find((pkg) => pkg.via);
    if (transitive) {
      await expect(matrix).toContainText(`as a dependency of ${transitive.via}`);
    }

    await page.goto("/cs/docs/compatibility");
    await expect(page.getByTestId("compatibility-matrix")).toContainText("Připnuté vydání");
  });
});
