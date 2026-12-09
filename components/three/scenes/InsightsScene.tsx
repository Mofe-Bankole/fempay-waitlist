"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useStore } from "@/lib/store";
import { stageStore } from "@/lib/stage-store";
import { COLORS, material, mats } from "../materials";
import { Coin } from "../parts";
import { clamp, damp, easeOutBack, readFrame } from "../runtime";
import type { SceneProps } from "./types";

const SEGMENTS = 26;
const SWEEP = Math.PI * 1.5;
const RADIUS = 1.65;
const BARS = [0.55, 0.9, 0.7, 1.25, 0.8];
const BAR_MATS = ["teal", "grape", "sun", "bubblegum", "teal"] as const;

export default function InsightsScene({ track }: SceneProps) {
  const lite = useStore(stageStore, (s) => s.lite);
  const gauge = useRef<THREE.Group>(null);
  const segs = useRef<THREE.InstancedMesh>(null);
  const needle = useRef<THREE.Group>(null);
  const chart = useRef<THREE.Group>(null);
  const bars = useRef<(THREE.Group | null)[]>([]);
  const coin = useRef<THREE.Mesh>(null);
  const st = useRef({ t: 0, fill: 0, lit: -1, tilt: 0 });

  const palette = useMemo(() => {
    const a = new THREE.Color(COLORS.teal);
    const b = new THREE.Color(COLORS.grape);
    const c = new THREE.Color(COLORS.bubblegum);
    return Array.from({ length: SEGMENTS }, (_, i) => {
      const k = i / (SEGMENTS - 1);
      return k < 0.5 ? a.clone().lerp(b, k * 2) : b.clone().lerp(c, (k - 0.5) * 2);
    });
  }, []);
  const off = useMemo(() => new THREE.Color(COLORS.lilac), []);
  const segMat = material("gaugeSegment", { color: COLORS.white, roughness: 0.3 });
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, delta) => {
    const f = readFrame(track.current, delta);
    const s0 = st.current;
    s0.t = f.still ? 1.5 : s0.t + f.dt;
    const t = s0.t;
    const wide = f.aspect > 1.3;
    const scale = Math.min(1, f.h / 5.2, wide ? f.w / 9.4 : f.w / 4.6);
    const target = f.still ? 0.72 : 0.12 + 0.68 * clamp((f.progress - 0.18) / 0.45, 0, 1);
    s0.fill = damp(s0.fill, target, 3, f.dt);
    s0.tilt = damp(s0.tilt, f.px, 3, f.dt);

    const g = gauge.current;
    if (g) {
      g.position.set(wide ? -2.2 * scale : 0, wide ? 0 : 0.55 * scale, 0);
      g.scale.setScalar(scale * (wide ? 1 : 0.82) * easeOutBack(clamp(f.enter * 1.4, 0, 1)));
      g.rotation.set(-f.py * 0.12, s0.tilt * 0.3 + Math.sin(t * 0.6) * 0.08, 0);
    }

    const mesh = segs.current;
    if (mesh) {
      const lit = Math.round(s0.fill * SEGMENTS);
      for (let i = 0; i < SEGMENTS; i++) {
        const a = Math.PI * 1.25 - (i / (SEGMENTS - 1)) * SWEEP;
        const on = i < lit;
        const pop = on ? 0.12 + Math.max(0, Math.sin(t * 3 - i * 0.35)) * 0.06 : 0;
        dummy.position.set(Math.cos(a) * RADIUS, Math.sin(a) * RADIUS, pop);
        dummy.rotation.set(0, 0, a - Math.PI / 2);
        dummy.scale.set(1, on ? 1.12 : 0.9, on ? 1.2 : 0.8);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        if (lit !== s0.lit) mesh.setColorAt(i, on ? palette[i] : off);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (lit !== s0.lit && mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      s0.lit = lit;
    }

    if (needle.current) {
      needle.current.rotation.z = Math.PI * 1.25 - s0.fill * SWEEP - Math.PI / 2 + Math.sin(t * 4) * 0.015;
    }

    const c = chart.current;
    if (c) {
      c.position.set(wide ? 2.3 * scale : 0, wide ? -0.9 * scale : -1.75 * scale, 0);
      c.scale.setScalar(scale * (wide ? 1 : 0.62));
      c.rotation.set(-0.08 - f.py * 0.1, -0.35 + s0.tilt * 0.3, 0);
    }
    const grow = clamp((f.enter - 0.2) / 0.7, 0, 1);
    for (let i = 0; i < BARS.length; i++) {
      const b = bars.current[i];
      if (!b) continue;
      const k = easeOutBack(clamp(grow * 1.6 - i * 0.15, 0, 1));
      const wobble = f.still ? 0 : Math.sin(t * 1.6 + i) * 0.05;
      b.scale.y = Math.max(0.001, (BARS[i] * 1.6 + wobble) * k);
    }
    if (coin.current) {
      coin.current.position.set(wide ? 3.7 * scale : 1.3 * scale, wide ? 1.55 * scale : -0.55 * scale, 0.4);
      coin.current.rotation.set(0.25, t * 1.3, 0);
      coin.current.scale.setScalar(scale * (wide ? 0.85 : 0.55) * easeOutBack(clamp(grow * 1.5 - 0.4, 0, 1)));
    }
  });

  return (
    <>
      <group ref={gauge}>
        <mesh material={mats.cream()} position={[0, 0, -0.25]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[2.15, 2.15, 0.3, lite ? 32 : 56]} />
        </mesh>
        <instancedMesh ref={segs} args={[undefined, undefined, SEGMENTS]} material={segMat}>
          <boxGeometry args={[0.2, 0.46, 0.26]} />
        </instancedMesh>
        <group ref={needle}>
          <RoundedBox args={[0.12, 1.25, 0.12]} radius={0.05} smoothness={2} position={[0, 0.55, 0.25]} material={mats.ink()} />
        </group>
        <mesh material={mats.ink()} position={[0, 0, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.22, 28]} />
        </mesh>
        <mesh material={mats.sun()} position={[0, 0, 0.33]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.08, 20]} />
        </mesh>
      </group>
      <group ref={chart}>
        <RoundedBox args={[3.2, 0.18, 1.1]} radius={0.08} smoothness={2} position={[0, -0.1, 0]} material={mats.white()} />
        {BARS.map((_, i) => (
          <group key={i} ref={(el) => void (bars.current[i] = el)} position={[(i - 2) * 0.6, 0, 0]}>
            <RoundedBox args={[0.42, 1, 0.42]} radius={0.1} smoothness={2} position={[0, 0.5, 0]} material={mats[BAR_MATS[i]]()} />
          </group>
        ))}
      </group>
      <Coin ref={coin} />
    </>
  );
}
