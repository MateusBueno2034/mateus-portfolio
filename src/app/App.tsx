import { useEffect, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { Navbar } from "../components/Navbar";
import { Hero } from "../components/Hero";
import { About } from "../components/About";
import { Technologies } from "../components/Technologies";
import { Projects } from "../components/Projects";
import { Lab } from "../components/lab/Lab";
import { Courses } from "../components/Courses";
import { Contact } from "../components/Contact";
import { Footer } from "../components/Footer";
import { Intro, type IntroSignal } from "../components/Intro";
import { AchievementProvider } from "../lib/achievements";
import { ThemeProvider } from "../lib/theme";
import { AudioProvider } from "../lib/audio";
import { AmbientWorld } from "../components/AmbientWorld";
import { graphicsOptions, readGraphics, saveGraphics, type GraphicsMode } from "../lib/graphics";

export default function App() {
  const introSignal = useRef<IntroSignal>({ progress: 0, releasedAt: 0, openedAt: 0 });
  const [introOpen, setIntroOpen] = useState(() => !window.location.hash);
  const [landing, setLanding] = useState(false);
  const [deepOpening, setDeepOpening] = useState(() => Boolean(window.location.hash));
  const [graphics, setGraphics] = useState(readGraphics);

  const openIntro = () => {
    introSignal.current = { progress: 0, releasedAt: 0, openedAt: 0 };
    setLanding(false);
    setIntroOpen(true);
  };

  const updateGraphics = (mode: GraphicsMode) => {
    setGraphics(mode);
    saveGraphics(mode);
  };

  const landOnHero = () => {
    document.getElementById("hero")?.scrollIntoView({ block: "start", behavior: "instant" });
    setLanding(true);
  };

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    const target = hash && document.getElementById(hash);
    if (target) target.scrollIntoView({ block: "start", behavior: "instant" });
    const timer = window.setTimeout(() => setDeepOpening(false), 1700);
    return () => clearTimeout(timer);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AchievementProvider>
        <ThemeProvider>
          <AudioProvider>
            <AmbientWorld introOpen={introOpen} signal={introSignal} graphics={graphics} />
            <div className="site-content" data-intro-open={introOpen} data-landing={landing}>
              <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-20 focus:z-[70] focus:min-h-11 focus:bg-[var(--surface-elevated)] focus:px-4 focus:py-3 focus:text-sm">Pular para o conteúdo</a>
              <Navbar />
              <main id="main-content" tabIndex={-1}>
                <Hero />
                <Projects />
                <About />
                <Technologies />
                <Lab />
                <Courses />
                <Contact />
              </main>
              <Footer>
                <button type="button" onClick={openIntro} className="focus-state footer-intro" aria-haspopup="dialog">Revisitar abertura</button>
                <label className="graphics-setting">
                  Qualidade 3D
                  <select id="graphics-quality" value={graphics} onChange={(event) => updateGraphics(event.target.value as GraphicsMode)} className="focus-state">
                    {Object.entries(graphicsOptions).map(([mode, label]) => <option key={mode} value={mode}>{label}</option>)}
                  </select>
                </label>
              </Footer>
            </div>
            {deepOpening && !introOpen && <div className="deep-opening" aria-hidden="true"><img src={`${import.meta.env.BASE_URL}world/still-desktop.webp`} alt="" /> Sistema em formação</div>}
            {introOpen && <Intro signal={introSignal} onLanding={landOnHero} onExit={() => setIntroOpen(false)} />}
          </AudioProvider>
        </ThemeProvider>
      </AchievementProvider>
    </MotionConfig>
  );
}
