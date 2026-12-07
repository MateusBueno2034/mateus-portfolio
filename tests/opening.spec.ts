import { expect, test } from "@playwright/test";

const opening = { name: /Sistema em formação/ };

test("early mouse release dissipates and starts a fresh charge on retry", async ({ page }) => {
  await page.goto("./");
  const dialog = page.getByRole("dialog", opening);
  await dialog.getByRole("button", { name: "Segure para inicializar" }).hover();
  await page.mouse.down();
  await expect(dialog).toHaveAttribute("data-phase", "charging");
  await page.waitForTimeout(760);
  await page.mouse.up();
  await expect(dialog).toHaveAttribute("data-phase", "decay");
  await expect(dialog).toHaveAttribute("data-phase", "ready", { timeout: 3000 });
  await expect(dialog.locator(".intro-progress")).toHaveCSS("--charge", "0.000");
  await page.mouse.down();
  await expect(dialog).toHaveAttribute("data-phase", "charging");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator("#hero-title")).toBeFocused();
});

test("touch cancellation dissipates without activating the system", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    await page.goto(baseURL!);
    const dialog = page.getByRole("dialog", opening);
    const box = await dialog.getByRole("button", { name: "Segure para inicializar" }).boundingBox();
    if (!box) throw new Error("Activation control is outside the viewport.");
    const device = await page.context().newCDPSession(page);
    await device.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
    await expect(dialog).toHaveAttribute("data-phase", "charging");
    await device.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
    await expect(dialog).toHaveAttribute("data-phase", "ready", { timeout: 3000 });
    await dialog.getByRole("button", { name: "Pular" }).tap();
    await expect(dialog).toHaveCount(0);
  } finally { await page.close(); }
});

test("mouse press completes the charge and lands at the hero", async ({ page }) => {
  await page.goto("./");
  const dialog = page.getByRole("dialog", opening);
  await dialog.getByRole("button", { name: "Segure para inicializar" }).hover();
  await page.mouse.down();
  const start = Date.now();
  await expect(dialog).toHaveAttribute("data-phase", "release", { timeout: 6500 });
  expect(Date.now() - start).toBeGreaterThan(3100);
  await page.mouse.up();
  await expect(page.locator(".site-content")).toHaveAttribute("data-landing", "true", { timeout: 8500 });
  await expect(dialog).toHaveCount(0);
  await expect(page.locator("#hero-title")).toBeFocused();
});

test("touch press completes the charge and can skip the camera sequence", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    await page.goto(baseURL!);
    const dialog = page.getByRole("dialog", opening);
    const control = dialog.getByRole("button", { name: "Segure para inicializar" });
    await expect(control).toBeInViewport();
    const box = (await control.boundingBox())!;
    const device = await page.context().newCDPSession(page);
    await device.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
    await expect(dialog).toHaveAttribute("data-phase", "release", { timeout: 6500 });
    await device.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await dialog.getByRole("button", { name: "Pular" }).tap();
    await expect(dialog).toHaveCount(0);
  } finally { await page.close(); }
});

test("accessible initiation keeps the cinematic sequence inside its intended duration", async ({ page }) => {
  await page.goto("./");
  const dialog = page.getByRole("dialog", opening);
  await dialog.getByRole("button", { name: "Iniciar sem segurar" }).click();
  const start = Date.now();
  await expect(dialog).toHaveAttribute("data-phase", "release", { timeout: 6500 });
  await expect(dialog).toHaveCount(0, { timeout: 9500 });
  const duration = Date.now() - start;
  expect(duration).toBeGreaterThan(9000);
  expect(duration).toBeLessThan(12000);
});
