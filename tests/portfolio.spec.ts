import { expect, test } from "@playwright/test";

const url = "http://127.0.0.1:4173/mateus-portfolio/";
const widths = [320, 360, 390, 430, 768, 1024, 1440, 1920, 2560];

for (const width of widths) {
  test(`layout at ${width}px`, async ({ browser }) => {
    const touch = width < 768;
    const page = await browser.newPage({
      viewport: { width, height: touch ? 740 : 900 }, isMobile: touch, hasTouch: touch,
      deviceScaleFactor: touch ? 2 : 1, colorScheme: width % 3 === 0 ? "light" : "dark", reducedMotion: "reduce",
    });
    try {
      await page.goto(url);
      const opening = page.getByRole("dialog", { name: /Sistema em formação/ });
      await expect(opening).toHaveAttribute("data-condensed", "true");
      await expect(opening.getByRole("button", { name: "Abrir portfólio" })).toBeInViewport();
      await opening.getByRole("button", { name: "Abrir portfólio" }).click();
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Mateus Henrique");
      await expect(page.getByRole("link", { name: "Ver projetos", exact: true })).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      const clipped = await page.evaluate(() => Array.from(document.querySelectorAll("main a, main button, main summary, footer a, footer select")).flatMap((node) => {
        const box = node.getBoundingClientRect();
        return box.width > 0 && (box.right > innerWidth + 1 || box.left < -1) ? [node.textContent?.trim()] : [];
      }));
      expect(clipped).toEqual([]);
      await page.getByRole("button", { name: "Configurações de áudio", exact: true }).click();
      const panel = await page.getByRole("group", { name: "Efeitos sonoros" }).boundingBox();
      expect(panel!.x).toBeGreaterThanOrEqual(0);
      expect(panel!.x + panel!.width).toBeLessThanOrEqual(width + 1);
    } finally {
      await page.close();
    }
  });
}

test("deep links and both navigation surfaces use the project catalogue", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#projeto-mesaflow");
  await expect(page.getByRole("heading", { name: "MesaFlow", exact: true })).toBeInViewport();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const cases = page.locator("#projetos .project-case");
  await expect(cases.locator("h3")).toHaveText(["Finora", "MesaFlow", "SmokeHouse"]);
  await expect(cases.locator(".project-index")).toHaveText(["01", "02", "03"]);
  await page.getByRole("button", { name: /Abrir ações/ }).click();
  await page.getByRole("combobox", { name: /Pesquisar/ }).fill("SmokeHouse");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#projeto-smokehouse$/);
  await expect(cases.last()).toBeFocused();
  await page.getByRole("button", { name: "React", exact: true }).click();
  await expect(page.locator("#technology-detail a[href='#projeto-finora']")).toBeVisible();
  await expect(page.locator("#technology-detail a[href='#projeto-mesaflow']")).toBeVisible();
  for (const image of await cases.locator("img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
  }
});

test("automatic opening keeps the canvas through keyboard initialization and restores focus", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("./");
  const dialog = page.getByRole("dialog", { name: /Sistema em formação/ });
  const canvas = page.locator(".world-canvas canvas");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Segure para inicializar" })).toBeFocused();
  await expect(dialog.getByRole("button", { name: "Som desligado" })).toHaveAttribute("aria-pressed", "false");
  await expect(canvas).toHaveAttribute("data-shot", /macro|reveal|idle/, { timeout: 20_000 });
  await canvas.evaluate((node) => node.setAttribute("data-instance", "original"));
  await page.keyboard.down("Space");
  await expect(dialog).toHaveAttribute("data-phase", "release", { timeout: 7000 });
  await page.keyboard.up("Space");
  await expect(dialog).toHaveCount(0, { timeout: 15_000 });
  await expect(page.locator("#hero-title")).toBeFocused();
  await expect(canvas).toHaveAttribute("data-instance", "original");
  await page.getByRole("button", { name: "Revisitar abertura" }).click();
  await dialog.getByRole("button", { name: "Pular" }).click();
  await expect(page.getByRole("button", { name: "Revisitar abertura" })).toBeFocused();
  expect(errors).toEqual([]);
});

test("landscape, high DPR, audio preference, menu resize and reduced motion", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, reducedMotion: "reduce" });
  try {
    await page.goto(url);
    const dialog = page.getByRole("dialog", { name: /Sistema em formação/ });
    await expect(page.locator(".world-canvas")).toHaveCount(0);
    await dialog.getByRole("button", { name: "Som desligado" }).tap();
    await expect(dialog.getByRole("button", { name: "Som ligado" })).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    await expect(page.locator("#hero-title")).toBeFocused();
    await page.getByRole("button", { name: "Abrir menu" }).tap();
    await expect(page.getByRole("navigation", { name: "Navegação móvel" })).toBeVisible();
    await page.setViewportSize({ width: 1200, height: 800 });
    await expect(page.locator("#mobile-navigation")).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
    await page.reload();
    await expect(dialog.getByRole("button", { name: "Som ligado" })).toBeVisible();
  } finally { await page.close(); }
});

test("graphics preference persists and context loss leaves content accessible", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Pular" }).click();
  const quality = page.getByLabel("Qualidade 3D");
  const world = page.locator(".world-canvas");
  await quality.selectOption("low");
  await expect(world).toHaveAttribute("data-quality", "low");
  await quality.selectOption("high");
  await expect(world).toHaveAttribute("data-quality", "high");
  await page.reload();
  await page.getByRole("button", { name: "Pular" }).click();
  await expect(quality).toHaveValue("high");
  const canvas = world.locator("canvas");
  await expect(canvas).toHaveCount(1);
  await expect.poll(() => canvas.evaluate((element: HTMLCanvasElement) => {
    const extension = element.getContext("webgl2")?.getExtension("WEBGL_lose_context");
    if (!extension) return false;
    extension.loseContext();
    return true;
  })).toBe(true);
  await expect(world).toHaveAttribute("data-context-lost", "true");
  await page.getByRole("link", { name: "Ver projetos", exact: true }).click();
  await expect(page).toHaveURL(/#projetos$/);
  await expect(page.getByRole("heading", { name: "Projetos.", exact: true })).toBeInViewport();
});

test("core information survives disabled JavaScript", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await page.goto(url);
    await expect(page.getByRole("heading", { name: "Mateus Henrique Bueno de Carvalho" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Finora" })).toBeVisible();
    await expect(page.getByRole("link", { name: "E-mail" })).toBeVisible();
  } finally { await page.close(); }
});

test("all seven Lab activities open and close by keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#lab");
  const lab = page.locator("#lab");
  const buttons = lab.locator("[data-lab-experiment] button");
  await expect(buttons).toHaveCount(7);
  for (const button of await buttons.all()) {
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(lab.getByRole("dialog")).toBeVisible();
    await expect(lab.getByText("Preparando experimento…")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(lab.getByRole("dialog")).toHaveCount(0);
    await expect(button).toBeFocused();
  }
});


test("failed WebGL code does not disrupt the page or its introduction", async ({ page }) => {
  await page.route(/\/assets\/PortfolioScene-.*\.js$/, (route) => route.abort());
  await page.goto("./");
  await expect(page.locator("[data-world-unavailable]")).toHaveCount(1);
  await expect(page.locator(".substrate-still img")).toBeVisible();
  await expect.poll(() => page.locator(".substrate-still img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Iniciar sem segurar" }).press("Enter");
  await expect(page.getByRole("dialog")).toHaveCount(0, { timeout: 13500 });
  await expect(page.getByRole("link", { name: "Ver projetos", exact: true })).toBeVisible();
});

test("drawing can start and clear a stroke by keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#lab");
  await page.locator("[data-lab-experiment='drawing'] button").click();
  const canvas = page.locator(".drawing-surface canvas");
  await canvas.focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("Shift+ArrowRight");
  const alpha = () => canvas.evaluate((node: HTMLCanvasElement) => node.getContext("2d")?.getImageData(495, 270, 1, 1).data[3]);
  await expect.poll(alpha).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Limpar desenho" }).press("Enter");
  expect(await alpha()).toBe(0);
});

test("course list expands and contact heading remains visible on direct navigation", async ({ page }) => {
  await page.goto("./#contato");
  await expect(page.getByRole("heading", { name: "Vamos conversar." })).toBeInViewport();
  const courses = page.locator("#course-list > li");
  await expect(courses).toHaveCount(5);
  await page.getByRole("button", { name: /Ver todos os/ }).click();
  await expect(courses).toHaveCount(17);
  await page.getByRole("button", { name: "Mostrar menos" }).click();
  await expect(courses).toHaveCount(5);
});
