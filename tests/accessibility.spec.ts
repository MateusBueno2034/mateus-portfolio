import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const theme of ["dark", "light"] as const) {
  test(`automated accessibility in ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.goto("./");
    const audit = async () => {
      const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
    };
    await expect(page.getByRole("dialog", { name: /Sistema em formação/ })).toBeVisible();
    await audit();
    await page.keyboard.press("Escape");
    await audit();
    await page.getByRole("button", { name: /Abrir ações/ }).click();
    await audit();
  });
}
