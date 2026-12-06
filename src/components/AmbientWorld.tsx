import { lazy, Suspense, useEffect, useRef, useState, type MutableRefObject } from "react";
import { OptionalFeatureBoundary } from "./OptionalFeatureBoundary";
import { audioManager } from "../lib/audioManager";
import { useReducedMotion } from "motion/react";
import { subscribeToScene, worldSections, type WorldSection } from "../lib/sceneEvents";
import type { GraphicsMode } from "../lib/graphics";
import type { IntroSignal } from "./Intro";
import type { CSSProperties } from "react";
import type { WorldInput } from "./3d/PortfolioScene";

const PortfolioScene = lazy(() => import("./3d/PortfolioScene"));
const accents: Record<WorldSection, string> = {
  hero: "#ccab7b", sobre: "#aabea5", tecnologias: "#a5c2b7", projetos: "#cfac81",
  lab: "#c18c76", cursos: "#b8baa3", contato: "#ddc1a0",
};

export function AmbientWorld({ introOpen, signal, graphics }: {
  introOpen: boolean;
  signal: MutableRefObject<IntroSignal>;
  graphics: GraphicsMode;
}) {
  const reduced = useReducedMotion() ?? false;
  const [ready, setReady] = useState(false);
  const [section, setSection] = useState<WorldSection>("hero");
  const previousSection = useRef<WorldSection | null>(null);
  const input = useRef<WorldInput>({ journey: 0, distance: 0, x: 0, y: 0, progress: {}, activity: 0, labOpen: false, focus: {} });

  useEffect(() => {
    if (reduced || ready) return;
    if (introOpen) {
      setReady(true);
      return;
    }
    let idle: number | undefined;
    const timer = window.setTimeout(() => {
      if ("requestIdleCallback" in window) {
        idle = window.requestIdleCallback(() => setReady(true), { timeout: 2000 });
      } else {
        setReady(true);
      }
    }, 1100);
    return () => {
      clearTimeout(timer);
      if (idle !== undefined) window.cancelIdleCallback(idle);
    };
  }, [introOpen, ready, reduced]);

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const sections = worldSections.map((id) => ({ id, element: document.getElementById(id) }));
    const wake = () => {
      input.current.activity = performance.now();
      window.dispatchEvent(new Event("portfolio:render"));
    };
    const update = () => {
      frame = 0;
      const height = innerHeight;
      let journey = 0;
      sections.forEach(({ id, element }, index) => {
        if (!element) return;
        const { top, height: length } = element.getBoundingClientRect();
        input.current.progress[id] = Math.min(1, Math.max(0, (height * .70 - top) / Math.max(height, length)));
        if (index && !introOpen) {
          const approach = Math.min(1, Math.max(0, (height * .66 - top) / (height * .57)));
          if (approach > 0) journey = index - 1 + approach * approach * (3 - 2 * approach);
        }
      });
      input.current.journey = journey;
      const active = worldSections[Math.round(journey)];
      if (!introOpen && previousSection.current && previousSection.current !== active) {
        const direction = worldSections.indexOf(active) - worldSections.indexOf(previousSection.current);
        audioManager.play("section_transition", Math.sign(direction) * .32);
      }
      previousSection.current = active;
      setSection(active);
      wake();
    };
    const queueUpdate = () => { if (!frame) frame = requestAnimationFrame(update); };
    const pointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      input.current.x = event.clientX / innerWidth * 2 - 1;
      input.current.y = 1 - event.clientY / innerHeight * 2;
      wake();
    };
    const unsubscribe = subscribeToScene((message) => {
      if (message.type === "focus") input.current.focus[message.section] = message.id;
      else input.current.labOpen = message.open;
      wake();
    });
    const resize = new ResizeObserver(queueUpdate);
    sections.forEach(({ element }) => {
      if (element) resize.observe(element);
    });
    queueUpdate();
    window.addEventListener("scroll", queueUpdate, { passive: true });
    window.addEventListener("resize", queueUpdate);
    window.addEventListener("pointermove", pointer, { passive: true });
    return () => {
      unsubscribe();
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queueUpdate);
      window.removeEventListener("resize", queueUpdate);
      window.removeEventListener("pointermove", pointer);
    };
  }, [reduced, introOpen]);

  return (
    <div className="portfolio-world" data-opening={introOpen} data-condensed={reduced} data-section={section} aria-hidden="true" style={{ "--world-accent": accents[section] } as CSSProperties}>
      <div className="world-atmosphere" />
      {!reduced && ready && (
        <OptionalFeatureBoundary fallback={<div data-world-unavailable />}>
          <Suspense fallback={null}>
            <PortfolioScene section={section} input={input} intro={introOpen} signal={signal} mode={graphics} />
          </Suspense>
        </OptionalFeatureBoundary>
      )}
      {introOpen && <div className="substrate-still"><picture>
        <source media="(max-width: 47.99rem)" srcSet={`${import.meta.env.BASE_URL}world/still-mobile.webp`} />
        <img src={`${import.meta.env.BASE_URL}world/still-desktop.webp`} alt="" fetchPriority="high" />
      </picture></div>}
    </div>
  );
}
