export const worldSections = ["hero", "projetos", "sobre", "tecnologias", "lab", "cursos", "contato"] as const;
export type WorldSection = typeof worldSections[number];

type SceneMessage =
  | { type: "focus"; section: WorldSection; id: string }
  | { type: "lab"; open: boolean };

const eventName = "portfolio:scene";

function emit(message: SceneMessage) {
  window.dispatchEvent(new CustomEvent<SceneMessage>(eventName, { detail: message }));
}

export function emitSceneFocus(section: WorldSection, id: string) {
  emit({ type: "focus", section, id });
}

export function emitLabState(open: boolean) {
  emit({ type: "lab", open });
}

export function subscribeToScene(callback: (message: SceneMessage) => void) {
  const listener = (event: Event) => callback((event as CustomEvent<SceneMessage>).detail);
  window.addEventListener(eventName, listener);
  return () => window.removeEventListener(eventName, listener);
}
