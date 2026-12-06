import { Suspense, useEffect, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Color, DataTexture, DirectionalLight, EquirectangularReflectionMapping, FloatType, PMREMGenerator, RGBAFormat, type WebGLRenderTarget } from "three";
import { graphicsTiers, type GraphicsMode, type GraphicsTier } from "../../lib/graphics";
import { worldSections, type WorldSection } from "../../lib/sceneEvents";
import type { IntroSignal } from "../Intro";
import { OptionalFeatureBoundary } from "../OptionalFeatureBoundary";
import { Substrate } from "./Substrate";
import { SectionModel } from "./SectionModels";
import { CameraRig, ChapterGroup } from "./WorldRig";

export interface WorldInput {
  journey: number;
  distance: number;
  x: number;
  y: number;
  progress: Partial<Record<WorldSection, number>>;
  activity: number;
  labOpen: boolean;
  focus: Partial<Record<WorldSection, string>>;
}

interface SceneProps {
  section: WorldSection;
  input: MutableRefObject<WorldInput>;
  signal: MutableRefObject<IntroSignal>;
  intro: boolean;
  mode: GraphicsMode;
}

const tierOrder: GraphicsTier[] = ["low", "medium", "high"];

export default function PortfolioScene({ section, input, signal, intro, mode }: SceneProps) {
  const [adaptive, setAdaptive] = useState<GraphicsTier>(() => matchMedia("(pointer: coarse)").matches ? "low" : "medium");
  const [contextLost, setContextLost] = useState(false);
  const [windowCenter, setWindowCenter] = useState(() => worldSections.indexOf(section));
  const heroLoaded = useRef(intro || windowCenter < 2);
  if (intro || windowCenter < 2) heroLoaded.current = true;
  const tier = mode === "auto" ? adaptive : mode;
  const quality = graphicsTiers[tier];
  const coarsePointer = matchMedia("(pointer: coarse)").matches;
  const maxDpr = tier === "low" && !coarsePointer ? .78 : quality.dpr;

  return (
    <div className="world-canvas" data-quality={tier} data-context-lost={contextLost}>
      <OptionalFeatureBoundary fallback={<div data-world-unavailable />}>
        <Canvas
          aria-hidden="true"
          frameloop="demand"
          dpr={[.7, maxDpr]}
          camera={{ position: [0, 0, 7.4], fov: 43 }}
          gl={{ alpha: true, antialias: mode === "auto" ? !coarsePointer : quality.antialias, powerPreference: "default" }}
          fallback={<div data-webgl-fallback />}
        >
          <RenderScheduler tier={tier} input={input} intro={intro} onLost={setContextLost} onSample={mode === "auto" ? setAdaptive : undefined} />
          <CameraRig input={input} intro={intro} onChapter={setWindowCenter} />
          <Lighting substrate={intro || windowCenter === 0} input={input} detail={quality.detail} />
          {heroLoaded.current && <Suspense fallback={null}>
            <Substrate signal={signal} input={input} intro={intro} detail={quality.detail} />
          </Suspense>}
          {!intro && worldSections.map((chapter, index) => index > 0 && Math.abs(index - windowCenter) <= 1 && (
            <Suspense key={chapter} fallback={null}>
              <ChapterGroup section={chapter} input={input}>
                <SectionModel section={chapter} input={input} detail={quality.detail} />
              </ChapterGroup>
            </Suspense>
          ))}
        </Canvas>
      </OptionalFeatureBoundary>
    </div>
  );
}

function studioTexture() {
  const width = 128;
  const height = 64;
  const pixels = new Float32Array(width * height * 4);
  for (let row = 0; row < height; row++) {
    const elevation = (row / (height - 1) - .5) * Math.PI;
    for (let column = 0; column < width; column++) {
      const azimuth = column / width * Math.PI * 2;
      const y = Math.sin(elevation);
      const x = Math.cos(azimuth) * Math.cos(elevation);
      const z = Math.sin(azimuth) * Math.cos(elevation);
      const key = Math.max(0, x * -.47 + y * .65 + z * .6) ** 32 * 6;
      const rim = Math.max(0, x * .77 + y * .25 - z * .58) ** 17 * 3;
      const ceiling = Math.max(0, y) ** 8 * .68;
      const i = (row * width + column) * 4;
      pixels.set([.06 + key + rim * .56 + ceiling, .074 + key * .82 + rim * .81 + ceiling, .086 + key * .62 + rim + ceiling, 1], i);
    }
  }
  const texture = new DataTexture(pixels, width, height, RGBAFormat, FloatType);
  texture.mapping = EquirectangularReflectionMapping;
  texture.needsUpdate = true;
  return texture;
}

const lightColors: Record<string, Color> = {
  neutral: new Color("#ffdfb4"), finora: new Color("#c3e3c7"),
  mesaflow: new Color("#e7c175"), smokehouse: new Color("#f0a47e"),
};

function Lighting({ substrate, detail, input }: { substrate: boolean; detail: number; input: MutableRefObject<WorldInput> }) {
  const { gl, scene, invalidate } = useThree();
  const light = useRef<DirectionalLight>(null);
  const [studioNeeded, setStudioNeeded] = useState(!substrate);
  useFrame((_, delta) => {
    if (!light.current) return;
    const state = input.current;
    const focus = Math.abs(state.distance - 1) < .63 ? lightColors[state.focus.projetos ?? ""] : undefined;
    const mix = 1 - Math.exp(-5 * delta);
    light.current.color.lerp(focus ?? lightColors.neutral, mix);
    const direction = focus && state.focus.projetos === "mesaflow" ? 1.2 : -3;
    light.current.position.x += (direction - light.current.position.x) * mix;
  });
  useEffect(() => {
    if (!substrate) setStudioNeeded(true);
  }, [substrate]);
  useEffect(() => {
    if (!studioNeeded) return;
    let target: WebGLRenderTarget | undefined;
    const build = () => {
      if (gl.getContext().isContextLost()) return;
      const generator = new PMREMGenerator(gl);
      const source = studioTexture();
      try {
        target?.dispose();
        target = generator.fromEquirectangular(source);
        scene.environment = target.texture;
        invalidate();
      } finally {
        source.dispose();
        generator.dispose();
      }
    };
    const timer = window.setTimeout(build, 0);
    gl.domElement.addEventListener("webglcontextrestored", build);
    return () => {
      window.clearTimeout(timer);
      gl.domElement.removeEventListener("webglcontextrestored", build);
      scene.environment = null;
      target?.dispose();
    };
  }, [gl, invalidate, scene, studioNeeded]);
  return <>
    <hemisphereLight args={["#bae0e4", "#443125", .75]} />
    <directionalLight ref={light} position={[-3, 4, 2.4]} color="#ffdfb4" intensity={1.9} />
    {detail > 0 && <directionalLight position={[3, -.6, 2]} color="#a0d4e7" intensity={.65} />}
  </>;
}

function RenderScheduler({ tier, intro, input, onSample, onLost }: {
  tier: GraphicsTier;
  intro: boolean;
  input: MutableRefObject<WorldInput>;
  onSample?: (tier: GraphicsTier) => void;
  onLost: (lost: boolean) => void;
}) {
  const { invalidate, gl } = useThree();
  useEffect(() => { gl.domElement.dataset.dpr = gl.getPixelRatio().toFixed(2); }, [gl, tier]);
  useEffect(() => {
    let raf = 0;
    let previous = 0;
    let rendered = 0;
    let total = 0;
    let samples = 0;
    let frames = 0;
    let lost = gl.getContext().isContextLost();
    const initial = performance.now();
    const frameDuration = 1000 / graphicsTiers[tier].fps;
    const tick = (now: number) => {
      raf = 0;
      if (document.hidden || lost) return;
      const elapsed = now - previous;
      if (previous && elapsed < 250) {
        total += elapsed;
        samples++;
      }
      previous = now;
      if (now - rendered + 1 >= frameDuration) {
        frames++;
        invalidate();
        rendered += Math.floor((now - rendered + 1) / frameDuration) * frameDuration;
      }
      if (onSample && samples >= 34 && frames >= 12) {
        const average = total / samples;
        const index = tierOrder.indexOf(tier);
        const next = average > 27 ? Math.max(index - 1, 0) : average < 18.8 && samples >= 102 ? Math.min(index + 1, matchMedia("(pointer: coarse)").matches ? 1 : 2) : index;
        if (next !== index) onSample(tierOrder[next]);
        if (next !== index || average >= 18.8 || samples >= 102) total = samples = frames = 0;
      }
      const activeUntil = Math.max(initial + 1600, input.current.activity + (input.current.labOpen ? 350 : 1200));
      const shot = gl.domElement.dataset.shot;
      if ((intro && shot !== "idle") || now < activeUntil) raf = requestAnimationFrame(tick);
      else previous = 0;
    };
    const wake = () => {
      if (!raf && !document.hidden && !lost) raf = requestAnimationFrame(tick);
    };
    const visibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = previous = 0;
      } else {
        input.current.activity = performance.now();
        wake();
      }
    };
    const handleLoss = (event: Event) => {
      event.preventDefault();
      lost = true;
      onLost(true);
      cancelAnimationFrame(raf);
      raf = previous = 0;
    };
    const handleRestore = () => {
      lost = false;
      onLost(false);
      input.current.activity = performance.now();
      wake();
    };
    onLost(lost);
    wake();
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("portfolio:render", wake);
    gl.domElement.addEventListener("webglcontextlost", handleLoss);
    gl.domElement.addEventListener("webglcontextrestored", handleRestore);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("portfolio:render", wake);
      gl.domElement.removeEventListener("webglcontextlost", handleLoss);
      gl.domElement.removeEventListener("webglcontextrestored", handleRestore);
    };
  }, [gl, input, intro, invalidate, onLost, onSample, tier]);
  return null;
}
