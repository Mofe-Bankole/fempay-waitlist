"use client";

import { useEffect, type ComponentType, type RefObject } from "react";
import { PerspectiveCamera, View } from "@react-three/drei";
import type { SceneName } from "./scene-names";
import { SceneLights } from "./parts";
import { CAM_Z, FOV } from "./runtime";
import type { SceneProps } from "./scenes/types";
import HeroScene from "./scenes/HeroScene";
import PayScene from "./scenes/PayScene";
import InsightsScene from "./scenes/InsightsScene";
import RewardsScene from "./scenes/RewardsScene";
import BillsScene from "./scenes/BillsScene";
import SecurityScene from "./scenes/SecurityScene";
import { MerchantScene, StudentScene } from "./scenes/AudienceScenes";
import FinaleScene from "./scenes/FinaleScene";

const SCENES: Record<SceneName, ComponentType<SceneProps>> = {
  hero: HeroScene,
  pay: PayScene,
  insights: InsightsScene,
  rewards: RewardsScene,
  bills: BillsScene,
  security: SecurityScene,
  student: StudentScene,
  merchant: MerchantScene,
  finale: FinaleScene,
};

function Ready({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(onReady));
    return () => cancelAnimationFrame(id);
  }, [onReady]);
  return null;
}

type Props = {
  scene: SceneName;
  track: RefObject<HTMLDivElement | null>;
  hover: RefObject<boolean>;
  onReady: () => void;
};

export default function SceneView({ scene, track, hover, onReady }: Props) {
  const Scene = SCENES[scene];
  return (
    <View className="absolute inset-0">
      <PerspectiveCamera makeDefault position={[0, 0, CAM_Z]} fov={FOV} near={0.1} far={40} />
      <SceneLights />
      <Scene track={track} hover={hover} />
      <Ready onReady={onReady} />
    </View>
  );
}
