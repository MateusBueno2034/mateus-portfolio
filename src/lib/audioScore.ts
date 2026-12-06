export const sampleNames = ["scrape", "slide", "latch", "impact", "air", "bed", "click"] as const;
export type SampleName = typeof sampleNames[number];
export type SoundBus = "ambience" | "cinematic" | "interface" | "lab";
export interface Layer {
  sample: SampleName;
  at: number;
  level: number;
  rate?: number;
  from?: number;
  length?: number;
  pan?: number;
  cutoff?: number;
  attack?: number;
  tail?: number;
}

export interface SampleCue {
  bus: SoundBus;
  send: number;
  layers: readonly Layer[];
}

const L = (sample: SampleName, at: number, level: number, settings: Omit<Layer, "sample" | "at" | "level"> = {}): Layer =>
  ({ sample, at, level, ...settings });
const mechanics = (layers: Layer[], send: number): SampleCue =>
  ({ bus: "cinematic", layers, send });
const feedback = (sample: SampleName, from: number, length: number, level: number, rate = 1, cutoff = 6000): SampleCue =>
  ({ bus: "interface", send: 0.04, layers: [L(sample, 0, level, { from, length, rate, cutoff })] });

const projectReveal = mechanics([
  L("latch", 0, .50, { length: .44 }),
  L("slide", .07, .25, { from: 1.07, length: .48, rate: 1.14, pan: .18, cutoff: 3250 }),
  L("impact", .13, .24, { length: .28, rate: .85, cutoff: 1650 }),
], .14);
export const criticalSamples = ["bed", "air", "click", "latch", "slide", "impact"] as const satisfies readonly SampleName[];
const lab = (cue: SampleCue): SampleCue => ({ ...cue, bus: "lab" });

export const score = {
  camera_move: mechanics([L("air", 0, .28, { rate: .76, pan: -.28 }), L("slide", .085, .18, { from: .12, length: .52, rate: 1.08, pan: .22, cutoff: 3200 })], .14),
  section_transition: mechanics([L("slide", 0, .17, { from: .12, length: .32, rate: 1.32, cutoff: 2900 }), L("impact", .15, .17, { length: .16, rate: 1.12, cutoff: 1750 })], .09),
  project_reveal: projectReveal,
  hover: feedback("click", .036, .073, .065, 1.19, 3800),
  primary_click: feedback("click", .033, .13, .46, 1.05, 5400),
  activate: feedback("click", 0, .37, .46),
  confirm: feedback("latch", 0, .19, .45, 1.23),
  dismiss: feedback("slide", .38, .22, .31, 1.35, 3100),
  navigate: feedback("air", .03, .23, .27, 1.45, 4500),
  "menu-open": feedback("slide", .1, .31, .33, 1.39),
  "menu-close": feedback("latch", .16, .24, .4, .91),
  project: projectReveal,
  experiment: lab(mechanics([L("latch", 0, .43, { rate: 1.22 }), L("air", .08, .19, { rate: 1.2 })], .12)),
  achievement: mechanics([L("latch", 0, .38, { rate: 1.3 }), L("impact", .095, .3, { rate: 1.7, cutoff: 4700, pan: .21 }), L("bed", .14, .16, { length: .86, tail: .45 })], .28),
  "game-start": lab(mechanics([L("impact", 0, .31, { rate: 1.23, cutoff: 3900 }), L("latch", .1, .38, { rate: 1.12 })], .12)),
  "game-over": lab(feedback("impact", .005, .64, .39, .74, 1750)),
  success: lab(mechanics([L("latch", 0, .38, { rate: 1.2 }), L("latch", .09, .31, { rate: 1.56, from: .13, pan: .16 })], .16)),
  error: lab(feedback("impact", .012, .29, .29, .81, 1450)),
  move: lab(feedback("latch", .03, .075, .24, 1.42, 4350)),
  rotate: lab(feedback("slide", .28, .18, .28, 1.57, 4300)),
  drop: lab(feedback("impact", 0, .24, .45, .9, 3650)),
  lock: lab(feedback("latch", 0, .18, .41, 1.06)),
  line: lab(mechanics([L("latch", 0, .46, { rate: 1.32 }), L("air", .07, .25, { rate: 1.38 })], .13)),
  progress: lab(feedback("latch", .035, .16, .34, 1.47)),
  hit: lab(feedback("impact", 0, .13, .39, 1.65, 3650)),
  wall: lab(feedback("latch", .02, .084, .26, .85, 2700)),
  point: lab(mechanics([L("impact", 0, .36, { rate: 1.4, length: .27 }), L("latch", .08, .32, { rate: 1.49, length: .26 })], .1)),
  block: lab(mechanics([L("impact", 0, .3, { length: .14, rate: 1.27 }), L("scrape", .04, .13, { length: .14, cutoff: 3200 })], .035)),
  life: lab(feedback("impact", .02, .49, .36, .72, 2000)),
  card: lab(feedback("air", 0, .14, .32, 1.63, 5500)),
  pair: lab(mechanics([L("air", 0, .29, { rate: 1.52 }), L("latch", .07, .35, { rate: 1.7 })], .11)),
  type: lab(feedback("click", .034, .11, .16, 1.64, 4800)),
  clear: lab(feedback("slide", .53, .33, .34, 1.04, 3600)),
} satisfies Record<string, SampleCue>;

export type SoundName = keyof typeof score;
