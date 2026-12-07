import { expect, test } from "@playwright/test";

test("all active sampled cues render offline with headroom", async ({ page }) => {
  await page.goto("http://127.0.0.1:4174/mateus-portfolio/#hero");
  const statistics = await page.evaluate(async () => {
    const scoreUrl = "/mateus-portfolio/src/lib/audioScore.ts";
    const synthesis = "/mateus-portfolio/src/lib/audioSynthesis.ts";
    const { score } = await import(scoreUrl);
    const { createSoundGraph, renderSampleCue, SampleLibrary } = await import(synthesis);
    const rate = 24000;
    const items = Object.entries(score);
    const spacing = 3.5;
    const context = new OfflineAudioContext(2, Math.round(rate * items.length * spacing), rate);
    const library = new SampleLibrary(context);
    const bank = await library.get();
    const graph = createSoundGraph(context, .82);
    items.forEach(([, cue], index) => renderSampleCue(graph, cue, bank, () => {}, index * spacing));
    const render = await context.startRendering();
    return items.map(([name], i) => {
      const start = Math.round(i * spacing * rate);
      const end = start + Math.round(spacing * rate);
      let peak = 0;
      let energy = 0;
      let lastSignal = 0;
      for (const channel of [0, 1]) {
        const data = render.getChannelData(channel);
        for (let index = start; index < end; index++) {
          const level = Math.abs(data[index]);
          peak = Math.max(peak, level);
          energy += level * level;
          if (level > 0.001) lastSignal = Math.max(lastSignal, index - start);
        }
      }
      return { name, peak, rms: Math.sqrt(energy / ((end - start) * 2)), end: lastSignal / rate };
    });
  });
  expect(statistics).toHaveLength(33);
  for (const cue of statistics) {
    expect(cue.peak, String(cue.name)).toBeGreaterThan(.001);
    expect(cue.peak, String(cue.name)).toBeLessThan(.97);
  }
});

test("audio controls preview independent interface and Lab effects", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./#hero");
  await page.getByRole("button", { name: "Configurações de áudio" }).click();
  const panel = page.getByRole("group", { name: "Efeitos sonoros" });
  await panel.getByRole("button", { name: "Som desligado" }).click();
  await panel.getByRole("combobox", { name: "Efeito para teste" }).selectOption("camera_move");
  await panel.getByRole("button", { name: "Ouvir efeito" }).click();
  const scrape = page.waitForResponse(response => response.url().endsWith("/scrape.ogg") && response.ok());
  await panel.getByRole("combobox", { name: "Efeito para teste" }).selectOption("block");
  await panel.getByRole("button", { name: "Ouvir efeito" }).click();
  await scrape;
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
});

test("master limiter leaves headroom in a deliberately overloaded mix", async ({ page }) => {
  await page.goto("http://127.0.0.1:4174/mateus-portfolio/#hero");
  const peak = await page.evaluate(async () => {
    const scoreUrl = "/mateus-portfolio/src/lib/audioScore.ts";
    const synthesis = "/mateus-portfolio/src/lib/audioSynthesis.ts";
    const { score } = await import(scoreUrl);
    const { SampleLibrary, createSoundGraph, renderSampleCue } = await import(synthesis);
    const context = new OfflineAudioContext(2, 48000 * 5, 48000);
    const library = new SampleLibrary(context);
    const bank = await library.get();
    const graph = createSoundGraph(context, 1);
    for (let index = 0; index < 10; index++) {
      const at = .08 + index * .011;
      [score.camera_move, score.achievement, score.block, score.primary_click, score.project_reveal].forEach((cue) =>
        renderSampleCue(graph, cue, bank, () => {}, at));
    }
    const output = await context.startRendering();
    let maximum = 0;
    for (let channel = 0; channel < 2; channel++) {
      for (const value of output.getChannelData(channel)) maximum = Math.max(maximum, Math.abs(value));
    }
    return maximum;
  });
  console.log("Stress peak at full volume:", peak.toFixed(4));
  expect(peak).toBeGreaterThan(.1);
  expect(peak).toBeLessThan(.85);
});

test("the opening preserves the supplied stereo dynamics and shares peak protection", async ({ page }, info) => {
  await page.goto("http://127.0.0.1:4174/mateus-portfolio/#hero");
  const statistics = await page.evaluate(async () => {
    const scorePath = "/mateus-portfolio/src/lib/audioScore.ts";
    const synthesisPath = "/mateus-portfolio/src/lib/audioSynthesis.ts";
    const { score } = await import(scorePath);
    const { createSoundGraph, renderSampleCue, SampleLibrary } = await import(synthesisPath);
    const response = await fetch("/mateus-portfolio/audio/opening-industrial.mp3");
    const reference = await response.arrayBuffer();
    const rate = 48_000;
    const run = async (volume: number, stress: boolean) => {
      const context = new OfflineAudioContext(2, rate * 11, rate);
      const source = context.createBufferSource();
      const buffer = await context.decodeAudioData(reference.slice(0));
      source.buffer = buffer;
      const graph = createSoundGraph(context, volume);
      source.connect(graph.openingMix);
      source.start();
      if (stress) {
        const bank = await new SampleLibrary(context).get();
        for (let index = 0; index < 24; index++) {
          const time = 4 + index * .11;
          for (const cue of [score.achievement, score.block, score.primary_click, score.project_reveal]) {
            renderSampleCue(graph, cue, bank, () => {}, time);
          }
        }
      }
      const render = await context.startRendering();
      let peak = 0, deviation = 0, tail = 0;
      for (let channel = 0; channel < render.numberOfChannels; channel++) {
        const samples = render.getChannelData(channel);
        const original = buffer.getChannelData(channel);
        for (let index = 0; index < samples.length; index++) {
          const value = Math.abs(samples[index]);
          peak = Math.max(peak, value);
          if (index < buffer.length) deviation = Math.max(deviation, Math.abs(samples[index] - original[index] * volume * .95));
          else tail = Math.max(tail, value);
        }
      }
      return { peak, deviation, decodedSeconds: buffer.duration, tail, bytes: reference.byteLength };
    };
    return { full: await run(1, false), half: await run(.5, false), simultaneous: await run(1, true) };
  });
  await info.attach("opening-offline", { body: JSON.stringify(statistics, null, 2), contentType: "application/json" });
  expect(statistics.full.bytes).toBe(239_660);
  expect(statistics.full.decodedSeconds).toBeCloseTo(9.917, 3);
  expect(statistics.full.deviation).toBeLessThan(.000001);
  expect(statistics.half.deviation).toBeLessThan(.000001);
  expect(statistics.full.tail).toBeLessThan(.000001);
  expect(statistics.simultaneous.peak).toBeGreaterThan(.4);
  expect(statistics.simultaneous.peak).toBeLessThan(.99);
});

test("opt-in, on-demand Lab sample, mute and gesture resume share one context", async ({ page }) => {
  await page.addInitScript(() => {
    const browser = window as Window & { audioContexts?: AudioContext[]; startedSamples?: number };
    browser.audioContexts = [];
    browser.startedSamples = 0;
    const Original = window.AudioContext;
    window.AudioContext = class extends Original {
      constructor() {
        super();
        browser.audioContexts?.push(this);
      }
      override createBufferSource() {
        const node = super.createBufferSource();
        const start = node.start.bind(node);
        node.start = (...args) => { browser.startedSamples = (browser.startedSamples ?? 0) + 1; start(...args); };
        return node;
      }
    };
  });
  const requests: string[] = [];
  const playback = () => page.evaluate(() => {
    const browser = window as Window & { audioContexts: AudioContext[]; startedSamples: number };
    return { contexts: browser.audioContexts.length, state: browser.audioContexts[0]?.state, starts: browser.startedSamples };
  });
  page.on("request", (request) => {
    if (request.url().includes("/audio/samples/")) requests.push(request.url().split("/").at(-1)!);
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await expect(page.getByRole("button", { name: "Som desligado" })).toBeVisible();
  expect(await playback()).toMatchObject({ contexts: 0, starts: 0 });
  expect(requests).toEqual([]);
  await page.getByRole("button", { name: "Som desligado" }).click();
  await expect.poll(() => requests.length).toBe(6);
  expect(requests).not.toContain("scrape.ogg");
  expect(requests.every((name) => name.endsWith(".ogg"))).toBe(true);
  await expect.poll(async () => (await playback()).starts).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Abrir portfólio" }).click();
  await page.getByRole("button", { name: "Configurações de áudio" }).click();
  await page.getByRole("combobox", { name: "Efeito para teste" }).selectOption("block");
  await page.getByRole("button", { name: "Ouvir efeito" }).click();
  await expect.poll(() => requests.filter((name) => name === "scrape.ogg").length).toBe(1);
  await page.getByRole("button", { name: "Som ligado" }).click();
  await expect.poll(async () => (await playback()).state).toBe("suspended");
  const suspended = await playback();
  await expect(page.getByRole("button", { name: "Ouvir efeito" })).toBeDisabled();
  expect(suspended.contexts).toBe(1);
  await page.getByRole("button", { name: "Som desligado" }).click();
  await expect.poll(async () => (await playback()).state).toBe("running");
  await expect.poll(async () => (await playback()).starts).toBeGreaterThan(suspended.starts);
  expect((await playback()).contexts).toBe(1);
  expect(requests).toHaveLength(7);
  const bytes = () => page.evaluate(() => performance.getEntriesByType("resource").reduce((sum, resource) =>
    sum + (resource instanceof PerformanceResourceTiming && resource.name.includes("/audio/samples/") ? resource.encodedBodySize : 0), 0));
  await expect.poll(bytes).toBe(65751);
  await page.evaluate(async () => {
    const browser = window as Window & { audioContexts: AudioContext[] };
    await browser.audioContexts[0].suspend();
  });
  await expect.poll(async () => (await playback()).state).toBe("suspended");
  // A real click resumes the interrupted context while the sound preference stays enabled.
  await page.getByRole("button", { name: "Ouvir efeito" }).click();
  await expect.poll(async () => (await playback()).state).toBe("running");
  expect((await playback()).contexts).toBe(1);
});

test("Opus failure uses the MP3 fallback", async ({ page }) => {
  await page.route(/audio\/samples\/.*\.ogg$/, route => route.abort());
  const fallback: string[] = [];
  page.on("response", response => {
    if (response.url().includes("/audio/samples/") && response.url().endsWith(".mp3") && response.ok()) fallback.push(response.url());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await page.getByRole("button", { name: "Som desligado" }).click();
  await expect.poll(() => fallback.length).toBe(6);
  expect(fallback.some(url => url.endsWith("/click.mp3"))).toBe(true);
  expect(fallback.every(url => !url.endsWith("/scrape.mp3"))).toBe(true);
});
