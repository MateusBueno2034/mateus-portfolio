import { OPENING_DURATION } from "./opening";

const mixUrl = `${import.meta.env.BASE_URL}audio/opening-industrial.mp3`;
const retryFade = .032;

interface Playback {
  source: AudioBufferSourceNode;
  gain: GainNode;
  start: number;
  end: number;
  attack: number;
  fade?: { at: number; from: number };
}

export class OpeningAudio {
  private bytes?: Promise<ArrayBuffer>;
  private decoding?: Promise<AudioBuffer>;
  private decoded?: AudioBuffer;
  private playing?: Playback;
  private attempt = 0;

  prepare(context?: AudioContext) {
    return context ? this.decode(context) : this.fetchMix();
  }

  private fetchMix() {
    this.bytes ??= fetch(mixUrl).then(response => {
      if (!response.ok) throw new Error(`Opening mix: HTTP ${response.status}`);
      return response.arrayBuffer();
    }).catch(error => {
      this.bytes = undefined;
      throw error;
    });
    return this.bytes;
  }

  private decode(context: AudioContext) {
    if (this.decoded) return Promise.resolve(this.decoded);
    this.decoding ??= this.fetchMix().then(bytes => context.decodeAudioData(bytes.slice(0))).then(buffer => {
      this.decoded = buffer;
      this.bytes = undefined;
      return buffer;
    }).finally(() => {
      this.decoding = undefined;
    });
    return this.decoding;
  }

  start(context: AudioContext, bus: GainNode, visualTime: number, resume?: Promise<void>) {
    const attempt = ++this.attempt;
    const buffered = Boolean(this.decoded);
    this.fade(retryFade);
    void Promise.all([this.decode(context), resume]).then(([buffer]) => {
      if (attempt !== this.attempt || context.state !== "running") return;
      const stamp = context.getOutputTimestamp?.();
      const now = performance.now();
      const rendered = context.currentTime;
      const outputTime = stamp?.contextTime && stamp.performanceTime
        ? stamp.contextTime + (now - stamp.performanceTime) / 1000 : rendered;
      // The output pipeline is already queued when the visitor presses. Keep the initial
      // transient on a warm start and catch up only if decoding took appreciably longer.
      const lead = Math.min(.07, Math.max(0, rendered - outputTime));
      const origin = outputTime + lead + (visualTime - now) / 1000;
      const start = Math.max(origin, context.currentTime, this.playing?.end ?? 0);
      const late = start - origin;
      const offset = !buffered && late > retryFade + .008 ? late : 0;
      const duration = Math.min(buffer.duration - offset, OPENING_DURATION / 1000 - late);
      if (duration <= 0) return;

      const source = context.createBufferSource();
      const gain = context.createGain();
      const attack = offset > .025 ? Math.min(.008, duration / 2) : 0;
      const playback = { source, gain, start, end: start + duration, attack };
      source.buffer = buffer;
      source.connect(gain).connect(bus);
      if (attack) {
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(1, start + attack);
      }
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        if (this.playing === playback) this.playing = undefined;
      };
      this.playing = playback;
      source.start(start, offset, duration);
    }).catch(() => { /* An unavailable soundtrack must never block the opening. */ });
  }

  cancel(seconds = .065) {
    this.attempt++;
    this.fade(seconds);
  }

  private fade(seconds: number) {
    const playback = this.playing;
    if (!playback) return;
    const { source, gain, start, end, fade, attack } = playback;
    const now = source.context.currentTime;
    const stop = Math.min(end, now + seconds);
    if (stop >= end) return;
    if (start >= now) {
      playback.end = now;
      source.stop(now);
      return;
    }
    const level = fade ? fade.from * (end - now) / (end - fade.at) : attack ? Math.min(1, (now - start) / attack) : 1;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(level, now);
    gain.gain.linearRampToValueAtTime(0, stop);
    playback.fade = { at: now, from: level };
    playback.end = stop;
    source.stop(stop);
  }
}
