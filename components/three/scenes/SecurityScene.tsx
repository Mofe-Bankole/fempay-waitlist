"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useStore } from "@/lib/store";
import { stageStore } from "@/lib/stage-store";
import { COLORS, mats } from "../materials";
import { shieldGeometry, sparkleGeometry } from "../parts";
import { clamp, damp, easeOutBack, readFrame } from "../runtime";
import type { SceneProps } from "./types";

const ORBIT = ["sun", "teal", "bubblegum", "grapeLight", "sun", "teal"] as const;

export default function SecurityScene({ track }: SceneProps) {
  const lite = useStore(stageStore, (s) => s.lite);
  const smooth = lite ? 2 : 4;
  const lock = useRef<THREE.Group>(null);
  const shackle = useRef<THREE.Group>(null);
  const shield = useRef<THREE.Mesh>(null);
  const pulse = useRef<THREE.Mesh>(null);
  const orbit = useRef<(THREE.Mesh | null)[]>([]);
  const pulseMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: COLORS.teal, transparent: true, opacity: 0, depthWrite: false }),
    [],
  );
  const st = useRef({ t: 0, closed: 0, lockedAt: -10, wasLocked: false, tilt: 0 });

  useEffect(() => () => pulseMat.dispose(), [pulseMat]);

  useFrame((_, delta) => {
    const f = readFrame(track.current, delta);
    const s0 = st.current;
    s0.t = f.still ? 3 : s0.t + f.dt;
    const t = s0.t;
    const scale = Math.min(1, f.w / 5.6, f.h / 5.4);
    s0.tilt = damp(s0.tilt, f.px, 3, f.dt);

    const locked = f.enter > 0.7;
    if (locked && !s0.wasLocked) s0.lockedAt = t;
    s0.wasLocked = locked;
    s0.closed = f.still ? 1 : damp(s0.closed, locked ? 1 : 0, 9, f.dt);
    const since = t - s0.lockedAt;
    const thunk = !f.still && since < 0.5 ? Math.sin((since / 0.5) * Math.PI) : 0;

    const l = lock.current;
    if (l) {
      l.position.set(0, -0.25 * scale - thunk * 0.12 * scale + Math.sin(t * 1.2) * 0.06 * scale, 0.3);
      l.scale.setScalar(scale * easeOutBack(clamp(f.enter * 1.5, 0, 1)) * (1 + thunk * 0.06));
      l.rotation.set(-f.py * 0.12, s0.tilt * 0.4 + Math.sin(t * 0.6) * 0.1, 0);
    }
    if (shackle.current) {
      const open = 1 - s0.closed;
      shackle.current.position.set(-0.56, 0.8 + open * 0.55, 0);
      shackle.current.rotation.y = open * 0.9;
    }
    if (shield.current) {
      shield.current.position.set(0, 0.15 * scale, -1.2);
      shield.current.rotation.set(0, Math.sin(t * 0.5) * 0.2 - s0.tilt * 0.15, 0);
      shield.current.scale.setScalar(scale * 1.65 * easeOutBack(clamp(f.enter * 1.3 - 0.1, 0, 1)));
    }
    if (pulse.current) {
      const p = f.still ? 1 : clamp(since / 1.1, 0, 1);
      pulse.current.position.set(0, 0, -0.4);
      pulse.current.scale.setScalar(scale * (1 + p * 1.4));
      (pulse.current.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.6;
    }
    for (let i = 0; i < orbit.current.length; i++) {
      const o = orbit.current[i];
      if (!o) continue;
      const a = t * 0.6 + (i / orbit.current.length) * Math.PI * 2;
      const r = 2.15 * scale;
      o.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.42 + 0.1 * scale, Math.sin(a) * 1.2);
      o.rotation.set(t * 1.5, t, 0);
      o.scale.setScalar(scale * (0.9 + 0.25 * Math.sin(t * 2 + i)) * clamp(f.enter * 1.4 - 0.3, 0, 1));
    }
  });

  return (
    <>
      <mesh ref={shield} geometry={shieldGeometry()} material={mats.teal()} />
      <mesh ref={pulse} material={pulseMat}>
        <torusGeometry args={[1.4, 0.05, 8, 64]} />
      </mesh>
      <group ref={lock}>
        <RoundedBox args={[2, 1.6, 0.8]} radius={0.28} smoothness={smooth} material={mats.grape()} />
        <mesh material={mats.ink()} position={[0, 0.12, 0.41]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.17, 0.17, 0.05, 20]} />
        </mesh>
        <RoundedBox args={[0.14, 0.42, 0.05]} radius={0.05} smoothness={2} position={[0, -0.14, 0.41]} material={mats.ink()} />
        <group ref={shackle} position={[-0.56, 0.8, 0]}>
          <group position={[0.56, 0, 0]}>
            <mesh material={mats.silver()} position={[0, 0.5, 0]}>
              <torusGeometry args={[0.56, 0.15, 14, 36, Math.PI]} />
            </mesh>
            <mesh material={mats.silver()} position={[-0.56, 0.2, 0]}>
              <cylinderGeometry args={[0.15, 0.15, 0.6, 16]} />
            </mesh>
            <mesh material={mats.silver()} position={[0.56, 0.2, 0]}>
              <cylinderGeometry args={[0.15, 0.15, 0.6, 16]} />
            </mesh>
          </group>
        </group>
      </group>
      {lite
        ? null
        : ORBIT.map((m, i) => (
            <mesh key={i} ref={(el) => void (orbit.current[i] = el)} geometry={sparkleGeometry()} material={mats[m]()} />
          ))}
    </>
  );
}
