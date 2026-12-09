"use client";

import { forwardRef, useMemo } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { geometry, mats, seeded } from "./materials";

type GroupProps = ThreeElements["group"];

export function coinGeometry() {
  return geometry("coin", () => {
    const g = new THREE.CylinderGeometry(0.5, 0.5, 0.13, 40, 1);
    g.rotateX(Math.PI / 2);
    return g;
  });
}

export function coinMaterials() {
  return [mats.gold(), mats.coinFace(), mats.coinFace()];
}

export const Coin = forwardRef<THREE.Mesh, ThreeElements["mesh"]>(function Coin(props, ref) {
  return <mesh ref={ref} geometry={coinGeometry()} material={coinMaterials()} {...props} />;
});

export function boltGeometry() {
  return geometry("bolt", () => {
    const s = new THREE.Shape();
    s.moveTo(0.12, 1);
    s.lineTo(-0.52, -0.08);
    s.lineTo(-0.06, -0.08);
    s.lineTo(-0.26, -1);
    s.lineTo(0.52, 0.16);
    s.lineTo(0.06, 0.16);
    s.lineTo(0.36, 1);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.06,
      bevelSegments: 3,
    });
    g.center();
    return g;
  });
}

export const Bolt = forwardRef<THREE.Mesh, ThreeElements["mesh"]>(function Bolt(props, ref) {
  return <mesh ref={ref} geometry={boltGeometry()} material={mats.sun()} {...props} />;
});

export function shieldGeometry() {
  return geometry("shield", () => {
    const s = new THREE.Shape();
    s.moveTo(0, 1.05);
    s.quadraticCurveTo(0.45, 0.9, 0.85, 0.84);
    s.lineTo(0.85, 0.1);
    s.quadraticCurveTo(0.8, -0.62, 0, -1.05);
    s.quadraticCurveTo(-0.8, -0.62, -0.85, 0.1);
    s.lineTo(-0.85, 0.84);
    s.quadraticCurveTo(-0.45, 0.9, 0, 1.05);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.07,
      bevelSegments: 3,
      curveSegments: 16,
    });
    g.center();
    return g;
  });
}

export function sparkleGeometry() {
  return geometry("sparkle", () => new THREE.OctahedronGeometry(0.16, 0));
}

export const GiftBox = forwardRef<THREE.Group, GroupProps & { lidRef?: React.Ref<THREE.Group>; smooth?: number }>(
  function GiftBox({ lidRef, smooth = 3, ...props }, ref) {
    return (
      <group ref={ref} {...props}>
        <RoundedBox args={[1.2, 0.95, 1.2]} radius={0.12} smoothness={smooth} material={mats.bubblegum()} />
        <mesh material={mats.sun()} position={[0, 0, 0]}>
          <boxGeometry args={[0.24, 0.97, 1.22]} />
        </mesh>
        <mesh material={mats.sun()}>
          <boxGeometry args={[1.22, 0.97, 0.24]} />
        </mesh>
        <group ref={lidRef} position={[0, 0.56, 0]}>
          <RoundedBox args={[1.34, 0.3, 1.34]} radius={0.1} smoothness={smooth} material={mats.bubblegum()} />
          <mesh material={mats.sun()}>
            <boxGeometry args={[0.26, 0.32, 1.36]} />
          </mesh>
          <mesh material={mats.sun()}>
            <boxGeometry args={[1.36, 0.32, 0.26]} />
          </mesh>
          <mesh material={mats.sun()} position={[-0.2, 0.3, 0]} rotation={[0, 0, 0.6]}>
            <torusGeometry args={[0.2, 0.07, 10, 20]} />
          </mesh>
          <mesh material={mats.sun()} position={[0.2, 0.3, 0]} rotation={[0, 0, -0.6]}>
            <torusGeometry args={[0.2, 0.07, 10, 20]} />
          </mesh>
        </group>
      </group>
    );
  },
);

export const Wallet = forwardRef<
  THREE.Group,
  GroupProps & { cardsRef?: React.Ref<THREE.Group>; smooth?: number }
>(function Wallet({ cardsRef, smooth = 4, children, ...props }, ref) {
  return (
    <group ref={ref} {...props}>
      {children}
      <group ref={cardsRef}>
        <RoundedBox
          args={[1.5, 1.05, 0.07]}
          radius={0.08}
          smoothness={2}
          material={mats.sun()}
          position={[-0.5, 0.75, 0.12]}
          rotation={[0, 0, 0.14]}
        />
        <RoundedBox
          args={[1.5, 1.05, 0.07]}
          radius={0.08}
          smoothness={2}
          material={mats.teal()}
          position={[0.35, 0.68, -0.05]}
          rotation={[0, 0, -0.1]}
        />
        <RoundedBox
          args={[1.4, 1.0, 0.07]}
          radius={0.08}
          smoothness={2}
          material={mats.bubblegum()}
          position={[-0.05, 0.62, -0.22]}
          rotation={[0, 0, 0.03]}
        />
      </group>
      <RoundedBox args={[3, 2.05, 0.9]} radius={0.32} smoothness={smooth} material={mats.grape()} />
      <RoundedBox
        args={[3.04, 0.12, 0.94]}
        radius={0.05}
        smoothness={2}
        material={mats.grapeDeep()}
        position={[0, 0.42, 0]}
      />
      <RoundedBox
        args={[1.05, 0.74, 0.32]}
        radius={0.2}
        smoothness={smooth}
        material={mats.teal()}
        position={[1.2, -0.22, 0.42]}
      />
      <mesh material={mats.white()} position={[1.36, -0.22, 0.6]}>
        <sphereGeometry args={[0.13, 20, 16]} />
      </mesh>
    </group>
  );
});

export function useSparkles(count: number, seed: number) {
  return useMemo(() => {
    const rnd = seeded(seed);
    const palette = ["sun", "teal", "bubblegum", "grapeLight"] as const;
    return Array.from({ length: count }, () => ({
      x: rnd() * 2 - 1,
      y: rnd() * 2 - 1,
      z: rnd() * -1.5,
      s: 0.5 + rnd() * 0.7,
      phase: rnd() * Math.PI * 2,
      color: palette[Math.floor(rnd() * palette.length)],
    }));
  }, [count, seed]);
}

export function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 5, 6]} intensity={1.7} />
      <directionalLight position={[-5, 1, 3]} intensity={0.55} color="#E4D8FF" />
      <directionalLight position={[0, -4, 2]} intensity={0.25} color="#FFF1C2" />
    </>
  );
}
