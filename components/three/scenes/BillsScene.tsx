"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useStore } from "@/lib/store";
import { stageStore } from "@/lib/stage-store";
import { mats } from "../materials";
import { clamp, damp, easeOutBack, readFrame } from "../runtime";
import type { SceneProps } from "./types";

const TILE_MATS = ["lilac", "teal", "bubblegum", "sun"] as const;

function Phone({ smooth }: { smooth: number }) {
  return (
    <group position={[0, 0, 0.4]}>
      <RoundedBox args={[0.62, 1.05, 0.14]} radius={0.1} smoothness={smooth} material={mats.grape()} />
      <RoundedBox args={[0.5, 0.82, 0.02]} radius={0.05} smoothness={2} position={[0, 0.03, 0.075]} material={mats.screen()} />
      <mesh material={mats.white()} position={[0, -0.44, 0.08]}>
        <sphereGeometry args={[0.035, 10, 8]} />
      </mesh>
    </group>
  );
}

function Signal() {
  return (
    <group position={[0, -0.32, 0.4]}>
      {[0.25, 0.45, 0.65, 0.85].map((h, i) => (
        <RoundedBox
          key={i}
          args={[0.16, h, 0.16]}
          radius={0.05}
          smoothness={2}
          position={[(i - 1.5) * 0.22, h / 2, 0]}
          material={i < 3 ? mats.ink() : mats.white()}
        />
      ))}
    </group>
  );
}

function Bulb({ glowRef }: { glowRef: React.Ref<THREE.Mesh> }) {
  return (
    <group position={[0, 0.06, 0.45]}>
      <mesh ref={glowRef} material={mats.glow()} position={[0, 0.16, 0]}>
        <sphereGeometry args={[0.36, 24, 18]} />
      </mesh>
      <mesh material={mats.silver()} position={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.17, 0.14, 0.3, 16]} />
      </mesh>
      <mesh material={mats.ink()} position={[0, -0.48, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.08, 12]} />
      </mesh>
    </group>
  );
}

function Tv({ smooth }: { smooth: number }) {
  return (
    <group position={[0, -0.08, 0.4]}>
      <RoundedBox args={[1, 0.72, 0.22]} radius={0.1} smoothness={smooth} material={mats.ink()} />
      <RoundedBox args={[0.82, 0.54, 0.02]} radius={0.05} smoothness={2} position={[0, 0, 0.115]} material={mats.screen()} />
      <mesh material={mats.ink()} position={[-0.16, 0.5, 0]} rotation={[0, 0, 0.45]}>
        <cylinderGeometry args={[0.025, 0.025, 0.36, 8]} />
      </mesh>
      <mesh material={mats.ink()} position={[0.16, 0.5, 0]} rotation={[0, 0, -0.45]}>
        <cylinderGeometry args={[0.025, 0.025, 0.36, 8]} />
      </mesh>
      <mesh material={mats.sun()} position={[-0.25, 0.66, 0]}>
        <sphereGeometry args={[0.06, 10, 8]} />
      </mesh>
      <mesh material={mats.sun()} position={[0.25, 0.66, 0]}>
        <sphereGeometry args={[0.06, 10, 8]} />
      </mesh>
    </group>
  );
}

export default function BillsScene({ track }: SceneProps) {
  const lite = useStore(stageStore, (s) => s.lite);
  const smooth = lite ? 2 : 3;
  const tiles = useRef<(THREE.Group | null)[]>([]);
  const glow = useRef<THREE.Mesh>(null);
  const st = useRef({ t: 0, tilt: 0, tiltY: 0 });

  useFrame((_, delta) => {
    const f = readFrame(track.current, delta);
    const s0 = st.current;
    s0.t = f.still ? 1 : s0.t + f.dt;
    const t = s0.t;
    s0.tilt = damp(s0.tilt, f.px, 3, f.dt);
    s0.tiltY = damp(s0.tiltY, f.py, 3, f.dt);
    const row = f.aspect > 1.9;
    const scale = row ? Math.min((f.h * 0.42) / 1.4, (f.w * 0.88) / 8) : Math.min((f.h * 0.36) / 1.4, (f.w * 0.84) / 3.1);

    for (let i = 0; i < 4; i++) {
      const g = tiles.current[i];
      if (!g) continue;
      const x = row ? (i - 1.5) * 2.15 : (i % 2 ? 1 : -1) * 1.08;
      const y = row ? (i % 2 ? -0.2 : 0.2) : i < 2 ? 0.95 : -0.95;
      const k = easeOutBack(clamp(f.enter * 1.8 - i * 0.18, 0, 1));
      const bob = Math.sin(t * 1.3 + i * 1.1) * 0.1;
      g.position.set(x * scale, (y + bob) * scale, 0);
      g.scale.setScalar(scale * Math.max(0.0001, k));
      g.rotation.set(-s0.tiltY * 0.3 + Math.sin(t + i) * 0.06, s0.tilt * 0.45 + (i - 1.5) * -0.08, Math.sin(t * 0.8 + i) * 0.05);
    }
    if (glow.current) {
      const m = glow.current.material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = f.still ? 0.9 : 0.75 + Math.sin(t * 3) * 0.25;
    }
  });

  const items = [<Phone key="p" smooth={smooth} />, <Signal key="s" />, <Bulb key="b" glowRef={glow} />, <Tv key="t" smooth={smooth} />];

  return (
    <>
      {items.map((item, i) => (
        <group key={i} ref={(el) => void (tiles.current[i] = el)}>
          <RoundedBox args={[1.4, 1.4, 0.32]} radius={0.22} smoothness={smooth} material={mats[TILE_MATS[i]]()} />
          {item}
        </group>
      ))}
    </>
  );
}
