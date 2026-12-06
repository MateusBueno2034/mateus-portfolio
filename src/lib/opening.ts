export const INITIALIZE_TIME = 3300;
export const CHARGE_DECAY_TIME = 620;

// Milliseconds from the visual unlock. Control states and Web Audio share these markers.
export const openingTiming = {
  unlock: 0,
  separate: 1122,
  reveal: 2244,
  rebuild: 3366,
  camera: 3630,
  approach: 4554,
  landing: 5544,
  exit: 6600,
} as const;

export const LANDING_TIME = openingTiming.exit;
export const OPENING_DURATION = INITIALIZE_TIME + openingTiming.exit;

export const openingChapters = [
  { start: openingTiming.unlock, phase: "Destravamento" },
  { start: openingTiming.separate, phase: "Separação dos módulos" },
  { start: openingTiming.reveal, phase: "Núcleo exposto" },
  { start: openingTiming.rebuild, phase: "Reconfiguração" },
  { start: openingTiming.approach, phase: "Aproximação" },
  { start: openingTiming.landing, phase: "Acesso liberado" },
] as const;

export function openingChapter(elapsed: number) {
  return openingChapters.reduce((active, chapter, index) => elapsed >= chapter.start ? index : active, 0);
}
