import { expect, test } from "@playwright/test";

test("the same full-viewport canvas carries neighbouring scenes through native scroll", async ({ page }) => {
  await page.goto("./");
  const world = page.locator(".world-canvas");
  const canvas = world.locator("canvas");
  await expect(canvas).toHaveAttribute("data-shot", /macro|reveal|idle/, { timeout: 15_000 });
  await canvas.evaluate(element => element.setAttribute("data-test-instance", "opening"));
  await page.getByRole("button", { name: "Pular" }).click();
  await expect(canvas).toHaveAttribute("data-shot", "world");
  await expect(page.locator("[data-scene-bay], .scene-bay")).toHaveCount(0);

  for (const [left, right] of [["hero", "projetos"], ["projetos", "sobre"], ["tecnologias", "lab"], ["cursos", "contato"]]) {
    await page.locator("#" + right).evaluate(element => {
      window.scrollBy({ top: element.getBoundingClientRect().top - innerHeight * .375, behavior: "instant" });
    });
    await expect(canvas).toHaveAttribute("data-visible-chapters", new RegExp(`${left} ${right}`));
  }
  const drawing = await canvas.evaluate((element: HTMLCanvasElement) => {
    const box = element.getBoundingClientRect();
    const gl = element.getContext("webgl2");
    return { covers: box.x === 0 && box.y === 0 && box.width === innerWidth && box.height === innerHeight, scissor: gl?.isEnabled(gl.SCISSOR_TEST) };
  });
  expect(drawing).toEqual({ covers: true, scissor: false });
  await expect(world).toHaveCount(1);
  await expect(canvas).toHaveAttribute("data-test-instance", "opening");
});

test("an animation timestamp older than the press cannot halt an audible charge", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("./");
  const dialog = page.getByRole("dialog", { name: /Sistema em formação/ });
  await dialog.getByRole("button", { name: "Som desligado" }).click();
  await expect(dialog.getByRole("button", { name: "Som ligado" })).toBeVisible();
  await page.evaluate(() => {
    const request = window.requestAnimationFrame;
    let remaining = 8;
    window.requestAnimationFrame = (callback) => request.call(window, (timestamp) => {
      const charging = document.querySelector('dialog[data-phase="charging"]');
      if (charging && remaining-- > 0) callback(timestamp - 100);
      else callback(timestamp);
    });
  });
  await dialog.getByRole("button", { name: "Iniciar sem segurar" }).click();
  await expect(dialog).toHaveAttribute("data-phase", "release", { timeout: 6500 });
  await dialog.getByRole("button", { name: "Pular" }).click();
  await expect(dialog).toHaveCount(0);
  expect(errors).toEqual([]);
});
