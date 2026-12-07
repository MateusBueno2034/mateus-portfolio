import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { Group, MathUtils, Mesh, MeshStandardMaterial, PerspectiveCamera, ShaderMaterial, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { SignalShuttles } from "./SignalShuttles";
import { finishSurface } from "./substrateMaterial";
import type { WorldInput } from "./PortfolioScene";
import type { IntroSignal } from "../Intro";
import { LANDING_TIME, openingTiming } from "../../lib/opening";
import { chapterRange, placeChapter } from "./WorldRig";

const modelUrl = `${import.meta.env.BASE_URL}world/substrato.glb`;
const mix = MathUtils.lerp;
const clamp = (value: number) => MathUtils.clamp(value, 0, 1);
const ease = (value: number) => MathUtils.smootherstep(clamp(value), 0, 1);

interface Pose {
  eye: Vector3;
  target: Vector3;
  fov: number;
}

const pose = (eye: [number, number, number], target: [number, number, number], fov: number): Pose => ({
  eye: new Vector3(...eye), target: new Vector3(...target), fov,
});
const portraitShots = {
  macro: pose([-1.17, 0.32, 1.27], [-0.72, 0.43, 0.39], 26),
  detail: pose([1.28, 2.5, 2.9], [-0.26, 0.12, 0.19], 31),
  reveal: pose([3.85, 3.08, 8.9], [0.13, -0.66, 0], 42),
  unlock: pose([3.1, 2.1, 7.4], [.15,-.56,.08], 39),
  core: pose([1.8, .85, 4.6], [.08,-.5,.22], 43),
  pass: pose([-2.3, -0.84, 4.28], [-0.12, -0.65, 0], 42),
  hero: pose([3.5, 2.5, 8.8], [0, 0, 0], 41),
};
const wideShots = {
  macro: pose([-1.24, 0.49, 1.27], [-0.63, 0.51, 0.38], 28),
  detail: pose([1.64, 2.4, 3.1], [-0.7, 0.08, 0.12], 31),
  reveal: pose([4.5, 3.66, 8.2], [-1.28, 0.12, 0.04], 36),
  unlock: pose([4.7, 2.2, 6.6], [-.87,.09,.1], 34),
  core: pose([2.2, 1.25, 4.08], [-.57,.09,.21], 42),
  pass: pose([-2.5, -1.2, 3.68], [-0.78, 0.2, 0.02], 47),
  hero: pose([3.9, 2.48, 8.8], [0, 0, 0], 39),
};

function blend(target: Pose, a: Pose, b: Pose, t: number) {
  target.eye.lerpVectors(a.eye, b.eye, t);
  target.target.lerpVectors(a.target, b.target, t);
  target.fov = mix(a.fov, b.fov, t);
}

export function Substrate({ signal, input, intro, detail }: {
  signal: MutableRefObject<IntroSignal>;
  input: MutableRefObject<WorldInput>;
  intro: boolean;
  detail: number;
}) {
  const { scene: asset } = useLoader(GLTFLoader, modelUrl);
  const { gl } = useThree();
  const uniforms = useMemo(() => ({ scan: { value: -3 }, power: { value: 0.12 }, depth: { value: 1 } }), []);
  const shot = useMemo(() => pose([0, 0, 0], [0, 0, 0], 39), []);
  const startPose = useMemo(() => pose([0, 0, 0], [0, 0, 0], 39), []);
  const currentRelease = useRef(0);
  const stageRoot = useRef<Group>(null);
  const shotClock = useRef({ cycle: 0, elapsed: 0 });
  const stage = useMemo(() => {
    const object = asset.clone(true);
    const materials = new Map<string, ShaderMaterial>();
    object.traverse((node) => {
      if (!(node instanceof Mesh) || !(node.material instanceof MeshStandardMaterial)) return;
      const atmospheric = /^(Foreground|Background)_/.test(node.name);
      const original = node.material;
      const key = original.name + String(atmospheric);
      let material = materials.get(key);
      if (!material) {
        material = finishSurface(original, uniforms, atmospheric);
        materials.set(key, material);
      }
      node.material = material;
    });
    return {
      object, materials,
      upper: object.getObjectByName("ShieldUpper")!,
      lower: object.getObjectByName("ShieldLower")!,
      rail: object.getObjectByName("Rail")!,
      deck: object.getObjectByName("CircuitDeck")!,
      near: object.getObjectByName("Foreground")!,
      far: object.getObjectByName("Background")!,
      blades: Array.from({ length: 7 }, (_, index) => object.getObjectByName(`Lamella${index}`)!),
    };
  }, [asset, uniforms]);

  useEffect(() => () => stage.materials.forEach((material) => material.dispose()), [stage]);

  useFrame(({ camera, size }, delta) => {
    const now = performance.now();
    const frame = signal.current;
    const pointer = input.current;
    const root = stageRoot.current;
    if (!root) return;
    if (!intro && pointer.distance >= chapterRange) {
      root.visible = false;
      return;
    }
    root.visible = true;
    const compact = size.width < 700;
    const shots = compact ? portraitShots : wideShots;
    const projection = camera as PerspectiveCamera;
    if (intro && !frame.openedAt) frame.openedAt = now;
    if (shotClock.current.cycle !== frame.openedAt) shotClock.current = { cycle: frame.openedAt, elapsed: 0 };
    else if (intro) shotClock.current.elapsed += Math.min(delta, 0.046);
    const t = intro ? shotClock.current.elapsed : 10;
    const charge = intro ? frame.progress : 0;
    const released = frame.releasedAt !== 0;
    const elapsed = released ? Math.max(0, now - frame.releasedAt) : 0;
    const release = clamp(elapsed / LANDING_TIME);
    if (intro && !released) {
      if (t < 0.49) blend(shot, shots.macro, shots.detail, ease((t - 0.18) / 0.57) * 0.32);
      else if (t < 1.04) blend(shot, shots.macro, shots.detail, mix(0.18, 1, ease((t - 0.49) / 0.55)));
      else blend(shot, shots.detail, shots.reveal, ease((t - 1.04) / 1.17));
      shot.eye.z -= charge * 0.46;
      shot.fov -= charge * 3.1;
      shot.target.x += charge * 0.23;
      blend(startPose, shot, shot, 0);
      currentRelease.current = 0;
    } else if (intro && release < 1) {
      if (currentRelease.current !== frame.releasedAt) {
        if (t < 0.11) blend(startPose, shots.detail, shots.detail, 0);
        currentRelease.current = frame.releasedAt;
      }
      if (elapsed < openingTiming.separate) blend(shot, startPose, shots.unlock, ease(elapsed / openingTiming.separate));
      else if (elapsed < openingTiming.reveal) blend(shot, shots.unlock, shots.core, ease((elapsed - openingTiming.separate) / (openingTiming.reveal - openingTiming.separate)));
      else if (elapsed < openingTiming.approach) blend(shot, shots.core, shots.pass, ease((elapsed - openingTiming.camera) / (openingTiming.approach - openingTiming.camera)));
      else blend(shot, shots.pass, shots.hero, ease((elapsed - openingTiming.approach) / (openingTiming.exit - openingTiming.approach)));
    } else if (intro) {
      blend(shot, shots.hero, shots.hero, 0);
    }
    const pointerMix = intro && t < 2.2 ? ease((t - 1.1) / 1.1) : 1;
    const x = compact ? 0 : pointer.x * pointerMix;
    const y = compact ? 0 : pointer.y * pointerMix;
    if (intro) {
      projection.position.set(shot.eye.x + x * 0.14, shot.eye.y - y * 0.12, shot.eye.z);
      projection.lookAt(shot.target);
      projection.fov = shot.fov + (size.width < 370 ? 6 : 0);
      projection.updateProjectionMatrix();
    }

    const dock = intro ? ease((elapsed - openingTiming.approach) / (openingTiming.exit - openingTiming.approach)) : 1;
    if (dock) placeChapter(root, projection, pointer, "hero", size.width / size.height, delta, dock);
    else {
      root.position.set(0, 0, 0);
      root.rotation.set(0, 0, 0);
      root.scale.setScalar(1);
    }
    const reveal = ease((t - 0.7) / 1.38);
    const reconfigure = intro && released ? ease((elapsed - openingTiming.rebuild) / (openingTiming.exit - openingTiming.rebuild)) : 0;
    const separation = released && intro
      ? ease((elapsed - openingTiming.separate) / (openingTiming.reveal - openingTiming.separate))
        * (1 - ease((elapsed - openingTiming.rebuild) / (openingTiming.landing - openingTiming.rebuild)))
      : 0;
    const latch = released && intro ? ease(elapsed / openingTiming.separate) * (1 - reconfigure) : 0;
    const recoil = released && intro ? Math.sin(release * 45) * Math.exp(-release * 16) * .055 : 0;
    const closure = intro ? reconfigure : 1;
    const spread = reveal * (1 - closure);
    const engage = charge * (1 - closure) * (1 - separation * .48);
    stage.upper.position.set(0.33 * spread - engage * 0.35 + closure * 0.24, spread * 0.76 + engage * 0.49 + closure * 0.18 + separation * .8, spread * 0.57 + separation * .52 + recoil);
    stage.upper.rotation.set(-spread * 0.24 + engage * 0.41, engage * 0.32, -spread * 0.09 + engage * 0.27);
    stage.lower.position.set(-0.21 * spread + engage * 0.5 - closure * 0.16, -spread * 0.77 - engage * 0.52 - closure * 0.24 - separation * .8, spread * 0.22 - engage * 0.46 - separation * .49);
    stage.lower.rotation.set(spread * 0.18 - engage * 0.49, -engage * 0.34, spread * 0.12 - engage * 0.27);
    stage.deck.position.set(separation * .12, 0, spread * .23 + engage * .46 + separation * .78);
    stage.deck.rotation.y = separation * -.24;
    stage.rail.position.set(-spread * 0.21 + engage * 0.42, -engage * 0.19, spread * 0.52 - engage * 0.29 + closure * 0.1 + latch * .38 - separation * .3);
    stage.rail.rotation.y = spread * .12 + latch * .15 - separation * .32;
    stage.blades.forEach((blade, index) => {
      const wave = ease(charge * 1.55 - index * 0.08) * (1 - closure);
      blade.position.set((index - 3) * wave * 0.13, wave * (index % 2 ? 0.32 : -0.32), wave * .9 + spread * (index + 2) * .04 + separation * (.32 + index * .078));
      blade.rotation.x = wave * (index % 2 ? -0.61 : 0.61);
    });
    stage.near.visible = stage.far.visible = !dock || dock < .92;
    stage.near.position.set(x * 0.75 + reconfigure * 1.35, y * 0.43, reconfigure * 0.62);
    stage.far.position.set(-x * 0.17, -y * 0.12, 0);
    const progress = pointer.progress.hero ?? 0;
    stage.object.rotation.z = x * .031 + (intro ? separation * -.13 + Math.sin(now * .052) * charge ** 4 * .004 : progress * .068);
    uniforms.scan.value = intro ? -2.4 + charge * 4.95 + reconfigure * 0.43 : -2.4 + (pointer.x + 1) * 2.3;
    uniforms.power.value = intro ? 0.16 + charge * .81 * (1 - closure) + separation * .43 : 0.13 + progress * 0.36;
    uniforms.depth.value = detail === 0 ? 0.58 : 1;

    if (intro) {
      const phase = released ? "transformation" : charge > 0 ? "charge" : t < 0.72 ? "macro" : t < 2.2 ? "reveal" : "idle";
      if (gl.domElement.dataset.shot !== phase) gl.domElement.dataset.shot = phase;
    }
  });

  return <>
    <group ref={stageRoot}><primitive object={stage.object} dispose={null} /></group>
    {intro && <SignalShuttles signal={signal} detail={detail} />}
  </>;
}
