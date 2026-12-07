import { devices, expect, test } from "@playwright/test";
import { enableOpeningSound, readOpening, traceOpening } from "./support/opening-audio";

const dialogName = /Sistema em formação/;
const chargeButton = "Segure para inicializar";
const audioPath = "/audio/opening-industrial.mp3";

test("one mastered track follows charge and release to the visual exit", async ({ page }, info) => {
  await traceOpening(page);
  await page.goto("./");
  await page.locator("canvas[data-shot]").waitFor();
  await enableOpeningSound(page);
  const dialog = page.getByRole("dialog", { name: dialogName });
  await dialog.getByRole("button", { name: "Iniciar sem segurar" }).click();
  await expect(dialog).toBeHidden({ timeout: 15_000 });
  await page.waitForTimeout(180);
  const { tracks, phases, levels } = await readOpening(page);
  expect(tracks).toHaveLength(1);
  const [{ start, end, offset, stop }] = tracks;
  expect(stop).toBeUndefined();
  const charge = phases.find(mark => mark.phase === "charging")!.at;
  const release = phases.find(mark => mark.phase === "release")!.at;
  const closed = phases.findLast(mark => mark.phase === "closed")!.at;
  const peak = (from: number, to: number) => Math.max(0, ...levels.filter(mark => mark.at >= from && mark.at <= to).map(mark => mark.peak));
  const lastSignal = levels.findLast(mark => mark.at >= start && mark.peak >= .0005)?.at;
  const result = {
    startMs: +(start - charge).toFixed(1), chargeMs: +(release - charge).toFixed(1),
    fullMs: +(closed - charge).toFixed(1), endDeltaMs: +(end - closed).toFixed(1),
    signalDeltaMs: lastSignal === undefined ? null : +(lastSignal - closed).toFixed(1),
    sampleOffsetMs: +(offset * 1000).toFixed(1), peak: +peak(start, end).toFixed(4),
  };
  await info.attach("opening-timing", { body: JSON.stringify(result, null, 2), contentType: "application/json" });
  console.log("Opening timing", result);
  expect(Math.abs(start - charge)).toBeLessThan(100);
  expect(offset).toBeLessThan(.060);
  expect(release - charge).toBeGreaterThan(3_230);
  expect(release - charge).toBeLessThan(3_465);
  expect(closed - charge).toBeGreaterThan(9_830);
  expect(closed - charge).toBeLessThan(10_080);
  expect(Math.abs(end - closed)).toBeLessThan(110);
  expect(peak(release - 400, release)).toBeGreaterThan(.002);
  expect(peak(release + 350, release + 2_500)).toBeGreaterThan(.01);
  expect(peak(end - 280, end)).toBeGreaterThan(.0005);
  expect(peak(end + 85, end + 180)).toBeLessThan(.001);
  expect(result.peak).toBeLessThan(.98);
});

test("full keyboard cancellation fades and never leaks into the next hold", async ({ page }, info) => {
  await traceOpening(page);
  await page.goto("./");
  await enableOpeningSound(page);
  const dialog = page.getByRole("dialog", { name: dialogName });
  await dialog.getByRole("button", { name: chargeButton }).focus();
  await page.keyboard.down("Space");
  await expect.poll(async () => (await readOpening(page)).tracks.length).toBe(1);
  await page.waitForTimeout(900);
  await page.keyboard.up("Space");
  await expect(dialog).toHaveAttribute("data-phase", "decay");
  await expect(dialog).toHaveAttribute("data-phase", "ready");
  const first = await readOpening(page);
  const stopped = first.tracks[0].stop!;
  const cancelled = first.phases.find(mark => mark.phase === "decay")!.at;
  expect(stopped - cancelled).toBeGreaterThan(525);
  expect(stopped - cancelled).toBeLessThan(725);
  expect(first.levels.some(mark => mark.at > cancelled + 90 && mark.peak > .001)).toBe(true);
  await page.waitForTimeout(130);
  expect((await readOpening(page)).levels.some(mark => mark.at > stopped + 30 && mark.peak > .001)).toBe(false);
  await page.keyboard.down("Enter");
  await expect.poll(async () => (await readOpening(page)).tracks.length).toBe(2);
  await page.waitForTimeout(360);
  await page.keyboard.up("Enter");
  await expect(dialog).toHaveAttribute("data-phase", "decay");
  await page.keyboard.down("Enter");
  await expect.poll(async () => (await readOpening(page)).tracks.length).toBe(3);
  const { tracks } = await readOpening(page);
  expect(tracks[1].start).toBeGreaterThan(stopped);
  expect(tracks[2].start + 1).toBeGreaterThanOrEqual(tracks[1].stop!);
  expect(tracks.slice(1).map(track => track.offset)).toEqual([0, 0]);
  await info.attach("opening-cancel", {
    body: JSON.stringify({ fadeMs: +(stopped - cancelled).toFixed(1), retryGapMs: +(tracks[2].start - tracks[1].stop!).toFixed(1) }),
    contentType: "application/json",
  });
  await page.keyboard.up("Enter");
  await dialog.getByRole("button", { name: "Pular" }).click();
});

test("touch can hold and skip the soundtrack during the cinematic", async ({ browser }, info) => {
  const context = await browser.newContext({ ...devices["Pixel 7"], baseURL: "http://127.0.0.1:4173/mateus-portfolio/" });
  try {
    const page = await context.newPage();
    await traceOpening(page);
    await page.goto("./");
    await enableOpeningSound(page);
    const dialog = page.getByRole("dialog", { name: dialogName });
    const box = (await dialog.getByRole("button", { name: chargeButton }).boundingBox())!;
    const cdp = await context.newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
    await expect(dialog).toHaveAttribute("data-phase", "release", { timeout: 6_500 });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await dialog.getByRole("button", { name: "Pular" }).tap();
    await expect(dialog).toBeHidden();
    await page.waitForTimeout(220);
    const { tracks: [track], phases, levels } = await readOpening(page);
    const closed = phases.findLast(mark => mark.phase === "closed")!.at;
    expect(track.stop).toBeDefined();
    expect(track.stop! - closed).toBeLessThan(135);
    expect(levels.some(mark => mark.at >= track.stop! + 30 && mark.peak > .001)).toBe(false);
    await info.attach("opening-skip", {
      body: JSON.stringify({ stopDeltaMs: +(track.stop! - closed).toFixed(1) }), contentType: "application/json",
    });
  } finally {
    await context.close();
  }
});

test("a blurred hold cancels, then a gesture resumes the same context", async ({ page }) => {
  await traceOpening(page);
  await page.addInitScript(() => {
    const Base = AudioContext;
    window.AudioContext = class extends Base {
      constructor() {
        super();
        Object.defineProperty(window, "testAudioContext", { value: this });
      }
    };
  });
  await page.goto("./");
  await enableOpeningSound(page);
  const dialog = page.getByRole("dialog", { name: dialogName });
  await dialog.getByRole("button", { name: chargeButton }).focus();
  await page.keyboard.down("Space");
  await expect.poll(async () => (await readOpening(page)).tracks.length).toBe(1);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(dialog).toHaveAttribute("data-phase", "decay");
  await page.keyboard.up("Space");
  await page.evaluate(() => (window as Window & { testAudioContext: AudioContext }).testAudioContext.suspend());
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(dialog).toHaveAttribute("data-phase", "ready");
  await dialog.getByRole("button", { name: "Iniciar sem segurar" }).click();
  await expect.poll(async () => (await readOpening(page)).tracks.length).toBe(2);
  await dialog.getByRole("button", { name: "Pular" }).click();
});

test("muted, reduced-motion and failed asset flows still open the site", async ({ page }) => {
  await traceOpening(page);
  const requests: string[] = [];
  page.on("request", request => { if (request.url().endsWith(audioPath)) requests.push(request.url()); });
  await page.goto("./");
  const dialog = page.getByRole("dialog", { name: dialogName });
  await dialog.getByRole("button", { name: "Iniciar sem segurar" }).click();
  await expect(dialog).toHaveAttribute("data-phase", "release", { timeout: 6_500 });
  await dialog.getByRole("button", { name: "Pular" }).click();
  expect(requests).toHaveLength(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await dialog.getByRole("button", { name: "Som desligado" }).click();
  await dialog.getByRole("button", { name: "Abrir portfólio" }).click();
  expect(requests).toHaveLength(0);
  await page.route(`**${audioPath}`, route => route.fulfill({ status: 404 }));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await dialog.getByRole("button", { name: "Iniciar sem segurar" }).click();
  await expect(dialog).toHaveAttribute("data-phase", "release", { timeout: 6_500 });
  await dialog.getByRole("button", { name: "Pular" }).click();
  await expect(dialog).toBeHidden();
  expect(requests.length).toBeGreaterThan(0);
  expect((await readOpening(page)).tracks).toHaveLength(0);
});

test("a pending decode cannot start after skipping and is reusable on re-entry", async ({ page }) => {
  await traceOpening(page);
  await page.addInitScript(() => localStorage.setItem("mateus-portfolio-audio", "on"));
  let continueDownload = () => {};
  const download = new Promise<void>(resolve => { continueDownload = resolve; });
  await page.route(`**${audioPath}`, async route => {
    await download;
    await route.continue();
  });
  try {
    await page.goto("./");
    const dialog = page.getByRole("dialog", { name: dialogName });
    await dialog.getByRole("button", { name: "Iniciar sem segurar" }).click();
    await expect(dialog).toHaveAttribute("data-phase", "charging");
    await dialog.getByRole("button", { name: "Pular" }).click();
    const response = page.waitForResponse(result => result.url().endsWith(audioPath) && result.ok());
    continueDownload();
    await (await response).finished();
    await expect(dialog).toHaveCount(0);
    expect((await readOpening(page)).tracks).toHaveLength(0);

    await page.getByRole("button", { name: "Revisitar abertura" }).click();
    await dialog.getByRole("button", { name: "Iniciar sem segurar" }).click();
    await expect.poll(async () => (await readOpening(page)).tracks.length).toBe(1);
    const [track] = (await readOpening(page)).tracks;
    expect(track.offset).toBe(0);
    await dialog.getByRole("button", { name: "Pular" }).click();
  } finally {
    continueDownload();
  }
});
