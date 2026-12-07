import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const projects = {
  FileOrganizer: "Python · CustomTkinter",
  StockManager: "C17 · Win32 API",
  NetworkMonitor: "Python · SQLite · psutil",
  DatabaseLab: "SQL · PostgreSQL · Docker",
  LogAnalyzer: "Go · Fyne",
  InventoryAPI: "Java · Spring Boot · PostgreSQL",
};

test("the complementary projects show their main technologies and repository links", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#engenharia-de-software");
  const section = page.getByRole("region", { name: "Projetos Complementares" });
  await expect(section.getByRole("heading", { level: 4 })).toHaveText(Object.keys(projects));
  await expect(section.getByRole("link")).toHaveCount(6);
  await expect(section.locator("img, picture, canvas, button, select, dialog, table")).toHaveCount(0);
  for (const [name, stack] of Object.entries(projects)) {
    const project = section.getByRole("article", { name });
    await expect(project.getByText(stack, { exact: true })).toBeVisible();
    await expect(project.getByRole("link", { name: `GitHub de ${name}` }))
      .toHaveAttribute("href", `https://github.com/MateusBueno2034/${name}`);
  }
});

test("direct links, search and the technology catalogue reach complementary projects", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#projeto-fileorganizer");
  const section = page.getByRole("region", { name: "Projetos Complementares" });
  await expect(section.getByRole("article", { name: "FileOrganizer" })).toBeInViewport();
  await page.getByRole("button", { name: /Abrir ações/ }).click();
  await page.getByRole("combobox", { name: /Pesquisar/ }).fill("InventoryAPI");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#projeto-inventoryapi$/);
  await expect(section.getByRole("article", { name: "InventoryAPI" })).toBeFocused();

  const required = {
    Linguagens: ["Python", "C", "Go", "Java"],
    Desktop: ["Win32 API", "CustomTkinter", "Fyne"],
    "Back-end": ["Spring Boot"],
    Dados: ["SQL", "PostgreSQL", "SQLite"],
    Ferramentas: ["Docker", "Maven", "CMake"],
  };
  const areas = page.getByLabel("Área de atuação");
  for (const [area, names] of Object.entries(required)) {
    await areas.selectOption(area);
    for (const name of names) await expect(page.getByRole("button", { name, exact: true })).toBeVisible();
  }
  await areas.selectOption("Dados");
  await page.getByRole("button", { name: "SQLite", exact: true }).click();
  await page.locator("#technology-detail").getByRole("link", { name: "NetworkMonitor" }).click();
  await expect(page).toHaveURL(/#projeto-networkmonitor$/);
  await expect(section.getByRole("article", { name: "NetworkMonitor" })).toBeInViewport();
});

for (const colorScheme of ["dark", "light"] as const) {
  test(`the complementary projects fit a narrow viewport and pass accessibility checks in ${colorScheme} mode`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("./#engenharia-de-software");
    const section = page.getByRole("region", { name: "Projetos Complementares" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect(await section.evaluate(element => element.scrollWidth)).toBe(await section.evaluate(element => element.clientWidth));
    const { violations } = await new AxeBuilder({ page }).include(".complementary-projects")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(violations).toEqual([]);
  });
}
