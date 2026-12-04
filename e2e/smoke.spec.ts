import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const STORAGE_KEY = "hegemony:preferred-language";

function mockCzechBrowser(page: Page) {
  return page.addInitScript(() => {
    Object.defineProperty(window.navigator, "languages", {
      configurable: true,
      get: () => ["cs-CZ", "en-US"],
    });
    Object.defineProperty(window.navigator, "language", {
      configurable: true,
      get: () => "cs-CZ",
    });
  });
}

test.describe("Website smoke @smoke", () => {
  test("homepage loads with main calls to action", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("link", { name: "Docs" })).toBeVisible();
    await expect(page.getByRole("link", { name: "View on GitHub" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Run the full demo locally" })).toBeVisible();
    await expect(page.getByText("Open source project. Sponsored by Rexonix.")).toBeVisible();
  });

  test("preferred-language banner appears for Czech browsers on the English homepage", async ({
    page,
  }) => {
    await mockCzechBrowser(page);

    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Preferujete češtinu?" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Přejít do češtiny" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Zůstat v angličtině" })).toBeVisible();
  });

  test("staying in English stores the preference and suppresses the banner on reload", async ({
    page,
  }) => {
    await mockCzechBrowser(page);

    await page.goto("/");
    await page.getByRole("button", { name: "Zůstat v angličtině" }).click();

    await expect(page.getByRole("heading", { name: "Preferujete češtinu?" })).toHaveCount(0);
    expect(
      await page.evaluate((storageKey) => window.localStorage.getItem(storageKey), STORAGE_KEY),
    ).toBe("en");

    await page.reload();
    await expect(page.getByRole("heading", { name: "Preferujete češtinu?" })).toHaveCount(0);
  });

  test("Czech URLs into English-only docs explain themselves", async ({ page }) => {
    // The language switcher offers Czech on every page, but the platform
    // docs exist only in English - the not-found view must say so in Czech
    // and hand over the English link instead of a bare 404.
    await page.goto("/cs/docs/platform/");

    await expect(
      page.getByRole("heading", { name: "Tato stránka je k dispozici pouze v angličtině" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Otevřít anglickou verzi" })).toHaveAttribute(
      "href",
      "/docs/platform/",
    );
  });

  test("screenshots open in a popup and close again", async ({ page }) => {
    await page.goto("/");

    const shot = page.locator(".shot a").first();
    await shot.scrollIntoViewIfNeeded();
    await shot.click();

    const dialog = page.locator("dialog.image-lightbox");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("img")).toHaveAttribute("src", /\/screenshots\/.+\.webp$/);
    // The dialog is named after the screenshot it shows.
    const alt = await shot.locator("img").getAttribute("alt");
    await expect(dialog).toHaveAttribute("aria-label", alt ?? "");
    // The page did not navigate to the image.
    await expect(page).toHaveURL(/\/$/);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await shot.click();
    await expect(dialog).toBeVisible();
    await page.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();
  });

  test("the demo install recording plays under the install command when it is published", async ({
    page,
  }) => {
    // The deploy serves /install.cast from hegemony-demo's E2E run; mock it.
    const cast = [
      JSON.stringify({ version: 2, width: 80, height: 24, title: "Hegemony demo installation" }),
      JSON.stringify([0.1, "o", "$ curl -fsSL https://hegemony.sh/install.sh | sh\r\n"]),
      JSON.stringify([0.5, "o", "Hegemony demo installer\r\n"]),
      // Long waits (each cut to 2 s on the player's timeline) put the question
      // at 6.5 s, after the fallback cover at 3 s.
      JSON.stringify([20.5, "o", "[1/12] Checking this machine ...\r\n"]),
      JSON.stringify([40.5, "o", "The plan\r\n"]),
      JSON.stringify([60.5, "o", "Go ahead? [Y/n] "]),
      JSON.stringify([61.5, "o", "y\r\n[2/12] Getting the demo\r\n"]),
    ].join("\n");
    await page.route("**/install.cast", (route) =>
      route.fulfill({ status: 200, contentType: "application/x-asciicast", body: cast }),
    );
    await page.goto("/");

    const recording = page.getByRole("figure", { name: "Terminal recording of the demo install" });
    await expect(recording).toBeVisible();
    await expect(recording.locator(".ap-player")).toBeVisible();
    // Before playback the cover shows the plan's question, not what follows.
    await expect(recording.locator(".ap-player")).toContainText("Go ahead? [Y/n]");
    await expect(recording.locator(".ap-player")).not.toContainText("[2/12]");
    await expect(
      recording.getByText("A real install, recorded by the demo's release check."),
    ).toBeVisible();
  });

  test("without a published recording the home page shows no player", async ({ page }) => {
    await page.route("**/install.cast", (route) => route.fulfill({ status: 404, body: "" }));
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Run the full demo locally" })).toBeVisible();
    await expect(page.locator(".install-recording")).toBeHidden();
    await expect(page.locator(".ap-player")).toHaveCount(0);
  });

  test("stored Czech preference redirects the visitor to the Czech locale", async ({ page }) => {
    await page.addInitScript((storageKey) => {
      window.localStorage.setItem(storageKey, "cs");
    }, STORAGE_KEY);

    await page.goto("/");

    await page.waitForURL("**/cs/");
    await expect(page.getByRole("link", { name: "Dokumentace" })).toBeVisible();
    await expect(page.getByText("Deterministické workflow pro infrastrukturu")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Spusťte si celé demo lokálně" })).toBeVisible();
  });

  test("footer links lead to the imprint and privacy pages in both languages", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("contentinfo").getByRole("link", { name: "Imprint" }).click();
    await expect(page.getByRole("heading", { name: "Imprint", level: 1 })).toBeVisible();
    await expect(page.getByText("Company ID (IČO): 04493982")).toBeVisible();

    await page.goto("/");
    await page.getByRole("contentinfo").getByRole("link", { name: "Privacy" }).click();
    await expect(page.getByRole("heading", { name: "Privacy Policy", level: 1 })).toBeVisible();

    await page.goto("/cs/");
    await page.getByRole("contentinfo").getByRole("link", { name: "Provozovatel webu" }).click();
    await expect(page.getByRole("heading", { name: "Provozovatel webu", level: 1 })).toBeVisible();

    await page.goto("/cs/");
    await page
      .getByRole("contentinfo")
      .getByRole("link", { name: "Ochrana osobních údajů" })
      .click();
    await expect(
      page.getByRole("heading", { name: "Ochrana osobních údajů", level: 1 }),
    ).toBeVisible();

    // Sidebar pages hide the footer; the links sit below the content there.
    await page.goto("/docs/");
    await page
      .getByRole("navigation", { name: "Legal" })
      .getByRole("link", { name: "Imprint" })
      .click();
    await expect(page.getByRole("heading", { name: "Imprint", level: 1 })).toBeVisible();

    await page.goto("/cs/docs/");
    await page
      .getByRole("navigation", { name: "Právní informace" })
      .getByRole("link", { name: "Ochrana osobních údajů" })
      .click();
    await expect(
      page.getByRole("heading", { name: "Ochrana osobních údajů", level: 1 }),
    ).toBeVisible();
  });
});
