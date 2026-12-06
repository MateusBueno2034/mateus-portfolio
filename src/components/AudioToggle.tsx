import { Volume2, VolumeX, Play, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAudio } from "../lib/audio";
import type { SoundName } from "../lib/audioManager";

const samples: readonly (readonly [SoundName, string])[] = [
  ["camera_move", "Movimento de câmera"], ["section_transition", "Mudança de seção"], ["confirm", "Confirmação"], ["menu-open", "Abertura de menu"],
  ["navigate", "Navegação"], ["project", "Projeto"], ["experiment", "Experimento"],
  ["achievement", "Conquista"], ["game-start", "Início de jogo"], ["hit", "Colisão"],
  ["block", "Bloco"], ["line", "Linha"], ["card", "Carta"], ["type", "Digitação"], ["clear", "Limpeza"],
];

export function AudioToggle({ id = "portfolio-volume" }: { id?: string }) {
  const { enabled, volume, toggle, setVolume, play } = useAudio();
  const [open, setOpen] = useState(false);
  const [sample, setSample] = useState<SoundName>("confirm");
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !wrapper.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  return (
    <div ref={wrapper} className="audio-control" onKeyDown={(event) => {
      if (open && event.key === "Escape") { event.stopPropagation(); close(); }
    }}>
      <button ref={trigger} type="button" onClick={() => setOpen(!open)} aria-label="Configurações de áudio"
        aria-expanded={open} aria-controls={open ? `${id}-panel` : undefined}
        className="focus-state inline-flex min-h-11 min-w-11 items-center justify-center border border-[var(--border)]">
        {enabled ? <Volume2 size={17} aria-hidden="true" /> : <VolumeX size={17} aria-hidden="true" />}
      </button>
      {open && (
        <div id={`${id}-panel`} className="audio-panel" role="group" aria-label="Efeitos sonoros">
          <div className="audio-panel-top">
            <button type="button" aria-pressed={enabled} onClick={toggle} className="focus-state audio-switch">Som {enabled ? "ligado" : "desligado"}</button>
            <button type="button" className="focus-state audio-close" aria-label="Fechar configurações de áudio" onClick={close}><X size={17} aria-hidden="true" /></button>
          </div>
          <label htmlFor={id}>Volume <span>{Math.round(volume * 100)}%</span></label>
          <input id={id} type="range" min="0" max="1" step="0.01" value={volume}
            onChange={(event) => setVolume(Number(event.target.value))} disabled={!enabled} />
          <div className="audio-sample">
            <select aria-label="Efeito para teste" value={sample} onChange={(event) => setSample(event.target.value as SoundName)}>
              {samples.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
            <button type="button" aria-label="Ouvir efeito" onClick={() => play(sample)} disabled={!enabled} className="focus-state"><Play size={17} aria-hidden="true" /></button>
          </div>
        </div>
      )}
    </div>
  );
}
