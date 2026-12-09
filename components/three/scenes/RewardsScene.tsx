"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useStore } from "@/lib/store";
import { stageStore } from "@/lib/stage-store";
import { mats } from "../materials";
import { Bolt, Coin, GiftBox, sparkleGeometry } from "../parts";
import { clamp, damp, easeOutBack, readFrame } from "../runtime";
import type { SceneProps } from "./types";

const STACK = 6;
const FOUNTAIN = 3;

export default function RewardsScene({ track }: SceneProps) {
  const lite = useStore(stageStore, (s) => s.lite);
  const bolt = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  const gift = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const stack = useRef<THREE.Group>(null);
  const stackCoins = useRef<(THREE.Mesh | null)[]>([]);
  const fountain = useRef<(THREE.Mesh | null)[]>([]);
  const sparks = useRef<(THREE.Mesh | null)[]>([]);
  const st = useRef({ t: 0, open: 0, tilt: 0, spin: 0 });

  useFrame((_, delta) => {
    const f = readFrame(track.current, delta);
    const s0 = st.current;
    s0.t = f.still ? 2 : s0.t + f.dt;
    const t = s0.t;
    const scale = Math.min(1, f.w / 6.4, f.h / 5);
    s0.tilt = damp(s0.tilt, f.px, 3, f.dt);
    const intro = easeOutBack(clamp(f.enter * 1.3, 0, 1));

    s0.spin = damp(s0.spin, 0.6 + (1 - f.enter) * 6, 2, f.dt);
    if (bolt.current) {
      bolt.current.position.set(0, 0.35 * scale + Math.sin(t * 1.4) * 0.12 * scale, 0);
      bolt.current.rotation.set(-f.py * 0.15, f.still ? 0.4 : bolt.current.rotation.y + s0.spin * f.dt, 0.18 + s0.tilt * 0.12);
      bolt.current.scale.setScalar(scale * 1.25 * intro);
    }
    if (halo.current) {
      halo.current.position.set(0, 0.35 * scale, -0.6);
      halo.current.rotation.z = t * 0.3;
      halo.current.scale.setScalar(scale * intro * (1 + Math.sin(t * 2) * 0.03));
    }

    const openTarget = f.enter > 0.65 ? 1 : 0;
    s0.open = f.still ? 1 : damp(s0.open, openTarget, 5, f.dt);
    if (gift.current) {
      gift.current.position.set(1.95 * scale, -0.95 * scale, 0.3);
      gift.current.rotation.set(0.25, -0.5 + s0.tilt * 0.3 + Math.sin(t * 0.7) * 0.08, 0.05);
      gift.current.scale.setScalar(scale * 0.95 * easeOutBack(clamp(f.enter * 1.3 - 0.15, 0, 1)));
    }
    if (lid.current) {
      lid.current.position.set(-0.45 * s0.open, 0.56 + s0.open * 0.75, 0);
      lid.current.rotation.z = s0.open * 0.75;
    }

    for (let i = 0; i < FOUNTAIN; i++) {
      const c = fountain.current[i];
      if (!c) continue;
      const k = f.still ? 0.4 + i * 0.15 : ((t * 0.55 + i / FOUNTAIN) % 1);
      const show = s0.open > 0.6;
      const gx = 1.95 * scale;
      const gy = -0.6 * scale;
      c.visible = show;
      c.position.set(gx + (k * 1.3 - 0.2) * scale * (i % 2 ? 1 : -0.6), gy + (Math.sin(k * Math.PI) * 2.2 + k * 0.2) * scale, 0.6 + i * 0.1);
      c.rotation.set(t * 4 + i, t * 3, 0);
      c.scale.setScalar(scale * 0.5 * Math.sin(Math.min(1, k * 1.15) * Math.PI));
    }

    if (stack.current) {
      stack.current.position.set(-2 * scale, -1.6 * scale, 0.2);
      stack.current.rotation.set(0.35 - f.py * 0.1, 0.5 + s0.tilt * 0.3, 0);
      stack.current.scale.setScalar(scale);
    }
    const shown = f.still ? STACK : Math.round(clamp((f.progress - 0.15) / 0.4, 0, 1) * STACK);
    for (let i = 0; i < STACK; i++) {
      const c = stackCoins.current[i];
      if (!c) continue;
      const on = i < shown;
      const targetY = i * 0.15 + (on ? 0 : 1.2);
      c.position.y = f.still ? targetY : damp(c.position.y, targetY, 7, f.dt);
      const sc = f.still ? (on ? 0.85 : 0) : damp(c.scale.x, on ? 0.85 : 0, 8, f.dt);
      c.scale.setScalar(Math.max(0.0001, sc));
      c.rotation.set(-Math.PI / 2, 0, i === shown - 1 ? t * 2 : i * 0.7);
    }

    for (let i = 0; i < sparks.current.length; i++) {
      const sp = sparks.current[i];
      if (!sp) continue;
      const a = t * 0.5 + (i / sparks.current.length) * Math.PI * 2;
      sp.position.set(Math.cos(a) * 1.6 * scale, 0.35 * scale + Math.sin(a) * 1.25 * scale, Math.sin(a * 2) * 0.4);
      sp.rotation.set(t, t * 1.3, 0);
      sp.scale.setScalar(scale * intro * (0.8 + 0.3 * Math.sin(t * 3 + i)));
    }
  });

  return (
    <>
      <mesh ref={halo} material={mats.lilac()}>
        <torusGeometry args={[1.45, 0.08, 10, 64]} />
      </mesh>
      <Bolt ref={bolt} />
      <GiftBox ref={gift} lidRef={lid} smooth={lite ? 2 : 3} />
      {Array.from({ length: FOUNTAIN }, (_, i) => (
        <Coin key={`f${i}`} ref={(el) => void (fountain.current[i] = el)} />
      ))}
      <group ref={stack}>
        {Array.from({ length: STACK }, (_, i) => (
          <Coin key={`c${i}`} ref={(el) => void (stackCoins.current[i] = el)} position={[0, 1.2 + i * 0.15, 0]} scale={0.0001} />
        ))}
      </group>
      {lite
        ? null
        : (["sun", "teal", "bubblegum", "grapeLight", "sun"] as const).map((m, i) => (
            <mesh key={`s${i}`} ref={(el) => void (sparks.current[i] = el)} geometry={sparkleGeometry()} material={mats[m]()} />
          ))}
    </>
  );
}
