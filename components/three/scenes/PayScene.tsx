"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useStore } from "@/lib/store";
import { stageStore } from "@/lib/stage-store";
import { COLORS, geometry, mats, seeded } from "../materials";
import { Coin } from "../parts";
import { clamp, damp, easeOutBack, lerp, readFrame } from "../runtime";
import type { SceneProps } from "./types";

const GRID = 15;
const CELL = 0.115;

function qrCells() {
  const rnd = seeded(42);
  const cells: [number, number][] = [];
  const finder = (r: number, c: number, or: number, oc: number) => {
    const y = r - or;
    const x = c - oc;
    if (x < 0 || y < 0 || x > 4 || y > 4) return null;
    return x === 0 || y === 0 || x === 4 || y === 4 || (x === 2 && y === 2);
  };
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      const f =
        finder(r, c, 0, 0) ?? finder(r, c, 0, GRID - 5) ?? finder(r, c, GRID - 5, 0);
      const inFinderZone = (r < 6 && c < 6) || (r < 6 && c > GRID - 7) || (r > GRID - 7 && c < 6);
      if (f === true) cells.push([r, c]);
      else if (f === null && !inFinderZone && rnd() > 0.52) cells.push([r, c]);
    }
  }
  return cells;
}

function planeGeometry() {
  return geometry("paperPlane", () => {
    const nose = [1, 0, 0];
    const tail = [-0.62, 0.04, 0];
    const left = [-0.7, 0.16, 0.62];
    const right = [-0.7, 0.16, -0.62];
    const keel = [-0.62, -0.3, 0];
    const v = [
      ...nose, ...tail, ...left,
      ...nose, ...right, ...tail,
      ...nose, ...keel, ...tail,
      ...nose, ...tail, ...keel,
    ];
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    return g;
  });
}

const TRAIL = 7;

export default function PayScene({ track }: SceneProps) {
  const lite = useStore(stageStore, (s) => s.lite);
  const tile = useRef<THREE.Group>(null);
  const modules = useRef<THREE.InstancedMesh>(null);
  const plane = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const coin = useRef<THREE.Mesh>(null);
  const dots = useRef<(THREE.Mesh | null)[]>([]);
  const cells = useMemo(() => qrCells(), []);
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-2.3, 0.4, 0.6),
          new THREE.Vector3(-0.6, 1.5, 1.6),
          new THREE.Vector3(1.6, 0.9, 1.2),
          new THREE.Vector3(2.4, -0.4, 0),
          new THREE.Vector3(1.2, -1.4, -1.4),
          new THREE.Vector3(-1.2, -1.2, -1.2),
        ],
        true,
        "centripetal",
      ),
    [],
  );
  const ringMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: COLORS.teal, transparent: true, opacity: 0, depthWrite: false }),
    [],
  );
  const tmp = useMemo(
    () => ({
      p: new THREE.Vector3(),
      q: new THREE.Vector3(),
      start: new THREE.Vector3(),
      m: new THREE.Object3D(),
      history: Array.from({ length: TRAIL * 4 }, () => new THREE.Vector3()),
    }),
    [],
  );
  const st = useRef({ t: 0, tilt: 0, enter: 0, head: 0, filled: 0 });

  useLayoutEffect(() => {
    const mesh = modules.current;
    if (!mesh) return;
    const o = new THREE.Object3D();
    const half = ((GRID - 1) * CELL) / 2;
    cells.forEach(([r, c], i) => {
      o.position.set(c * CELL - half, half - r * CELL, 0.16);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [cells]);

  useEffect(() => () => ringMat.dispose(), [ringMat]);

  useFrame((_, delta) => {
    const f = readFrame(track.current, delta);
    const s0 = st.current;
    s0.t = f.still ? 2.2 : s0.t + f.dt;
    const t = s0.t;
    s0.enter = f.still ? 1 : damp(s0.enter, f.enter, 3, f.dt);
    const e = s0.enter;
    const scale = Math.min(1, f.w / 6, f.h / 5.6);

    const g = tile.current;
    if (g) {
      s0.tilt = damp(s0.tilt, f.px, 3, f.dt);
      g.scale.setScalar(scale * easeOutBack(clamp(e * 1.3, 0, 1)));
      g.rotation.set(-f.py * 0.15 + Math.sin(t * 0.7) * 0.05, -0.25 + s0.tilt * 0.35 + Math.sin(t * 0.5) * 0.12, 0.04);
      g.position.y = Math.sin(t * 1.1) * 0.08;
    }

    const loop = (t * 0.11) % 1;
    curve.getPointAt(loop, tmp.p);
    curve.getPointAt((loop + 0.01) % 1, tmp.q);
    tmp.p.multiplyScalar(scale);
    tmp.q.multiplyScalar(scale);
    const fly = clamp((e - 0.15) / 0.75, 0, 1);
    const start = tmp.start.set(-f.w * 0.7, f.h * 0.4, 1);
    const pl = plane.current;
    if (pl) {
      pl.position.copy(start).lerp(tmp.p, fly);
      tmp.m.position.copy(pl.position);
      tmp.m.lookAt(fly < 1 ? tmp.p : tmp.q);
      pl.quaternion.copy(tmp.m.quaternion);
      pl.rotateY(-Math.PI / 2);
      pl.rotateX(-0.95 + Math.sin(t * 2) * 0.25);
      pl.scale.setScalar(scale * 0.55 * (0.4 + 0.6 * fly));
    }

    if (!lite) {
      const size = tmp.history.length;
      s0.head = (s0.head + 1) % size;
      if (pl) tmp.history[s0.head].copy(pl.position);
      s0.filled = Math.min(size, s0.filled + 1);
      for (let i = 0; i < TRAIL; i++) {
        const d = dots.current[i];
        if (!d) continue;
        const back = (i + 1) * 4;
        const h = tmp.history[(s0.head - back + size * 2) % size];
        if (back < s0.filled && !f.still) {
          d.visible = true;
          d.position.copy(h);
          d.scale.setScalar(scale * (1 - i / TRAIL) * 0.9);
        } else d.visible = false;
      }
    }

    const ping = f.still ? 1 : (loop * 2) % 1;
    if (ring.current) {
      ring.current.scale.setScalar(scale * lerp(1.1, 2.1, ping));
      (ring.current.material as THREE.MeshBasicMaterial).opacity = (1 - ping) * 0.55 * e;
    }
    if (coin.current) {
      coin.current.position.set(scale * 1.25, scale * (1.15 + Math.sin(t * 1.6) * 0.1), scale * 0.6);
      coin.current.rotation.set(0.2, t * 1.4, 0.3);
      coin.current.scale.setScalar(scale * 0.7 * easeOutBack(clamp((e - 0.3) * 2, 0, 1)));
    }
  });

  return (
    <>
      <group ref={tile}>
        <RoundedBox args={[2.3, 2.3, 0.26]} radius={0.16} smoothness={lite ? 2 : 4} material={mats.white()} />
        <RoundedBox args={[2.46, 2.46, 0.18]} radius={0.2} smoothness={2} material={mats.teal()} position={[0, 0, -0.06]} />
        <instancedMesh ref={modules} args={[undefined, undefined, cells.length]} material={mats.ink()}>
          <boxGeometry args={[CELL * 0.92, CELL * 0.92, 0.08]} />
        </instancedMesh>
      </group>
      <mesh ref={ring} material={ringMat} rotation={[0, 0, 0]}>
        <torusGeometry args={[1.25, 0.03, 8, 64]} />
      </mesh>
      <group ref={plane}>
        <mesh geometry={planeGeometry()} material={mats.plane()} />
      </group>
      <Coin ref={coin} />
      {lite
        ? null
        : Array.from({ length: TRAIL }, (_, i) => (
            <mesh key={i} ref={(el) => void (dots.current[i] = el)} material={mats.grapeLight()}>
              <sphereGeometry args={[0.045, 8, 6]} />
            </mesh>
          ))}
    </>
  );
}
