"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { waitlistStore } from "@/lib/waitlist-store";
import { stageStore } from "@/lib/stage-store";
import { useStore } from "@/lib/store";
import { mats } from "../materials";
import { Bolt, Coin, GiftBox, Wallet, sparkleGeometry, useSparkles } from "../parts";
import { clamp, damp, easeInOut, easeOutBack, lerp, readFrame } from "../runtime";
import type { SceneProps } from "./types";

type Kind = "coin" | "bolt" | "gift";
type Anchor = [x: number, y: number, z: number, s: number];

const KINDS: Kind[] = ["coin", "coin", "coin", "bolt", "gift", "coin"];

const WIDE: Anchor[] = [
  [-0.8, 0.36, 0, 1],
  [0.84, 0.16, -0.4, 0.9],
  [-0.68, -0.34, 0.5, 0.8],
  [0.86, 0.78, -0.3, 0.7],
  [0.68, -0.5, 0.3, 0.8],
  [-0.88, 0.8, -1.2, 0.6],
];

const TALL: Anchor[] = [
  [-0.82, 0.55, 0.8, 0.8],
  [-0.45, 0.82, -1.0, 0.5],
  [0.86, 0.12, 1.2, 0.65],
  [0.8, 0.56, -0.6, 0.48],
  [-0.84, 0.14, 1.0, 0.65],
  [0.42, 0.84, -1.0, 0.45],
];

const DROP_TOP = 1.5;
const EXTENT_LOW = 1.06;
const EXTENT_HIGH = DROP_TOP + 0.5;

export default function HeroScene({ track }: SceneProps) {
  const lite = useStore(stageStore, (st) => st.lite);
  const count = lite ? 5 : 6;
  const wallet = useRef<THREE.Group>(null);
  const cards = useRef<THREE.Group>(null);
  const drop = useRef<THREE.Mesh>(null);
  const items = useRef<(THREE.Object3D | null)[]>([]);
  const sparkleRefs = useRef<(THREE.Mesh | null)[]>([]);
  const sparkles = useSparkles(lite ? 0 : 10, 7);
  const clock = useRef({ t: 0, joinedAt: waitlistStore.get().joinedAt, celebrate: -10, tilt: 0, lift: 0 });
  const stageEl = useRef<HTMLElement | null>(null);

  useFrame((_, delta) => {
    const f = readFrame(track.current, delta);
    const c = clock.current;
    c.t = f.still ? 1.6 : c.t + f.dt;
    const t = c.t;

    const joinedAt = waitlistStore.get().joinedAt;
    if (joinedAt !== c.joinedAt) {
      c.joinedAt = joinedAt;
      c.celebrate = t;
    }
    const party = f.still ? 0 : clamp((t - c.celebrate) / 1.3, 0, 1);
    const hop = party > 0 && party < 1 ? Math.sin(party * Math.PI) : 0;

    const tall = f.aspect < 0.85;
    const hero = track.current;
    if (!stageEl.current && hero) stageEl.current = hero.parentElement?.querySelector<HTMLElement>("[data-hero-stage]") ?? null;
    let bandTop = -f.h / 2 + 0.3 * f.h;
    let bandBottom = -f.h / 2;
    if (hero && stageEl.current) {
      const hr = hero.getBoundingClientRect();
      const sr = stageEl.current.getBoundingClientRect();
      const k = f.h / Math.max(1, hr.height);
      bandTop = f.h / 2 - (sr.top - hr.top) * k;
      bandBottom = f.h / 2 - (sr.bottom - hr.top) * k;
    }
    const bandH = Math.max(0.5, bandTop - bandBottom);
    const s = Math.min((bandH * 0.94) / (EXTENT_LOW + EXTENT_HIGH), (0.8 * f.w) / 3.2);
    const wy = (bandTop + bandBottom) / 2 - ((EXTENT_HIGH - EXTENT_LOW) / 2) * s;
    const leave = easeInOut(f.leave);

    const w = wallet.current;
    if (w) {
      const intro = f.still ? 1 : easeOutBack(clamp(t / 0.9, 0, 1));
      w.scale.setScalar(s * intro);
      w.position.set(0, wy + Math.sin(t * 1.3) * 0.05 * s + hop * 0.22 * s, 0);
      c.tilt = damp(c.tilt, f.px, 4, f.dt);
      w.rotation.y = c.tilt * 0.38 + Math.sin(t * 0.5) * 0.1 + leave * 0.9 + easeInOut(party) * Math.PI * 2;
      w.rotation.x = damp(w.rotation.x, -f.py * 0.16 + 0.06, 4, f.dt);
    }
    if (cards.current) {
      c.lift = damp(c.lift, leave * 0.5 + hop * 0.3, 6, f.dt);
      cards.current.position.y = Math.sin(t * 1.6) * 0.04 + c.lift;
    }
    if (drop.current) {
      const cycle = f.still ? 0.2 : (t % 2.6) / 2.6;
      const fall = easeInOut(clamp((cycle - 0.25) / 0.6, 0, 1));
      drop.current.position.set(0, lerp(DROP_TOP, 0.35, fall), 0);
      drop.current.rotation.y = t * 3;
      drop.current.scale.setScalar(0.9 * easeOutBack(clamp(cycle / 0.22, 0, 1)));
    }

    const mouthY = wy + 1.1 * s;
    for (let i = 0; i < count; i++) {
      const o = items.current[i];
      if (!o) continue;
      const [ax, ay, az, as] = (tall ? TALL : WIDE)[i];
      const phase = i * 1.7;
      const bx = ax * (f.w / 2) + f.px * 0.25 * (1 + az * 0.25);
      const by = (tall ? bandBottom + ay * bandH : ay * (f.h / 2)) + Math.sin(t * 0.9 + phase) * 0.14 * (tall ? 0.5 : 1) + f.py * 0.15;
      o.position.set(lerp(bx, 0, leave), lerp(by, mouthY, leave), lerp(az, 0, leave));
      const intro = f.still ? 1 : easeOutBack(clamp((t - 0.35 - i * 0.12) / 0.7, 0, 1));
      o.scale.setScalar(s * 0.95 * as * intro * (1 - 0.55 * leave));
      const kind = KINDS[i];
      if (kind === "coin") {
        o.rotation.set(0.3 + Math.sin(t + phase) * 0.2, t * 1.1 + phase + hop * 6, 0);
      } else if (kind === "bolt") {
        o.rotation.set(0, Math.sin(t * 0.8) * 0.6, 0.25 + Math.sin(t * 1.4) * 0.12);
      } else {
        o.rotation.set(0.35, t * 0.45 + phase, Math.sin(t * 0.9) * 0.1);
      }
    }

    for (let i = 0; i < sparkles.length; i++) {
      const m = sparkleRefs.current[i];
      if (!m) continue;
      const sp = sparkles[i];
      const side = sp.x < 0 ? -1 : 1;
      m.position.set(side * (0.6 + Math.abs(sp.x) * 0.38) * (f.w / 2), sp.y * 0.85 * (f.h / 2), sp.z);
      m.rotation.set(t * 0.8 + sp.phase, t * 1.2, 0);
      m.scale.setScalar(s * sp.s * (0.7 + 0.3 * Math.sin(t * 2.2 + sp.phase)) * (1 - leave));
    }
  });

  return (
    <>
      <Wallet ref={wallet} cardsRef={cards} smooth={lite ? 2 : 4}>
        <Coin ref={drop} />
      </Wallet>
      {KINDS.slice(0, count).map((kind, i) =>
        kind === "coin" ? (
          <Coin key={i} ref={(el) => void (items.current[i] = el)} />
        ) : kind === "bolt" ? (
          <Bolt key={i} ref={(el) => void (items.current[i] = el)} />
        ) : (
          <GiftBox key={i} ref={(el) => void (items.current[i] = el)} smooth={2} />
        ),
      )}
      {sparkles.map((sp, i) => (
        <mesh
          key={`s${i}`}
          ref={(el) => void (sparkleRefs.current[i] = el)}
          geometry={sparkleGeometry()}
          material={mats[sp.color]()}
        />
      ))}
    </>
  );
}
