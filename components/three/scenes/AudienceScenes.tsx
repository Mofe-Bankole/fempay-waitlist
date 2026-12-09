"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useStore } from "@/lib/store";
import { stageStore } from "@/lib/stage-store";
import { mats } from "../materials";
import { Coin } from "../parts";
import { clamp, damp, easeOutBack, readFrame } from "../runtime";
import type { SceneProps } from "./types";

export function StudentScene({ track, hover }: SceneProps) {
  const lite = useStore(stageStore, (s) => s.lite);
  const root = useRef<THREE.Group>(null);
  const cap = useRef<THREE.Group>(null);
  const tassel = useRef<THREE.Group>(null);
  const st = useRef({ t: 0, lift: 0, flip: 0, tilt: 0 });

  useFrame((_, delta) => {
    const f = readFrame(track.current, delta);
    const s0 = st.current;
    s0.t = f.still ? 1 : s0.t + f.dt;
    const t = s0.t;
    const on = !f.still && hover.current;
    const scale = Math.min(1.75, f.h / 3.6, f.w / 3.4);
    s0.lift = damp(s0.lift, on ? 0.85 : 0, 5, f.dt);
    s0.flip = on ? s0.flip + f.dt * 7 : damp(s0.flip, Math.round(s0.flip / (Math.PI * 2)) * Math.PI * 2, 4, f.dt);
    s0.tilt = damp(s0.tilt, f.px, 3, f.dt);

    if (root.current) {
      root.current.position.set(0, -0.35 * scale, 0);
      root.current.scale.setScalar(scale * easeOutBack(clamp(f.enter * 1.4, 0, 1)));
      root.current.rotation.set(0.12, s0.tilt * 0.35 + Math.sin(t * 0.6) * 0.15, 0);
    }
    if (cap.current) {
      cap.current.position.y = 0.72 + s0.lift + Math.sin(t * 1.5) * 0.05;
      cap.current.rotation.set(0.1 + Math.sin(s0.flip) * 0.15, s0.flip * 0.5, 0);
    }
    if (tassel.current) {
      tassel.current.rotation.z = Math.sin(t * 2.4) * 0.25 + s0.lift * 0.4;
    }
  });

  return (
    <group ref={root}>
      <RoundedBox args={[1.9, 0.32, 1.3]} radius={0.08} smoothness={lite ? 2 : 3} position={[0, -0.2, 0]} material={mats.teal()} />
      <RoundedBox args={[1.75, 0.3, 1.2]} radius={0.08} smoothness={lite ? 2 : 3} position={[0.08, 0.12, 0]} rotation={[0, 0.18, 0]} material={mats.bubblegum()} />
      <RoundedBox args={[1.86, 0.05, 1.26]} radius={0.02} smoothness={1} position={[0, -0.2, 0.03]} material={mats.white()} />
      <group ref={cap}>
        <mesh material={mats.ink()} position={[0, -0.12, 0]}>
          <cylinderGeometry args={[0.6, 0.66, 0.42, 32]} />
        </mesh>
        <group rotation={[0, Math.PI / 4, 0]}>
          <RoundedBox args={[1.9, 0.1, 1.9]} radius={0.04} smoothness={2} position={[0, 0.12, 0]} material={mats.ink()} />
        </group>
        <mesh material={mats.sun()} position={[0, 0.19, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.06, 16]} />
        </mesh>
        <group ref={tassel} position={[0, 0.2, 0]}>
          <mesh material={mats.sun()} position={[0.47, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.025, 0.025, 0.94, 6]} />
          </mesh>
          <mesh material={mats.sun()} position={[0.94, -0.28, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.56, 6]} />
          </mesh>
          <mesh material={mats.sun()} position={[0.94, -0.62, 0]}>
            <cylinderGeometry args={[0.03, 0.09, 0.22, 10]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

const STRIPES = 7;

export function MerchantScene({ track, hover }: SceneProps) {
  const lite = useStore(stageStore, (s) => s.lite);
  const root = useRef<THREE.Group>(null);
  const awning = useRef<(THREE.Mesh | null)[]>([]);
  const coin = useRef<THREE.Mesh>(null);
  const st = useRef({ t: 0, joy: 0, tilt: 0 });

  useFrame((_, delta) => {
    const f = readFrame(track.current, delta);
    const s0 = st.current;
    s0.t = f.still ? 1 : s0.t + f.dt;
    const t = s0.t;
    const on = !f.still && hover.current;
    const scale = Math.min(1.65, f.h / 3.7, f.w / 3.6);
    s0.joy = damp(s0.joy, on ? 1 : 0, 6, f.dt);
    s0.tilt = damp(s0.tilt, f.px, 3, f.dt);

    if (root.current) {
      const hop = Math.abs(Math.sin(t * 6)) * 0.12 * s0.joy;
      root.current.position.set(0, (-0.45 + hop) * scale, 0);
      root.current.scale.setScalar(scale * easeOutBack(clamp(f.enter * 1.4, 0, 1)));
      root.current.rotation.set(0.12, -0.35 + s0.tilt * 0.35 + Math.sin(t * 0.6) * 0.12 + s0.joy * 0.35, 0);
    }
    for (let i = 0; i < STRIPES; i++) {
      const m = awning.current[i];
      if (!m) continue;
      m.rotation.x = 0.7 + Math.sin(t * (2 + s0.joy * 6) + i * 0.8) * (0.04 + s0.joy * 0.12);
    }
    if (coin.current) {
      coin.current.position.set(0.95, 1.55 + Math.sin(t * 2) * 0.08 + s0.joy * 0.35, 0.3);
      coin.current.rotation.set(0.2, t * (1.5 + s0.joy * 6), 0);
      coin.current.scale.setScalar(0.65);
    }
  });

  const width = 2.4;
  const stripeW = width / STRIPES;

  return (
    <group ref={root}>
      <RoundedBox args={[width, 1.45, 1.2]} radius={0.12} smoothness={lite ? 2 : 3} material={mats.cream()} />
      <RoundedBox args={[width + 0.12, 0.14, 1.32]} radius={0.05} smoothness={2} position={[0, 0.78, 0]} material={mats.grape()} />
      <RoundedBox args={[1.5, 0.42, 0.16]} radius={0.1} smoothness={2} position={[0, 1.1, 0.25]} material={mats.bubblegum()} />
      <RoundedBox args={[0.58, 0.9, 0.06]} radius={0.06} smoothness={2} position={[-0.62, -0.27, 0.61]} material={mats.grape()} />
      <mesh material={mats.sun()} position={[-0.42, -0.27, 0.66]}>
        <sphereGeometry args={[0.05, 10, 8]} />
      </mesh>
      <RoundedBox args={[0.95, 0.62, 0.06]} radius={0.06} smoothness={2} position={[0.48, -0.1, 0.61]} material={mats.screen()} />
      <RoundedBox args={[1.05, 0.1, 0.2]} radius={0.04} smoothness={2} position={[0.48, -0.45, 0.66]} material={mats.white()} />
      {Array.from({ length: STRIPES }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => void (awning.current[i] = el)}
          material={i % 2 ? mats.white() : mats.sun()}
          position={[-width / 2 + stripeW * (i + 0.5), 0.62, 0.78]}
          rotation={[0.7, 0, 0]}
        >
          <boxGeometry args={[stripeW * 1.01, 0.5, 0.06]} />
        </mesh>
      ))}
      <Coin ref={coin} />
    </group>
  );
}
