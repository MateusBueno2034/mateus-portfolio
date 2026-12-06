import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { BufferGeometry, CatmullRomCurve3, Group, MathUtils, SRGBColorSpace, TextureLoader, Vector3 } from "three";
import { worldSections, type WorldSection } from "../../lib/sceneEvents";
import { featuredProjects, projects, projectImage, type Project } from "../../lib/projects";
import { featuredTechnologyNames } from "../../lib/technologies";
import { timeline } from "../../lib/timeline";
import { experiments } from "../lab/experiments";
import { damp } from "./geometry";
import { Coupler, Part, PartBatch, signalColor, type Finish } from "./hardware";
import type { WorldInput } from "./PortfolioScene";
import { chapterRange } from "./WorldRig";

type Input = MutableRefObject<WorldInput>;
const smooth = (value: number) => MathUtils.smootherstep(value, 0, 1);

const isInView = (input: Input, chapter: WorldSection) => Math.abs(input.current.distance - worldSections.indexOf(chapter)) < chapterRange;

function ExhibitScreen({ project, mobile = false }: { project: Project; mobile?: boolean }) {
  const texture = useLoader(TextureLoader, projectImage(project));
  texture.colorSpace = SRGBColorSpace;
  const aspect = texture.image.width / texture.image.height;
  const width = mobile ? .58 : 2.7;
  const height = mobile ? .64 : 1.55;
  return <mesh position={[0,.16,.13]}>
    <planeGeometry args={[Math.min(width, height * aspect), Math.min(height, width / aspect)]} />
    <meshBasicMaterial map={texture} toneMapped={false} />
  </mesh>;
}

const exhibitFinishes: Partial<Record<string, Finish>> = {
  finora: "ceramic", mesaflow: "champagne", smokehouse: "ember",
  fileorganizer: "titanium", stockmanager: "ceramic", networkmonitor: "titanium",
  databaselab: "champagne", loganalyzer: "ceramic", inventoryapi: "ember",
};
const mesaSockets = [[-.43,.38,.07],[.39,.28,.43],[-.4,-.28,.30],[.32,-.5,.04]] as const;
const mesaLinks = new CatmullRomCurve3(mesaSockets.map(([x,y,z]) => new Vector3(x,y,z))).getPoints(30);

function Gallery({ input }: { input: Input }) {
  const [selected, setSelected] = useState(0);
  const profile = useRef<Group>(null);
  const visual = useRef<Group>(null);
  const financialBars = useRef<Group>(null);
  const current = useRef<Group>(null);
  const previous = useRef(0);
  const progress = useRef(1);
  const project = projects[selected] ?? projects[0];
  const finish = exhibitFinishes[project.id] ?? "titanium";
  useFrame(({ clock }, delta) => {
    if (!isInView(input, "projetos")) return;
    const index = projects.findIndex(({ id }) => input.current.focus.projetos === id);
    if (index >= 0 && previous.current !== index) {
      previous.current = index;
      progress.current = 0;
      setSelected(index);
    }
    progress.current = Math.min(1, progress.current + Math.min(delta,.065) * 2.2);
    const flow = input.current.progress.projetos ?? 0;
    if (profile.current) {
      const yaw = project.id === "mesaflow" ? .19 : project.id === "smokehouse" ? -.36 : -.17;
      profile.current.rotation.y = damp(profile.current.rotation.y, yaw + input.current.x * .18, delta);
      profile.current.position.x = damp(profile.current.position.x, project.id === "smokehouse" ? -.44 : -.70, delta);
      profile.current.position.y = damp(profile.current.position.y, project.id === "mesaflow" ? .38 : .15, delta);
      profile.current.position.z = -.71 + smooth(progress.current) * .71;
    }
    if (visual.current) {
      visual.current.position.x = damp(visual.current.position.x, 1.53 - flow * .25 + (project.id === "smokehouse" ? .22 : 0), delta);
      visual.current.position.z = damp(visual.current.position.z, project.id === "mesaflow" ? -.31 : .18, delta);
      visual.current.rotation.z = damp(visual.current.rotation.z, -.08 + flow * .32, delta);
    }
    financialBars.current?.children.forEach((bar, index) => {
      const wave = Math.sin(clock.elapsedTime * 2 - index * .55) * .11;
      bar.position.y = damp(bar.position.y, -.18 + index * .12 + wave, delta);
    });
    if (current.current) current.current.position.copy(mesaLinks[Math.floor((clock.elapsedTime * .8 % 1) * (mesaLinks.length - 1))]);
  });
  return <>
    <group ref={profile} position={[-.55,.23,0]}>
      <Part shape="plate" finish="obsidian" scale={[1.42,1.71,.26]} position-z={-.09} />
      <Part shape="fork" finish={finish} scale={[.85,.32,.7]} position={[.75,-.73,.06]} />
      <Part shape="blade" finish="champagne" scale={[1.22,.12,.37]} position={[-.24,.92,.25]} />
      <Suspense fallback={null}><ExhibitScreen project={project} /></Suspense>
    </group>
    <group ref={visual} position={[1.47,0,.1]}>
      {project.id === "finora" ? (
        <>
          <group ref={financialBars}>{[.35,.61,.91,1.19,.79].map((height,index) => <group key={index} position={[(index-2)*.235,-.57+height*.37,.45+index*.06]} rotation-z={-.18}>
            <Part shape="blade" finish={index % 2 ? "champagne" : "ceramic"} scale={[.14,height,.85]} />
            <Part shape="link" scale={[.21,.18,.48]} position-y={-.32} />
          </group>)}</group>
          <Part shape="fork" finish="titanium" scale={[.82,.25,.7]} position={[0,.68,.47]} rotation-z={.3} />
        </>
      ) : project.id === "mesaflow" ? (
        <>
          {mesaSockets.map(([x,y,z],index) =>
            <group key={index} position={[x,y,z]} rotation-z={-.35}><Coupler /></group>)}
          <lineSegments>
            <bufferGeometry ref={geometry => { if (geometry) geometry.setFromPoints(mesaLinks.slice(1).flatMap((point,index) => [mesaLinks[index], point])); }} />
            <lineBasicMaterial color="#ccbb8a" toneMapped={false} />
          </lineSegments>
          <group ref={current}><Part shape="blade" finish="champagne" scale={[.12,.17,.45]} /></group>
          <Part shape="fork" finish="ceramic" scale={[.88,.31,.7]} position={[0,.02,-.09]} rotation-z={1.27} />
        </>
      ) : selected < featuredProjects.length ? (
        <>
          <group rotation-z={-.17} position={[.18,.18,.51]}>
            <Part shape="frame" finish={finish} scale={[.48,1.48,.64]} />
            <Part shape="plate" finish="obsidian" scale={[.36,1.19,.48]} />
            <Part shape="blade" finish="ember" scale={[.25,.58,.37]} position={[0,-.19,.20]} rotation-z={.56} />
            <Suspense fallback={null}><ExhibitScreen project={project} mobile /></Suspense>
          </group>
          <Part shape="blade" finish={finish} scale={[.87,.36,.65]} position={[-.06,-.55,.08]} rotation-z={.22} />
        </>
      ) : (
        <group rotation-z={-.24} position={[.04,.05,.23]}>
          <Part shape="frame" finish={finish} scale={[.76,1.33,.71]} />
          <Part shape="plate" finish="obsidian" scale={[.60,.95,.58]} position-z={.10} />
          {[-.27, .24].map(height => <group key={height} position={[.17,height,.32]} scale={.6}><Coupler finish={finish} /></group>)}
          <Part shape="blade" finish={finish} scale={[1.02,.18,.48]} position={[-.46,-.55,.26]} />
        </group>
      )}
    </group>
  </>;
}

function Architecture({ input, archive = false }: { input: Input; archive?: boolean }) {
  const modules = useRef<(Group | null)[]>([]);
  const count = archive ? 7 : timeline.length;
  const chapter = archive ? "cursos" : "sobre";
  useFrame((_, delta) => {
    if (!isInView(input, chapter)) return;
    const state = input.current;
    const progress = state.progress[chapter] ?? 0;
    const focused = Number(state.focus[chapter]?.split(":")[1]);
    modules.current.forEach((part, index) => {
      if (!part) return;
      const advance = smooth((progress * 1.6 - index / count) * 2.7 + .44);
      const lift = Number.isFinite(focused) && focused % count === index ? .23 : 0;
      part.position.y = damp(part.position.y, (index - (count - 1) / 2) * (archive ? .48 : .68) + (1 - advance) * .73 + lift, delta);
      part.position.z = damp(part.position.z, (1 - advance) * 1.16 + lift + index * (archive ? -.18 : .08), delta);
      part.rotation.z = damp(part.rotation.z, (1 - advance) * -.38 + (archive ? .57 : -.08), delta);
    });
  });
  return <>
    {archive ? <>
      <Part shape="link" scale={[1.74,.32,.8]} position={[-.50,.25,-.62]} rotation-z={1.49} finish="obsidian" />
      <Part shape="blade" scale={[1.19,.32,.62]} position={[.71,.84,-.73]} rotation-z={1.75} finish="titanium" />
    </> : <>
      <Part shape="pier" scale={[.76,2.93,.8]} position={[-1.13,.22,-.35]} rotation-z={.13} finish="graphite" />
      <Part shape="pier" scale={[.83,3.28,.8]} position={[1.12,-.07,-.89]} rotation-z={Math.PI+.14} finish="titanium" />
      <Part shape="link" scale={[1.15,.19,.62]} position={[-.46,-1.20,-.46]} rotation-z={.37} finish="champagne" />
    </>}
    {Array.from({ length: count }, (_, index) => (
      <group key={index} ref={node => { modules.current[index] = node; }} position={[(index % 2 ? .20 : -.18) + (archive ? index * .18 - .6 : .18 * index), (index - (count - 1) / 2) * (archive ? .48 : .68), 0]}>
        <Part shape={archive ? "blade" : "fork"} scale={[archive ? .59 + index * .06 : 1.03 + index * .05, archive ? .22 : .42, .77]} finish={index % 3 === 0 ? "champagne" : "graphite"} />
        <Part shape="link" position={[-.27,-.1,.25]} scale={[.56,.14,.55]} finish="titanium" />
        {!archive && <group position={[.78,.10,.24]} scale={.65}><Coupler finish="ceramic" /></group>}
      </group>
    ))}
  </>;
}

const socket = (index: number) => {
  const i = index % 6;
  const band = Math.floor(index / 6);
  return new Vector3((i - 2.5) * (.72 + band * .13), .92 - band * .58 + Math.cos(i * 1.26) * .14, .1 + band * .46 + Math.sin(i * .68) * .53);
};
const circuitSockets = featuredTechnologyNames.map((_, index) => socket(index));
const port = (index: number) => new Vector3((index - (featuredProjects.length - 1) / 2) * 1.26, -1.02 - index * .12, .52 + index * .34);
const routes = featuredTechnologyNames.map((name, index) => featuredProjects.flatMap((project, target) => {
  if (!project.technologies.includes(name)) return [];
  const start = socket(index);
  const end = port(target);
  return [new CatmullRomCurve3([start, new Vector3(start.x, start.y - .27, start.z + .22), new Vector3(end.x, -.57, end.z + .15), end]).getPoints(16)];
}));

function traceGeometry(paths: Vector3[][]) {
  return new BufferGeometry().setFromPoints(paths.flatMap(path => path.slice(1).flatMap((end, index) => [path[index], end])));
}

function Circuit({ input, detail }: { input: Input; detail: number }) {
  const [focus, setFocus] = useState(-1);
  const selected = useRef(-1);
  const chip = useRef<Group>(null);
  const docks = useRef<(Group | null)[]>([]);
  const beam = useRef<Group>(null);
  const board = useMemo(() => traceGeometry(routes.flat()), []);
  const featured = useMemo(() => traceGeometry(routes[focus] ?? []), [focus]);
  const passive = useMemo(() => circuitSockets.filter((_, index) => index !== focus), [focus]);
  useEffect(() => () => board.dispose(), [board]);
  useEffect(() => () => featured.dispose(), [featured]);
  useFrame(({ clock }, delta) => {
    if (!isInView(input, "tecnologias")) return;
    const next = featuredTechnologyNames.indexOf(input.current.focus.tecnologias ?? "");
    if (next !== selected.current) { selected.current = next; setFocus(next); }
    if (chip.current) {
      chip.current.position.z = damp(chip.current.position.z, circuitSockets[focus].z + .63, delta);
      chip.current.rotation.y = damp(chip.current.rotation.y, .42, delta);
    }
    docks.current.forEach((node,index) => {
      if (node) node.position.z = damp(node.position.z, port(index).z + (featuredProjects[index].technologies.includes(featuredTechnologyNames[next]) ? .46 : 0), delta);
    });
    beam.current?.children.forEach((node,index) => {
      const path = routes[next]?.[index];
      if (path) node.position.copy(path[Math.floor((clock.elapsedTime*.8 % 1) * (path.length-1))]);
    });
  });
  return <>
    <Part shape="fork" scale={[1.17,.36,.66]} rotation-z={-.31} position={[-.41,.01,-.37]} finish="titanium" />
    <lineSegments geometry={board}><lineBasicMaterial color="#a7926f" transparent opacity={.56} /></lineSegments>
    <lineSegments geometry={featured}><lineBasicMaterial color={signalColor} toneMapped={false} /></lineSegments>
    <PartBatch shape="plate" finish="graphite" locations={passive} scale={[.2385,.243,.2925]} />
    <PartBatch shape="link" finish="titanium" locations={passive} scale={[.1845,.1125,.162]} offset={.072} />
    {focus >= 0 && <group key={focus} position={socket(focus)} ref={chip} scale={.45}>
      <Part shape="plate" finish="champagne" scale={[.53,.54,.65]} />
      <Part shape="link" finish="ceramic" scale={[.41,.25,.36]} position-z={.16} />
    </group>}
    {featuredProjects.map((project,index) => <group key={project.id} position={port(index)} ref={node => {docks.current[index] = node;}}><Coupler finish={exhibitFinishes[project.id]} /></group>)}
    {detail > 0 && <group ref={beam}>{(routes[focus] ?? []).map((_,index) => <Part key={index} shape="blade" finish="champagne" scale={[.085,.14,.25]} />)}</group>}
  </>;
}

const labShapes = [
  [[-1,0],[0,0],[1,0],[1,1],[2,1]],
  [[-1,0],[0,0],[1,0],[0,1]],
  [[-1,-1],[-1,0],[1,0],[1,1],[0,0]],
  [[-1,0],[0,0],[1,0],[-1,1],[1,1],[0,-1]],
  [[-1,-1],[-1,0],[1,-1],[1,0]],
  [[-1,0],[0,0],[1,0],[-1,1],[0,1],[1,1]],
  [[-1,-1],[0,0],[1,1],[2,0]],
];

const labOrigins = experiments.map((_, index) => {
  const angle = index * Math.PI * 2 / experiments.length + .16;
  return new Vector3(Math.cos(angle) * (1.55 + index * .055), Math.sin(angle) * 1.07, Math.sin(angle * 1.4) * .84);
});
const labFinishes = ["champagne", "ceramic", "ember"] as const;
const labPieceFinish = (index: number, part: number) => labFinishes[part % 3 === 0 ? 0 : index % 2 ? 2 : 1];

function Laboratory({ input }: { input: Input }) {
  const [focus, setFocus] = useState(-1);
  const lastFocus = useRef(-1);
  const module = useRef<Group>(null);
  const passiveFrames = useMemo(() => labOrigins.filter((_, index) => index !== focus), [focus]);
  const passivePieces = useMemo(() => (["plate", "link"] as const).flatMap(shape => labFinishes.map(finish => ({
    shape,
    finish,
    locations: labOrigins.flatMap((origin, index) => index === focus || (index === 4 ? "link" : "plate") !== shape
      ? []
      : labShapes[index].flatMap(([x, y], part) => labPieceFinish(index, part) === finish
        ? [new Vector3(origin.x + x * .17, origin.y + y * .155, origin.z + .13)]
        : [])),
  }))), [focus]);
  useFrame(({ clock }, delta) => {
    if (!isInView(input, "lab")) return;
    const selected = experiments.findIndex(item => input.current.focus.lab === `lab:${item.id}`);
    if (selected !== lastFocus.current) {
      lastFocus.current = selected;
      setFocus(selected);
    }
    const node = module.current;
    if (!node || focus < 0) return;
    node.position.z = damp(node.position.z, labOrigins[focus].z + .85, delta);
    node.rotation.x = damp(node.rotation.x, -.36, delta);
    const time = clock.elapsedTime;
    node.children[1].children.forEach((piece, part) => {
      const [x, y] = labShapes[focus][part];
      const wave = Math.sin(time * 3.7 - part * .47);
      let shiftX = 0;
      let shiftY = 0;
      let flip = 0;
      if (focus === 0) shiftY = wave * .07;
      if (focus === 1) shiftY = (1 - time * .42 % 1) * .25;
      if (focus === 2 && part === 4) { shiftX = wave * .2; shiftY = wave * .09; }
      if (focus === 3 && part === 5) shiftX = wave * .21;
      if (focus === 4) flip = wave * .63;
      if (focus === 5) shiftY = -Math.max(0, wave) * .08;
      if (focus === 6) shiftY = wave * .12;
      piece.position.x = damp(piece.position.x, x * .17 + shiftX, delta);
      piece.position.y = damp(piece.position.y, y * .155 + shiftY, delta);
      piece.rotation.y = damp(piece.rotation.y, flip, delta);
    });
  });
  return <>
    <group scale={1.28} position-z={-.49}><Coupler finish="ceramic" /></group>
    <PartBatch shape="fork" finish="titanium" locations={passiveFrames} scale={[.44,.74,.52]} />
    {passivePieces.map(({ shape, finish, locations }) =>
      <PartBatch key={`${shape}-${finish}`} shape={shape} finish={finish} locations={locations} scale={[.09,.145,.33]} />)}
    {focus >= 0 && (
      <group key={focus} ref={module} position={labOrigins[focus]}>
        <Part shape="fork" scale={[.44,.74,.52]} finish="titanium" />
        <group>{labShapes[focus].map(([x,y],part) => <Part key={part} shape={focus === 4 ? "link" : "plate"}
          finish={labPieceFinish(focus, part)}
          position={[x*.17,y*.155,.13]} scale={[.09,.145,.33]} />)}</group>
      </group>
    )}
  </>;
}

function Convergence({ input }: { input: Input }) {
  const arms = useRef<(Group | null)[]>([]);
  useFrame((_,delta) => {
    if (!isInView(input, "contato")) return;
    const value = smooth((input.current.progress.contato ?? 0) * 1.7 + .15);
    const target = Number(input.current.focus.contato);
    arms.current.forEach((arm,index) => {
      if (!arm) return;
      const angle = index / 5 * Math.PI * 2 + (1-value)*.56;
      const distance = 1.41 + (1-value)*.62 + (input.current.focus.contato && target===index ? .24 : 0);
      arm.position.set(Math.cos(angle)*distance,Math.sin(angle)*distance*.75,.22 + value*.37 + Math.sin(angle)*.56);
      arm.rotation.z = damp(arm.rotation.z,angle + Math.PI,delta);
    });
  });
  return <>
    <group scale={1.5} position-z={.21}><Coupler finish="champagne" /></group>
    {Array.from({length:5},(_,index) => <group key={index} ref={node => { arms.current[index] = node; }}>
      <Part shape="fork" scale={[.65,.32,.75]} finish={index%2?"titanium":"graphite"} />
      <Part shape="blade" scale={[.48,.21,.63]} finish="champagne" position={[.26,0,.23]} />
      <Part shape="link" scale={[.30,.25,.43]} finish="ceramic" position={[-.37,.09,.18]} />
    </group>)}
  </>;
}

export function SectionModel({ section, input, detail }: { section: WorldSection; input: Input; detail: number }) {
  switch (section) {
    case "projetos": return <Gallery input={input} />;
    case "sobre": return <Architecture input={input} />;
    case "tecnologias": return <Circuit input={input} detail={detail} />;
    case "lab": return <Laboratory input={input} />;
    case "cursos": return <Architecture input={input} archive />;
    case "contato": return <Convergence input={input} />;
    default: return null;
  }
}
