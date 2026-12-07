import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const examples = [
  { name: "FileOrganizer", id: "fileorganizer", portable: true },
  { name: "StockManager", id: "stockmanager", portable: true },
  { name: "NetworkMonitor", id: "networkmonitor", portable: true },
  { name: "DatabaseLab", id: "databaselab", portable: false },
  { name: "LogAnalyzer", id: "loganalyzer", portable: true },
  { name: "InventoryAPI", id: "inventoryapi", portable: false },
] as const;

test("engineering thumbnails wait until the gallery approaches the viewport", async ({ page }) => {
  const requested: string[] = [];
  page.on("request", request => {
    const { pathname } = new URL(request.url());
    if (examples.some(({ id }) => pathname.startsWith(`/mateus-portfolio/images/projects/${id}`))) {
      requested.push(pathname);
    }
  });
  await page.goto("./");
  await page.locator("canvas[data-shot]").waitFor();
  await expect(page.locator(".engineering-thumbnail img")).toHaveCount(0);
  expect(requested).toEqual([]);
  await page.getByRole("button", { name: "Pular", exact: true }).click();
  await page.locator("#engenharia-de-software").evaluate(gallery => gallery.scrollIntoView({ behavior: "instant" }));
  const first = page.getByRole("article", { name: "FileOrganizer" }).getByRole("img");
  await expect.poll(() => first.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  expect(requested.some(path => path.endsWith("/fileorganizer.webp"))).toBe(true);
});

test("six engineering cases have real media and the correct release actions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#engenharia-de-software");
  const gallery = page.getByRole("region", { name: "Ferramentas e Engenharia de Software" });
  await expect(gallery.getByRole("article")).toHaveCount(6);

  for (const { name, id, portable } of examples) {
    const card = gallery.getByRole("article", { name });
    await expect(card).toHaveAttribute("id", `projeto-${id}`);
    const open = card.getByRole("button", { name: `Ver detalhes de ${name}` });
    await open.click();
    const dialog = page.getByRole("dialog", { name });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name })).toBeFocused();
    await expect.poll(() => dialog.getByRole("img").first().evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    const repository = `https://github.com/MateusBueno2034/${name}`;
    await expect(dialog.getByRole("link", { name: "Código-fonte" })).toHaveAttribute("href", repository);
    await expect(dialog.getByRole("link", { name: "Release v0.1.0" })).toHaveAttribute("href", `${repository}/releases/tag/v0.1.0`);
    const download = dialog.getByRole("link", { name: "Baixar para Windows x64" });
    if (portable) {
      await expect(download).toHaveAttribute("href", `${repository}/releases/download/v0.1.0/${name}-0.1.0-windows-x64.zip`);
    } else {
      await expect(download).toHaveCount(0);
      await expect(dialog.getByRole("link", { name: "Documentação", exact: true })).toHaveAttribute("href", `${repository}/blob/v0.1.0/README.md`);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(open).toBeFocused();
  }
});

test("filters keep gallery anchors reachable through search and technology links", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#projeto-fileorganizer");
  const gallery = page.getByRole("region", { name: "Ferramentas e Engenharia de Software" });
  const filter = gallery.getByLabel("Filtrar por área");
  await expect(gallery.getByRole("article", { name: "FileOrganizer" })).toBeInViewport();
  await filter.selectOption("networks");
  await expect(gallery.getByRole("article")).toHaveCount(1);
  await expect(gallery.getByRole("article", { name: "NetworkMonitor" })).toBeVisible();
  await page.getByRole("button", { name: /Abrir ações/ }).click();
  await page.getByRole("combobox", { name: /Pesquisar/ }).fill("FileOrganizer");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#projeto-fileorganizer$/);
  await expect(gallery.getByRole("article", { name: "FileOrganizer" })).toBeFocused();

  await filter.selectOption("data");
  await page.getByLabel("Área de atuação").selectOption("Dados");
  await page.getByRole("button", { name: "SQLite", exact: true }).click();
  await page.locator("#technology-detail").getByRole("link", { name: "NetworkMonitor" }).click();
  await expect(page).toHaveURL(/#projeto-networkmonitor$/);
  await expect(gallery.getByRole("article", { name: "NetworkMonitor" })).toBeInViewport();
  await expect(filter).toHaveValue("all");
});

test("benchmarks and supporting evidence are readable on a narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#engenharia-de-software");
  await page.getByRole("button", { name: "Ver detalhes de DatabaseLab" }).click();
  const database = page.getByRole("dialog", { name: "DatabaseLab" });
  await expect(database.getByText("8,608 ms", { exact: true })).toBeVisible();
  await expect(database.getByText("0,037 ms", { exact: true })).toBeVisible();
  await expect(database.getByText(/150 mil pedidos/)).toBeVisible();
  for (const image of await database.getByRole("img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
  }
  expect(await database.evaluate(node => node.scrollWidth - node.clientWidth)).toBe(0);
  await page.getByRole("button", { name: "Fechar detalhes" }).click();
  await page.getByRole("button", { name: "Ver detalhes de LogAnalyzer" }).click();
  const logs = page.getByRole("dialog", { name: "LogAnalyzer" });
  await expect(logs.getByText("17,07 MiB", { exact: true })).toBeVisible();
  await expect(logs.getByText(/sem Fyne/)).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Ver detalhes de InventoryAPI" }).click();
  const inventory = page.getByRole("dialog", { name: "InventoryAPI" });
  await expect(inventory.getByText(/sem autenticação/)).toBeVisible();
  await expect(inventory.getByRole("img")).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBe(0);
});

for (const colorScheme of ["dark", "light"] as const) {
  test(`engineering details pass accessibility checks in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("./#engenharia-de-software");
    await page.getByRole("button", { name: "Ver detalhes de DatabaseLab" }).click();
    await expect(page.getByRole("dialog", { name: "DatabaseLab" })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).include(".engineering-dialog")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(violations).toEqual([]);
  });
}
