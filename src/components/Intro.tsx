import { ArrowRight, Volume2, VolumeX, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type MutableRefObject } from "react";
import { useReducedMotion } from "motion/react";
import { useAudio } from "../lib/audio";
import { CHARGE_DECAY_TIME, INITIALIZE_TIME, openingChapter, openingChapters, openingTiming } from "../lib/opening";

export interface IntroSignal {
  progress: number;
  releasedAt: number;
  openedAt: number;
}

type Phase = "ready" | "charging" | "decay" | "release";
type Input = "pointer" | "keyboard" | "assisted";

export function Intro({ signal, onLanding, onExit }: {
  signal: MutableRefObject<IntroSignal>;
  onLanding: () => void;
  onExit: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const animation = useRef(0);
  const input = useRef<Input | null>(null);
  const phaseRef = useRef<Phase>("ready");
  const landed = useRef(false);
  const completed = useRef(false);
  const reduced = useReducedMotion() ?? false;
  const [phase, setPhase] = useState<Phase>("ready");
  const [chapter, setChapter] = useState(0);
  const { enabled, toggle, prepareOpening, startOpening, cancelOpening, play } = useAudio();

  const changePhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);
  const update = useCallback((progress: number) => {
    signal.current.progress = progress;
    meter.current?.style.setProperty("--charge", progress.toFixed(3));
    window.dispatchEvent(new Event("portfolio:render"));
  }, [signal]);

  const interrupt = useCallback(() => {
    if (phaseRef.current !== "charging") return;
    input.current = null;
    cancelAnimationFrame(animation.current);
    const stored = signal.current.progress;
    const start = performance.now();
    cancelOpening(CHARGE_DECAY_TIME / 1000);
    changePhase("decay");
    const decay = (now: number) => {
      const age = Math.max(0, Math.min(1, (now - start) / CHARGE_DECAY_TIME));
      update(stored * (1 - age) ** 2);
      if (age < 1) animation.current = requestAnimationFrame(decay);
      else changePhase("ready");
    };
    animation.current = requestAnimationFrame(decay);
  }, [cancelOpening, changePhase, signal, update]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const priorFocus = document.activeElement;
    const overflow = document.body.style.overflow;
    const visibility = () => {
      if (!document.hidden) return;
      interrupt();
      if (phaseRef.current === "release" || phaseRef.current === "decay") cancelOpening();
    };
    element.showModal();
    document.body.style.overflow = "hidden";
    element.querySelector<HTMLElement>("[data-intro-focus]")?.focus({ preventScroll: true });
    window.addEventListener("blur", interrupt);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(animation.current);
      if (!completed.current) cancelOpening();
      window.removeEventListener("blur", interrupt);
      document.removeEventListener("visibilitychange", visibility);
      if (element.open) element.close();
      document.body.style.overflow = overflow;
      const target = !landed.current && priorFocus instanceof HTMLElement && priorFocus !== document.body && priorFocus.isConnected
        ? priorFocus : document.getElementById("hero-title");
      target?.focus({ preventScroll: true });
    };
  }, [cancelOpening, interrupt]);

  useEffect(() => {
    if (enabled && !reduced) prepareOpening();
  }, [enabled, reduced, prepareOpening]);

  const skip = () => {
    cancelOpening();
    onExit();
  };

  const initialize = (method: Input) => {
    if (phaseRef.current === "charging" || phaseRef.current === "release") return;
    if (reduced) {
      play("confirm");
      onExit();
      return;
    }
    cancelAnimationFrame(animation.current);
    input.current = method;
    changePhase("charging");
    const start = performance.now();
    startOpening(start);
    const stored = signal.current.progress;
    const advance = (now: number) => {
      const elapsed = Math.max(0, Math.min(1, (now - start) / INITIALIZE_TIME));
      const progress = Math.max(stored * Math.exp(-elapsed * 12), elapsed ** 1.23);
      update(progress);
      if (elapsed < 1) {
        animation.current = requestAnimationFrame(advance);
        return;
      }
      input.current = null;
      const release = start + INITIALIZE_TIME;
      signal.current.releasedAt = release;
      changePhase("release");
      let landing = false;
      let currentChapter = 0;
      const sequence = (time: number) => {
        const elapsed = time - release;
        const next = openingChapter(elapsed);
        if (currentChapter !== next) {
          currentChapter = next;
          setChapter(next);
        }
        if (!landing && elapsed >= openingTiming.landing) {
          landing = true;
          landed.current = true;
          onLanding();
        }
        if (elapsed >= openingTiming.exit) {
          completed.current = true;
          onExit();
        } else animation.current = requestAnimationFrame(sequence);
      };
      animation.current = requestAnimationFrame(sequence);
    };
    animation.current = requestAnimationFrame(advance);
  };

  return (
    <dialog ref={dialog} className="intro-dialog intro-shell intro-cinematic" aria-labelledby="intro-heading"
      aria-describedby="intro-instructions" data-phase={phase} data-condensed={reduced} data-chapter={chapter}
      onCancel={(event) => { event.preventDefault(); skip(); }}>
      <div className="intro-layout">
        <header className="intro-header">
          <span className="intro-signature">Mateus Bueno</span>
          <div className="intro-controls">
            <button type="button" className="intro-quiet" aria-pressed={enabled} onClick={toggle}>
              {enabled ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
              <span>Som {enabled ? "ligado" : "desligado"}</span>
            </button>
            <button type="button" className="intro-quiet" onClick={skip}>Pular <X size={16} aria-hidden="true" /></button>
          </div>
        </header>
        <div className="intro-copy">
          <p className="intro-kicker">Portfólio de desenvolvimento</p>
          <h1 id="intro-heading">Sistema em<br />formação<span>.</span></h1>
          <p id="intro-instructions">{reduced ? "Engenharia de Software e projetos web de Mateus Henrique Bueno de Carvalho." : "Segure com o ponteiro, Espaço ou Enter. Também é possível iniciar sem segurar."}</p>
          <div className="intro-actions">
            <button type="button" className="intro-start" data-intro-focus data-audio-hover aria-disabled={phase === "release"}
              onContextMenu={(event) => { if (!reduced) event.preventDefault(); }}
              onPointerDown={(event) => {
                if (reduced || !event.isPrimary || event.button !== 0 || phaseRef.current === "release") return;
                event.currentTarget.setPointerCapture(event.pointerId);
                initialize("pointer");
              }}
              onPointerUp={() => { if (input.current === "pointer") interrupt(); }}
              onPointerCancel={() => { if (input.current === "pointer") interrupt(); }}
              onLostPointerCapture={() => { if (input.current === "pointer") interrupt(); }}
              onKeyDown={(event) => {
                if (reduced || (event.key !== " " && event.key !== "Enter")) return;
                event.preventDefault();
                if (!event.repeat) initialize("keyboard");
              }}
              onKeyUp={(event) => {
                if (reduced || (event.key !== " " && event.key !== "Enter")) return;
                event.preventDefault();
                if (input.current === "keyboard") interrupt();
              }}
              onBlur={() => { if (input.current === "keyboard") interrupt(); }}
              onClick={(event) => { if (reduced || event.detail === 0) initialize("assisted"); }}>
              {reduced ? "Abrir portfólio" : phase === "release" ? openingChapters[chapter].phase : phase === "charging" ? "Carregando sistema" : "Segure para inicializar"}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
            {!reduced && <button type="button" className="intro-assist" disabled={phase === "charging" || phase === "release"} onClick={() => initialize("assisted")}>Iniciar sem segurar</button>}
          </div>
          <div className="intro-meter intro-progress" ref={meter} aria-hidden="true" />
          <span role="status" className="sr-only">{phase === "release" ? "Carga completa. Iniciando sequência de abertura." : ""}</span>
        </div>
      </div>
    </dialog>
  );
}
