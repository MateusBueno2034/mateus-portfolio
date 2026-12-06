import { useLayoutEffect, useRef } from "react";
import { Color, ExtrudeGeometry, Matrix4, MeshStandardMaterial, Path, Shape, type InstancedMesh, type Vector3 } from "three";
import type { ThreeElements } from "@react-three/fiber";

type Point = readonly [number, number];
const cut: Point[] = [[-.81,-.5],[.72,-.5],[1,-.25],[1,.29],[.75,.5],[-.7,.5],[-1,.23],[-1,-.34]];
const inset: Point[] = [[-.62,-.30],[.54,-.30],[.75,-.14],[.75,.14],[.56,.30],[-.52,.30],[-.75,.13],[-.75,-.17]];
const fork: Point[] = [[-1,-.18],[-.35,-.18],[-.1,-.5],[.69,-.5],[1,-.22],[.61,-.22],[.4,-.01],[.48,.21],[.89,.28],[.69,.5],[-.25,.39],[-.57,.06],[-1,.06]];
const pier: Point[] = [[-.66,-.5],[.95,-.5],[.95,-.31],[.27,-.31],[.03,-.05],[.03,.3],[.42,.3],[.63,.5],[-.44,.5],[-.66,.22]];
const blade: Point[] = [[-.9,-.37],[.2,-.37],[.96,.21],[.63,.42],[.23,.25],[-.43,.25],[-.62,.41],[-.95,.1]];
const link: Point[] = [[-.92,-.33],[.58,-.33],[.95,-.12],[.95,.2],[.7,.36],[-.62,.36],[-.95,.16]];
function path(points: readonly Point[], shape: Shape | Path) {
  shape.moveTo(...points[0]);
  points.slice(1).forEach(point => shape.lineTo(...point));
  shape.closePath();
}
function machine(outline: Point[], holes: Point[][] = []) {
  const shape = new Shape();
  path(outline, shape);
  for (const contour of holes) {
    const opening = new Path();
    path(contour.slice().reverse(), opening);
    shape.holes.push(opening);
  }
  return new ExtrudeGeometry(shape, { depth: .27, bevelEnabled: true, bevelSegments: 1, bevelSize: .035, bevelThickness: .032, steps: 1 }).translate(0, 0, -.13);
}

const profiles = {
  plate: machine(cut),
  frame: machine(cut, [inset]),
  fork: machine(fork),
  pier: machine(pier),
  blade: machine(blade),
  link: machine(link, [inset.map(([x,y]) => [x * .76, y * .62])]),
};

function metal(name: string, color: string, finish: number) {
  return new MeshStandardMaterial({
    name, color, metalness: finish,
    roughness: name === "edge-polished" ? .28 : name === "ceramic-blasted" ? .55 : .39,
    envMapIntensity: name === "graphite-obsidian" ? .58 : .96,
  });
}

const finishes = {
  graphite: metal("graphite-machined", "#393d41", .66),
  titanium: metal("edge-polished", "#aeb7ba", .78),
  champagne: metal("copper-etched", "#b29668", .66),
  obsidian: metal("graphite-obsidian", "#232d32", .44),
  ceramic: metal("ceramic-blasted", "#647c77", .48),
  ember: metal("copper-etched", "#a46246", .57),
};

export type Finish = keyof typeof finishes;
export const signalColor = new Color("#b5dfbd");

export function Part({ shape, finish = "graphite", ...pose }: Omit<ThreeElements["mesh"], "geometry" | "material"> & {
  shape: keyof typeof profiles;
  finish?: Finish;
}) {
  return <mesh {...pose} geometry={profiles[shape]} material={finishes[finish]} dispose={null} />;
}

export function PartBatch({ shape, finish, locations, scale, offset = 0 }: {
  shape: keyof typeof profiles;
  finish: Finish;
  locations: readonly Vector3[];
  scale: readonly [number, number, number];
  offset?: number;
}) {
  const mesh = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    if (!mesh.current) return;
    const part = mesh.current;
    const matrix = new Matrix4().makeScale(...scale);
    locations.forEach((position, index) => {
      matrix.setPosition(position.x, position.y, position.z + offset);
      part.setMatrixAt(index, matrix);
    });
    part.count = locations.length;
    part.instanceMatrix.needsUpdate = true;
    part.computeBoundingSphere();
  }, [locations, scale, offset]);
  if (!locations.length) return null;
  return <instancedMesh ref={mesh} args={[profiles[shape], finishes[finish], locations.length]} />;
}

export function Coupler({ finish = "champagne" }: { finish?: Finish }) {
  return <>
    <Part shape="frame" scale={[.40,.5,.58]} />
    <Part shape="fork" finish={finish} scale={[.26,.35,.52]} position-z={.21} />
    <Part shape="link" finish="titanium" scale={[.36,.17,.53]} position={[0,-.28,.12]} />
  </>;
}
