export const graphicsOptions = {
  auto: "Automático",
  low: "Baixo",
  medium: "Médio",
  high: "Alto",
} as const;

export type GraphicsMode = keyof typeof graphicsOptions;
export type GraphicsTier = Exclude<GraphicsMode, "auto">;

export const graphicsTiers = {
  low: { dpr: 1, particles: 64, fps: 30, detail: 0, antialias: false },
  medium: { dpr: 1.25, particles: 160, fps: 45, detail: 1, antialias: true },
  high: { dpr: 1.65, particles: 360, fps: 60, detail: 2, antialias: true },
} as const;

const storageKey = "mateus-portfolio-graphics";

export function readGraphics(): GraphicsMode {
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored && Object.hasOwn(graphicsOptions, stored)) return stored as GraphicsMode;
  } catch { /* The default also works without storage. */ }
  return "auto";
}

export function saveGraphics(mode: GraphicsMode) {
  try { localStorage.setItem(storageKey, mode); } catch { /* Session-only preference. */ }
}
