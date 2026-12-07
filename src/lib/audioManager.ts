import { criticalSamples, score, type SampleCue, type SoundBus, type SoundName } from "./audioScore";
import { createSoundGraph, renderSampleCue, SampleLibrary, type SoundGraph, type Voice } from "./audioSynthesis";
import { OPENING_DURATION } from "./opening";
import { OpeningAudio } from "./openingAudio";

export type { SoundName } from "./audioScore";

const storage = "mateus-portfolio-audio";
const voiceLimit = 8;
const busLimits: Record<SoundBus, number> = { ambience: 1, interface: 2, cinematic: 3, lab: 3 };
const cooldowns: Partial<Record<SoundName, number>> = { hover: 250, primary_click: 125, camera_move: 750, section_transition: 650, type: 70, move: 80, block: 100 };
const clamp = (value: number) => Math.min(1, Math.max(0, value));

function read(key: string) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function save(key: string, value: string) {
  try { window.localStorage.setItem(key, value); } catch { /* This session still has the choice. */ }
}

class AudioManager {
  private context: AudioContext | null = null;
  private graph: SoundGraph | null = null;
  private library: SampleLibrary | null = null;
  private voices = new Map<Voice, SoundBus>();
  private cinematicUntil = 0;
  private resume: Promise<void> | undefined;
  private lastPlayed = new Map<SoundName, number>();
  private opening = new OpeningAudio();
  private version = 0;
  private enabled = read(storage) === "on";
  private volume = this.initialVolume();
  private timer = 0;

  private initialVolume() {
    const stored = read(`${storage}-volume`);
    const value = stored === null ? .55 : Number(stored);
    return Number.isFinite(value) ? clamp(value) : .55;
  }

  private initialize() {
    if (!this.enabled) return false;
    const gesture = !navigator.userActivation || navigator.userActivation.isActive;
    if (!this.context) {
      if (!gesture) return false;
      const Audio = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Audio) return false;
      let context: AudioContext | undefined;
      try {
        const next = new Audio();
        context = next;
        const graph = createSoundGraph(next, this.volume);
        const library = new SampleLibrary(next);
        next.addEventListener("statechange", () => {
          if (next.state !== "running") this.cancelOpening();
        });
        this.graph = graph;
        this.library = library;
        this.context = next;
      } catch {
        void context?.close().catch(() => {});
        return false;
      }
    }
    if (this.context.state !== "running" && gesture && !this.resume) {
      this.resume = this.context.resume().catch(() => {}).finally(() => { this.resume = undefined; });
    }
    return this.context.state === "running" || gesture;
  }

  isEnabled() { return this.enabled; }
  getVolume() { return this.volume; }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    this.version++;
    save(storage, enabled ? "on" : "off");
    clearTimeout(this.timer);
    if (enabled) {
      if (this.initialize()) {
        this.applyVolume(this.volume, .04);
        void this.library?.get(criticalSamples).catch(() => {});
      }
      return;
    }
    this.cancelOpening();
    this.voices.forEach((_, voice) => voice.stop());
    this.voices.clear();
    this.cinematicUntil = 0;
    this.applyVolume(0, .024);
    this.timer = window.setTimeout(() => {
      if (!this.enabled) void this.context?.suspend().catch(() => {});
    }, 240);
  }

  setVolume(value: number) {
    if (!Number.isFinite(value)) return;
    this.volume = clamp(value);
    save(`${storage}-volume`, String(this.volume));
    if (this.enabled) this.applyVolume(this.volume, .045);
  }

  private applyVolume(value: number, timeConstant: number) {
    if (!this.graph) return;
    const { context, master, openingMix } = this.graph;
    master.gain.setTargetAtTime(value, context.currentTime, timeConstant);
    openingMix.gain.setTargetAtTime(value, context.currentTime, timeConstant);
  }

  private dispatch(cue: SampleCue, position = 0, lowPriority = false) {
    if (!this.initialize() || !this.library || !this.graph) return;
    const version = this.version;
    const graph = this.graph;
    const library = this.library;
    void Promise.all([library.get(cue.layers.map((layer) => layer.sample)), this.resume]).then(([samples]) => {
      if (!this.enabled || graph.context.state !== "running" || version !== this.version) return;
      if (lowPriority && performance.now() < this.cinematicUntil) return;
      const family = [...this.voices].filter(([, bus]) => bus === cue.bus);
      const retire = family.length >= busLimits[cue.bus] ? family[0]?.[0] :
        this.voices.size >= voiceLimit ? [...this.voices].find(([, bus]) => bus !== "cinematic")?.[0] : undefined;
      if (!retire && this.voices.size >= voiceLimit) return;
      if (retire) {
        retire.stop();
        this.voices.delete(retire);
      }
      let voice: Voice | undefined;
      voice = renderSampleCue(graph, cue, samples, () => { if (voice) this.voices.delete(voice); }, graph.context.currentTime, position);
      this.voices.set(voice, cue.bus);
    }).catch(() => { /* A failed optional asset leaves the UI usable. */ });
  }

  prepareOpening() {
    if (this.enabled) void this.opening.prepare(this.context ?? undefined).catch(() => {});
  }

  startOpening(visualTime: number) {
    if (!this.initialize() || !this.graph || !this.context) return;
    this.prioritizeCinema(OPENING_DURATION);
    this.opening.start(this.context, this.graph.openingMix, visualTime, this.resume);
  }

  cancelOpening(fadeSeconds = .065) {
    this.opening.cancel(fadeSeconds);
    this.cinematicUntil = 0;
    this.prioritizeCinema(fadeSeconds * 1000);
  }

  private prioritizeCinema(milliseconds: number) {
    this.cinematicUntil = Math.max(this.cinematicUntil, performance.now() + milliseconds);
    if (!this.graph) return;
    const now = this.graph.context.currentTime;
    const gain = this.graph.buses.interface.gain;
    if (typeof gain.cancelAndHoldAtTime === "function") gain.cancelAndHoldAtTime(now);
    else gain.cancelScheduledValues(now);
    gain.setTargetAtTime(.19, now, .025);
    gain.setTargetAtTime(.48, now + Math.max(0, this.cinematicUntil - performance.now()) / 1000, .12);
  }

  play(name: SoundName, position = 0) {
    if (!this.enabled) return;
    const time = performance.now();
    if (name === "hover" && time < this.cinematicUntil) return;
    const minimum = cooldowns[name] ?? 105;
    if (time - (this.lastPlayed.get(name) ?? -Infinity) < minimum) return;
    this.lastPlayed.set(name, time);
    if (name === "camera_move" || name === "project_reveal" || name === "section_transition") this.prioritizeCinema(650);
    this.dispatch(score[name], position, name === "hover");
  }
}

export const audioManager = new AudioManager();
