import { expect, test } from "@playwright/test";

test("the condensed opening keeps its sound and skip controls on the right in landscape", async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 320 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  const opening = page.getByRole("dialog", { name: /Sistema em formação/ });
  const skip = opening.getByRole("button", { name: "Pular" });
  await expect(skip).toBeInViewport();
  const [skipBox, soundBox] = await Promise.all([
    skip.boundingBox(),
    opening.getByRole("button", { name: "Som desligado" }).boundingBox(),
  ]);
  expect(skipBox!.x + skipBox!.width).toBeGreaterThan(625);
  expect(soundBox!.x).toBeGreaterThan(380);
});

test("project and technology subtitles clear the display type and article text has a soft contrast layer", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#projetos");
  await page.evaluate(() => document.fonts.ready);

  const gaps = await page.locator(".project-section-heading h2, .technical-heading h2").evaluateAll(headings => {
    const box = (element: Element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return range.getBoundingClientRect();
    };
    return headings.map(heading => box(heading.nextElementSibling!).top - box(heading).bottom);
  });
  expect(gaps).toHaveLength(2);
  gaps.forEach(gap => expect(gap).toBeGreaterThan(3));

  const copy = page.locator("#projeto-finora .project-copy");
  await expect(copy).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect.poll(() => copy.evaluate(element => getComputedStyle(element, "::before").backgroundImage)).toContain("radial-gradient");
});

for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
  test(`the mobile menu keeps the viewport after scrolling at ${viewport.width}×${viewport.height}`, async ({ browser, baseURL }) => {
    const page = await browser.newPage({ viewport, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
    try {
      await page.goto(`${baseURL}#sobre`);
      const toggle = page.getByRole("button", { name: "Abrir menu" });
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(16);
      await toggle.tap();

      const overlay = page.locator("#mobile-navigation");
      await expect.poll(() => overlay.evaluate(element => {
        const bounds = element.getBoundingClientRect();
        return [Math.round(bounds.top), Math.round(bounds.bottom), innerHeight];
      })).toEqual([0, viewport.height, viewport.height]);

      const contact = overlay.getByRole("link", { name: /Vamos conversar/ });
      await contact.tap();
      await expect(page).toHaveURL(/#contato$/);
      await expect(overlay).toHaveCount(0);
    } finally { await page.close(); }
  });
}
