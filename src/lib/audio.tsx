import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { audioManager, type SoundName } from "./audioManager";

type AudioContextValue = {
  enabled: boolean;
  volume: number;
  toggle: () => void;
  setVolume: (volume: number) => void;
  play: (sound: SoundName, position?: number) => void;
  prepareOpening: () => void;
  startOpening: (visualTime: number) => void;
  cancelOpening: (fadeSeconds?: number) => void;
};

const AudioContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(audioManager.isEnabled());
  const [volume, setVolumeState] = useState(audioManager.getVolume());
  const toggle = useCallback(() => {
    const next = !enabled;
    audioManager.setEnabled(next);
    setEnabled(next);
    if (next) audioManager.play("activate");
  }, [enabled]);
  const setVolume = useCallback((next: number) => {
    audioManager.setVolume(next);
    setVolumeState(next);
  }, []);
  const play = useCallback((sound: SoundName, position?: number) => audioManager.play(sound, position), []);
  useEffect(() => {
    if (!enabled) return;
    const hover = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
      const control = event.target.closest("[data-audio-hover]");
      if (!control || (event.relatedTarget instanceof Node && control.contains(event.relatedTarget))) return;
      play("hover", event.clientX / innerWidth * 2 - 1);
    };
    document.addEventListener("pointerover", hover, { passive: true });
    return () => document.removeEventListener("pointerover", hover);
  }, [enabled, play]);
  const prepareOpening = useCallback(() => audioManager.prepareOpening(), []);
  const startOpening = useCallback((visualTime: number) => audioManager.startOpening(visualTime), []);
  const cancelOpening = useCallback((fadeSeconds?: number) => audioManager.cancelOpening(fadeSeconds), []);
  const value = useMemo(
    () => ({ enabled, volume, toggle, setVolume, play, prepareOpening, startOpening, cancelOpening }),
    [enabled, volume, toggle, setVolume, play, prepareOpening, startOpening, cancelOpening],
  );
  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
}

export function useAudio() {
  const context = useContext(AudioContext);
  if (!context) throw new Error("useAudio deve ser usado dentro de AudioProvider.");
  return context;
}
