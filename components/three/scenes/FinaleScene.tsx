"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useStore } from "@/lib/store";
import { stageStore } from "@/lib/stage-store";
import { waitlistStore } from "@/lib/waitlist-store";
import { COLORS, material, seeded } from "../materials";
import { Bolt, Coin, GiftBox, coinGeometry, coinMaterials } from "../parts";
import { clamp, damp, easeOutBack, readFrame } from "../runtime";
import type { SceneProps } from "./types";

type Anchor = [x: number, y: number, s: number];

const KINDS = ["coin", "bolt", "gift", "coin"] as const;
const WIDE: Anchor[] = [
  [-0.82, 0.5, 1],
  [0.8, 0.58, 0.9],
  [0.82, -0.52, 0.85],
  [-0.8, -0.5, 0.8],
];
const TALL: Anchor[] = [
  [-0.74, 0.93, 0.8],
  [0.76, 0.92, 0.75],
  [0.76, -0.95, 0.7],
  [-0.76, -0.95, 0.7],
];

const DURATION = 2.8;
const CONFETTI_COLORS = [COLORS.sun, COLORS.teal, COLORS.bubblegum, COLORS.white, COLORS.grapeLight];

export default function FinaleScene({ track }: SceneProps) {
  const lite = useStore(stageStore, (s) => s.lite);
  const coinCount = lite ? 14 : 30;
  const confettiCount = lite ? 24 : 56;
  const items = useRef<(THREE.Object3D | null)[]>([]);
  const coins = useRef<THREE.InstancedMesh>(null);
  const confetti = useRef<THREE.InstancedMesh>(null);
  const st = useRef({ t: 0, joinedAt: waitlistStore.get().joinedAt, burst: -100, tilt: 0, colored: false, cleared: false });
  const confettiMat = material("confetti", { color: COLORS.white, roughness: 0.5 });
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const rnd = seeded(99);
    const make = (n: number) =>
      Array.from({ length: n }, () => ({
        vx: (rnd() * 2 - 1) * 0.42,
        vy: 0.55 + rnd() * 0.55,
        vz: (rnd() * 2 - 1) * 2,
        spin: 3 + rnd() * 8,
        axis: rnd() * Math.PI,
        delay: rnd() * 0.18,
        color: CONFETTI_COLORS[Math.floor(rnd() * CONFETTI_COLORS.length)],
      }));
    return { coins: make(coinCount), confetti: make(confettiCount) };
  }, [coinCount, confettiCount]);

  useFrame((_, delta) => {
    const f = readFrame(track.current, delta);
    const s0 = st.current;
    s0.t = f.still ? 1.2 : s0.t + f.dt;
    const t = s0.t;
    s0.tilt = damp(s0.tilt, f.px, 3, f.dt);
    const tall = f.aspect < 0.9;
    const s = Math.min(1, f.h / 6.5, f.w / (tall ? 6.2 : 7));

    const joinedAt = waitlistStore.get().joinedAt;
    if (joinedAt !== s0.joinedAt) {
      s0.joinedAt = joinedAt;
      if (!f.still) s0.burst = t;
    }
    const since = t - s0.burst;
    const party = since >= 0 && since < 1.2 ? Math.sin((since / 1.2) * Math.PI) : 0;

    for (let i = 0; i < KINDS.length; i++) {
      const o = items.current[i];
      if (!o) continue;
      const [ax, ay, as] = (tall ? TALL : WIDE)[i];
      o.position.set(
        ax * (f.w / 2) + s0.tilt * 0.2,
        ay * (f.h / 2) + Math.sin(t * 1.1 + i * 1.7) * 0.15 + party * 0.4,
        0,
      );
      o.scale.setScalar(s * as * easeOutBack(clamp(f.enter * 1.4 - i * 0.1, 0, 1)));
      const kind = KINDS[i];
      if (kind === "coin") o.rotation.set(0.3, t * 1.2 + i + party * 8, 0);
      else if (kind === "bolt") o.rotation.set(0, Math.sin(t * 0.8) * 0.5 + party * 6, 0.25);
      else o.rotation.set(0.35, t * 0.5 + party * 5, 0);
    }

    const ox = 0;
    const oy = -0.15 * f.h;
    const g = -f.h * 1.15;
    const animate = (mesh: THREE.InstancedMesh | null, list: typeof particles.coins, size: number, flat: boolean) => {
      if (!mesh) return;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const k = since - p.delay;
        if (k < 0 || k > DURATION) {
          dummy.scale.setScalar(0);
        } else {
          dummy.position.set(
            ox + p.vx * f.w * k,
            oy + p.vy * f.h * 1.1 * k + 0.5 * g * k * k,
            p.vz * k,
          );
          dummy.rotation.set(p.axis + k * p.spin, k * p.spin * 0.7, flat ? k * p.spin * 0.5 : 0);
          const fade = 1 - clamp((k - (DURATION - 0.5)) / 0.5, 0, 1);
          dummy.scale.setScalar(size * s * fade);
        }
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };
    const active = since >= 0 && since < DURATION + 0.3;
    if (active || !s0.cleared) {
      animate(coins.current, particles.coins, 0.42, false);
      animate(confetti.current, particles.confetti, 1, true);
      s0.cleared = !active;
    }

    const c = confetti.current;
    if (c && !s0.colored) {
      const col = new THREE.Color();
      particles.confetti.forEach((p, i) => c.setColorAt(i, col.set(p.color)));
      if (c.instanceColor) c.instanceColor.needsUpdate = true;
      s0.colored = true;
    }
  });

  return (
    <>
      {KINDS.map((kind, i) =>
        kind === "coin" ? (
          <Coin key={i} ref={(el) => void (items.current[i] = el)} />
        ) : kind === "bolt" ? (
          <Bolt key={i} ref={(el) => void (items.current[i] = el)} />
        ) : (
          <GiftBox key={i} ref={(el) => void (items.current[i] = el)} smooth={2} />
        ),
      )}
      <instancedMesh
        key={`coins-${coinCount}`}
        ref={coins}
        args={[coinGeometry(), coinMaterials(), coinCount]}
        frustumCulled={false}
      />
      <instancedMesh
        key={`confetti-${confettiCount}`}
        ref={confetti}
        args={[undefined, confettiMat, confettiCount]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.16, 0.1, 0.02]} />
      </instancedMesh>
    </>
  );
}
