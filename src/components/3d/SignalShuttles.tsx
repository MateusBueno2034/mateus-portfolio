import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, Object3D } from "three";
import type { IntroSignal } from "../Intro";
import { LANDING_TIME } from "../../lib/opening";

export function SignalShuttles({ signal, detail }: { signal: MutableRefObject<IntroSignal>; detail: number }) {
  const instance = useRef<InstancedMesh>(null);
  const jig = useMemo(() => new Object3D(), []);
  const count = detail === 0 ? 8 : detail === 1 ? 14 : 22;
  const points = useMemo(() => {
    const model = new BufferGeometry();
    model.setAttribute("position", new Float32BufferAttribute([
      -.04, 0, 0, -.018, -.009, 0, .047, -.008, 0,
      -.04, 0, 0, .047, -.008, 0, .066, 0, 0,
      -.04, 0, 0, .066, 0, 0, .047, .008, 0,
      -.04, 0, 0, .047, .008, 0, -.018, .009, 0,
    ], 3));
    return model;
  }, []);
  useFrame(() => {
    const node = instance.current;
    if (!node) return;
    const { progress, releasedAt } = signal.current;
    const now = performance.now();
    const decay = releasedAt ? Math.min(1, (now - releasedAt) / LANDING_TIME) : 0;
    const flow = Math.max(0, progress * (1 - decay * 1.7));
    node.visible = flow > 0.04;
    if (!node.visible) return;
    const visible = Math.ceil(count * flow);
    node.count = visible;
    for (let i = 0; i < visible; i++) {
      const route = (flow * 1.7 + i / count * 2.4 + i * .147) % 1;
      const x = -1.79 + route * 3.65;
      const offset = (i % 8 - 3.5) * .087;
      const turn = Math.max(.33, Math.min(1, Math.abs(x) * .78));
      jig.position.set(x, offset * turn, .12 + flow * .42);
      jig.scale.setScalar(.53 + route * .47);
      jig.rotation.z = x < 0 ? -offset * .7 : offset * .7;
      jig.updateMatrix();
      node.setMatrixAt(i, jig.matrix);
    }
    node.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={instance} args={[points, undefined, count]} visible={false} frustumCulled={false}>
      <meshBasicMaterial color="#bee1ca" transparent opacity={0.74} toneMapped={false} depthWrite={false} />
    </instancedMesh>
  );
}
