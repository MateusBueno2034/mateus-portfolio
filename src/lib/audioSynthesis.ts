import { sampleNames, type SampleCue, type SampleName, type SoundBus } from "./audioScore";

const floor = 0.0001;
const sampleRoot = `${import.meta.env.BASE_URL}audio/samples/`;

export type SampleBank = ReadonlyMap<SampleName, AudioBuffer>;

export class SampleLibrary {
  private preferOpus = Boolean(document.createElement("audio").canPlayType('audio/ogg; codecs="opus"'));
  private cache = new Map<SampleName, Promise<AudioBuffer>>();

  constructor(private context: BaseAudioContext) {}

  private load(name: SampleName) {
    const cached = this.cache.get(name);
    if (cached) return cached;
    const decode = async (extension: "ogg" | "mp3") => {
      const response = await fetch(`${sampleRoot}${name}.${extension}`);
      if (!response.ok) throw new Error(`Sample ${name}: ${response.status}`);
      return this.context.decodeAudioData(await response.arrayBuffer());
    };
    const task = (this.preferOpus ? decode("ogg").catch(() => decode("mp3")) : decode("mp3")).catch((error) => {
      this.cache.delete(name);
      throw error;
    });
    this.cache.set(name, task);
    return task;
  }

  async get(names: readonly SampleName[] = sampleNames): Promise<SampleBank> {
    const unique = [...new Set(names)];
    return new Map(await Promise.all(unique.map(async (name) => [name, await this.load(name)] as const)));
  }
}

export interface SoundGraph {
  context: BaseAudioContext;
  master: GainNode;
  openingMix: GainNode;
  getRoom(): ConvolverNode;
  buses: Record<SoundBus, GainNode>;
}

export interface Voice {
  stop: (fadeSeconds?: number) => void;
}

export function createSoundGraph(context: BaseAudioContext, volume: number): SoundGraph {
  const master = context.createGain();
  const compressor = context.createDynamicsCompressor();
  const output = context.createGain();
  const peakGuard = context.createWaveShaper();
  const openingMix = context.createGain();
  openingMix.gain.value = volume;
  const makeBus = (gain: number) => {
    const bus = context.createGain();
    bus.gain.value = gain;
    bus.connect(master);
    return bus;
  };
  const buses = { ambience: makeBus(.34), interface: makeBus(.48), cinematic: makeBus(.73), lab: makeBus(.46) };
  master.gain.value = volume;
  compressor.threshold.value = -19;
  compressor.knee.value = 9;
  compressor.ratio.value = 12;
  compressor.attack.value = .003;
  compressor.release.value = .16;
  // Reserve room for the opening mix and the tail of an interface cue to meet.
  output.gain.value = .5;
  peakGuard.curve = Float32Array.from({ length: 2049 }, (_, i) => {
    const value = (i - 1024) * 1.9 / 1024;
    const excess = Math.max(0, Math.abs(value) - .9);
    return Math.sign(value) * (Math.min(Math.abs(value), .9) + .08 * Math.tanh(excess / .08));
  });
  const limiter = context.createWaveShaper();
  limiter.curve = Float32Array.from({ length: 2049 }, (_, i) => {
    const value = (i - 1024) / 1024;
    const excess = Math.max(0, Math.abs(value) - .72);
    return Math.sign(value) * (Math.min(Math.abs(value), .72) + .17 * Math.tanh(excess / .17));
  });
  master.connect(compressor).connect(limiter).connect(output).connect(peakGuard).connect(context.destination);
  // The supplied mix is already mastered. Apply the same volume without recompressing it.
  openingMix.connect(output);
  let room: ConvolverNode | undefined;
  const getRoom = () => {
    if (room) return room;
    room = context.createConvolver();
    const wet = context.createGain();
    wet.gain.value = .27;
    room.connect(wet).connect(master);
    const impulse = context.createBuffer(2, Math.ceil(context.sampleRate * .56), context.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = impulse.getChannelData(channel);
      let seed = 16 + channel * 15;
      let early = 0;
      for (let index = 0; index < data.length; index++) {
        const time = index / context.sampleRate;
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        early = early * .72 + ((seed / 4294967296) * 2 - 1) * .28;
        data[index] = early * Math.exp(-time * 10) * Math.min(1, time / .036);
      }
      data[Math.floor(context.sampleRate * (.025 + channel * .007))] += .68;
      data[Math.floor(context.sampleRate * (.045 - channel * .004))] += .31;
    }
    room.buffer = impulse;
    return room;
  };
  return { context, master, openingMix, getRoom, buses };
}

export function renderSampleCue(
  graph: SoundGraph, cue: SampleCue, samples: SampleBank,
  ended: () => void = () => {}, start = graph.context.currentTime, position = 0,
): Voice {
  const { context } = graph;
  const gate = context.createGain();
  gate.connect(graph.buses[cue.bus]);
  const nodes: AudioNode[] = [gate];
  if (cue.send >= .09) {
    const send = context.createGain();
    send.gain.value = cue.send;
    gate.connect(send).connect(graph.getRoom());
    nodes.push(send);
  }
  const drift = () => Math.random() * 2 - 1;
  const sources: { node: AudioScheduledSourceNode; start: number }[] = [];
  let pending = 0;
  let closed = false;
  const remember = (source: AudioScheduledSourceNode, start: number) => {
    sources.push({ node: source, start });
    nodes.push(source);
    pending++;
    source.onended = () => {
      if (--pending !== 0) return;
      nodes.forEach((node) => node.disconnect());
      ended();
    };
  };

  for (const layer of cue.layers) {
    const buffer = samples.get(layer.sample);
    if (!buffer) continue;
    const rate = (layer.rate ?? 1) * (1 + drift() * .025);
    const at = start + layer.at;
    const offset = layer.from ?? 0;
    const length = Math.min(layer.length ?? buffer.duration, buffer.duration - offset);
    if (length <= 0) continue;
    const duration = length / rate;
    const source = context.createBufferSource();
    const gain = context.createGain();
    const filter = context.createBiquadFilter();
    const panner = context.createStereoPanner?.();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    filter.type = "lowpass";
    filter.frequency.value = layer.cutoff ?? 8300;
    filter.Q.value = .38;
    const attack = Math.min(layer.attack ?? .006, duration * .47);
    const tail = Math.min(layer.tail ?? .085, duration * .49);
    const level = layer.level * (1 + drift() * .065);
    gain.gain.setValueAtTime(floor, at);
    gain.gain.linearRampToValueAtTime(level, at + attack);
    gain.gain.setValueAtTime(level, at + duration - tail);
    gain.gain.exponentialRampToValueAtTime(floor, at + duration);
    source.connect(filter).connect(gain);
    if (panner) {
      panner.pan.value = Math.max(-1, Math.min(1, (layer.pan ?? 0) + position * .5 + drift() * .075));
      gain.connect(panner).connect(gate);
      nodes.push(panner);
    } else gain.connect(gate);
    nodes.push(filter, gain);
    remember(source, at);
    source.start(at, offset, length);
  }

  if (!pending) queueMicrotask(() => { nodes.forEach((node) => node.disconnect()); ended(); });

  return {
    stop(fadeSeconds = .07) {
      if (closed || !pending) return;
      closed = true;
      const now = context.currentTime;
      gate.gain.setValueAtTime(1, now);
      gate.gain.linearRampToValueAtTime(floor, now + fadeSeconds);
      for (const source of sources) source.node.stop(source.start > now ? now : now + fadeSeconds);
    },
  };
}
