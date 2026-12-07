import { useRef, type MutableRefObject, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { Group, MathUtils, PerspectiveCamera, Vector3 } from "three";
import { worldSections, type WorldSection } from "../../lib/sceneEvents";
import { damp } from "./geometry";
import type { WorldInput } from "./PortfolioScene";

type Coordinates = readonly [x: number, y: number, scale: number];
const chapters: Record<WorldSection, { wide: Coordinates; narrow: Coordinates; yaw: number; fov: number }> = {
  hero: { wide: [.25, -.08, .47], narrow: [.54, -.47, .67], yaw: -.16, fov: 39 },
  projetos: { wide: [.28, .10, .49], narrow: [-.10, -.08, .64], yaw: -.27, fov: 45 },
  sobre: { wide: [-.60, .13, .66], narrow: [-.58, -.32, .64], yaw: .20, fov: 42 },
  tecnologias: { wide: [.27, -.11, .74], narrow: [.18, -.33, .63], yaw: -.20, fov: 46 },
  lab: { wide: [.69, -.24, .65], narrow: [.54, -.34, .70], yaw: -.34, fov: 43 },
  cursos: { wide: [-.63, .14, .63], narrow: [-.56, -.31, .66], yaw: .26, fov: 41 },
  contato: { wide: [.09, -.08, .80], narrow: [.08, -.39, .81], yaw: -.08, fov: 48 },
};

const galleryPoses: Record<string, readonly [number, number, number]> = {
  finora: [0, 0, 0],
  mesaflow: [.12, .12, 2.6],
  smokehouse: [-.16, -.08, -2.8],
};

const routeDepth = 5.4;
const shotDistance = 8.8;
export const chapterRange = .98;
const right = new Vector3();
const up = new Vector3();
const forward = new Vector3();
const desired = new Vector3();

export function placeChapter(group: Group, camera: PerspectiveCamera, state: WorldInput, section: WorldSection, aspect: number, delta: number, dock = 1) {
  const layout = chapters[section];
  const narrow = aspect < .93;
  const [x, y, size] = narrow ? layout.narrow : layout.wide;
  const index = worldSections.indexOf(section);
  const offset = index - state.distance;
  const separation = Math.min(1, Math.abs(offset));
  const travel = MathUtils.smoothstep(separation, 0, 1) * Math.sign(offset);
  const departure = MathUtils.smoothstep(separation, .68, chapterRange);
  const progress = state.progress[section] ?? 0;
  const project = section === "projetos" ? galleryPoses[state.focus.projetos ?? ""] : undefined;
  const depth = shotDistance + travel * 3.6;
  const halfHeight = depth * Math.tan(MathUtils.degToRad(camera.fov * .5));
  const halfWidth = halfHeight * aspect;
  const side = x + travel * (narrow ? 1.74 : 1.56) + Math.sign(offset) * departure * .83 + state.x * .035 + (project?.[0] ?? 0);
  const height = y + travel * .28 - (progress - .22) * .38 + state.y * .036 + (project?.[1] ?? 0);
  const scale = Math.min(halfWidth * size / 2, halfHeight * (narrow ? .57 : size * .77)) * (1 - separation * .21 - departure * .16);
  camera.updateMatrixWorld();
  const matrix = camera.matrixWorld;
  right.setFromMatrixColumn(matrix, 0);
  up.setFromMatrixColumn(matrix, 1);
  forward.setFromMatrixColumn(matrix, 2).negate();
  desired.copy(camera.position).addScaledVector(forward, depth).addScaledVector(right, halfWidth * side).addScaledVector(up, halfHeight * height);

  group.visible = Math.abs(offset) < chapterRange;
  if (dock < 1) {
    group.position.copy(desired).multiplyScalar(dock);
    group.scale.setScalar(MathUtils.lerp(1, scale, dock));
  } else {
    const mix = 1 - Math.exp(-12 * Math.min(delta, .06));
    group.position.lerp(desired, mix);
    group.scale.setScalar(damp(group.scale.x, scale, delta, 8));
  }
  group.rotation.x = damp(group.rotation.x, -.10 + travel * .14 - state.y * .05, delta, 6);
  group.rotation.y = damp(group.rotation.y, layout.yaw - travel * .65 + state.x * .15 + (project?.[0] ?? 0), delta, 7);
  group.rotation.z = damp(group.rotation.z, travel * -.24 + (progress - .2) * .07, delta, 7);
}

export function CameraRig({ input, intro, onChapter }: {
  input: MutableRefObject<WorldInput>;
  intro: boolean;
  onChapter: (index: number) => void;
}) {
  const center = useRef(0);
  const target = useRef(new Vector3());
  const previousIntro = useRef(intro);

  useFrame(({ camera, gl, size }, delta) => {
    const state = input.current;
    const projection = camera as PerspectiveCamera;
    if (intro) {
      previousIntro.current = true;
      state.distance = 0;
      return;
    }
    if (previousIntro.current) {
      projection.getWorldDirection(target.current).multiplyScalar(9).add(projection.position);
      previousIntro.current = false;
    }
    state.distance = damp(state.distance, state.journey, delta, 6.8);
    if (Math.abs(state.distance - state.journey) < .001) state.distance = state.journey;
    const position = state.distance;
    const index = Math.round(position);
    if (center.current !== index) {
      center.current = index;
      onChapter(index);
    }
    const first = Math.floor(position);
    const second = Math.min(first + 1, worldSections.length - 1);
    const blend = MathUtils.smoothstep(position - first, 0, 1);
    const from = chapters[worldSections[first]];
    const to = chapters[worldSections[second]];
    const direction = MathUtils.lerp(from.yaw, to.yaw, blend);
    const sweep = Math.sin(Math.PI * blend);
    const projectWeight = Math.max(0, 1 - Math.abs(position - 1));
    const project = galleryPoses[state.focus.projetos ?? ""];
    const focus = project && projectWeight ? project : galleryPoses.finora;
    const z = -position * routeDepth;
    const aspect = size.width / size.height;
    projection.position.x = damp(projection.position.x, direction * 5 + state.x * .29 + focus[0] * projectWeight * 2, delta, 6);
    projection.position.y = damp(projection.position.y, .45 + sweep * .72 + state.y * .19, delta, 6);
    projection.position.z = damp(projection.position.z, z + sweep * .48, delta, 7);
    target.current.x = damp(target.current.x, direction * 1.2 + state.x * .35, delta, 6);
    target.current.y = damp(target.current.y, state.y * .14 - sweep * .24, delta, 6);
    target.current.z = damp(target.current.z, z - shotDistance, delta, 7);
    projection.lookAt(target.current);
    projection.rotateZ((direction + state.x * .04) * .08 * sweep);
    const fov = MathUtils.lerp(from.fov, to.fov, blend) + sweep * 2 + focus[2] * projectWeight + (aspect < .68 ? 4 : 0);
    projection.fov = damp(projection.fov, fov, delta, 6);
    projection.updateProjectionMatrix();
    projection.updateMatrixWorld();
    gl.domElement.dataset.journey = position.toFixed(3);
    gl.domElement.dataset.visibleChapters = worldSections.filter((_, i) => Math.abs(i - position) < chapterRange).join(" ");
    gl.domElement.dataset.shot = "world";
  }, -2);
  return null;
}

export function ChapterGroup({ section, input, children }: {
  section: WorldSection;
  input: MutableRefObject<WorldInput>;
  children: ReactNode;
}) {
  const group = useRef<Group>(null);
  const initialized = useRef(false);
  const index = worldSections.indexOf(section);
  useFrame(({ camera, size }, delta) => {
    const object = group.current;
    if (!object) return;
    if (Math.abs(index - input.current.distance) >= chapterRange) {
      object.visible = false;
      initialized.current = false;
      return;
    }
    placeChapter(object, camera as PerspectiveCamera, input.current, section, size.width / size.height, initialized.current ? delta : 1);
    if (!initialized.current) {
      // Prime an entering chapter at the edge of the current view.
      object.position.copy(desired);
      initialized.current = true;
    }
  }, -1);
  return <group ref={group} visible={false}>{children}</group>;
}
