import type { Page } from "@playwright/test";

interface VoiceMark {
  start: number;
  end: number;
  offset: number;
  stop?: number;
}

interface Mark {
  phase: string;
  at: number;
}

interface AudioTrace {
  tracks: VoiceMark[];
  phases: Mark[];
  levels: { peak: number; at: number }[];
}

type InstrumentedWindow = Window & { openingTrace: AudioTrace };

export async function traceOpening(page: Page) {
  await page.addInitScript(() => {
    const trace: AudioTrace = { tracks: [], phases: [], levels: [] };
    (window as InstrumentedWindow).openingTrace = trace;
    const clock = (audio: AudioContext, time: number) => {
      const stamp = audio.getOutputTimestamp();
      return stamp.contextTime && stamp.performanceTime
        ? stamp.performanceTime + (time - stamp.contextTime) * 1000
        : performance.now() + (time - audio.currentTime) * 1000;
    };
    const connect = AudioNode.prototype.connect;
    const connectTo = connect as (this: AudioNode, destination: AudioNode, output?: number, input?: number) => AudioNode;
    let watching = false;
    AudioNode.prototype.connect = function (destination: AudioNode, output?: number, input?: number) {
      const audio = this.context;
      if (!watching && audio instanceof AudioContext && destination === audio.destination) {
        watching = true;
        const analyser = audio.createAnalyser();
        analyser.fftSize = 512;
        connectTo.call(this, analyser);
        const samples = new Float32Array(analyser.fftSize);
        const sample = () => {
          analyser.getFloatTimeDomainData(samples);
          const end = audio.currentTime;
          const peak = samples.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
          trace.levels.push({ at: clock(audio, end - samples.length / (2 * audio.sampleRate)), peak });
          requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      }
      return connectTo.call(this, destination, output, input);
    } as typeof connect;
    const tracks = new WeakMap<AudioBufferSourceNode, VoiceMark>();
    const start = AudioBufferSourceNode.prototype.start;
    const stop = AudioBufferSourceNode.prototype.stop;
    AudioBufferSourceNode.prototype.start = function (when = 0, offset = 0, duration) {
      if (this.buffer && this.buffer.duration > 9.8) {
        const audio = this.context as AudioContext;
        const at = Math.max(when, audio.currentTime);
        const seconds = duration ?? this.buffer.duration - offset;
        const track = { start: clock(audio, at), end: clock(audio, at + seconds), offset };
        tracks.set(this, track);
        trace.tracks.push(track);
      }
      if (duration === undefined) start.call(this, when, offset);
      else start.call(this, when, offset, duration);
    };
    AudioBufferSourceNode.prototype.stop = function (when = 0) {
      const active = tracks.get(this);
      const audio = this.context as AudioContext;
      if (active) active.stop = clock(audio, Math.max(when, audio.currentTime));
      stop.call(this, when);
    };
    window.addEventListener("DOMContentLoaded", () => {
      new MutationObserver(() => {
        const phase = document.querySelector<HTMLDialogElement>(".intro-dialog")?.dataset.phase ?? "closed";
        if (trace.phases.at(-1)?.phase !== phase) trace.phases.push({ phase, at: performance.now() });
      }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-phase"] });
    });
  });
}

export const readOpening = (page: Page) => page.evaluate(() => (window as InstrumentedWindow).openingTrace);

export async function enableOpeningSound(page: Page) {
  const decoded = page.waitForResponse(response => response.url().endsWith("/audio/opening-industrial.mp3") && response.ok());
  await page.getByRole("button", { name: "Som desligado" }).click();
  await (await decoded).finished();
}
