"use client";

import { Component, useEffect, useState, type ReactNode } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { View } from "@react-three/drei";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useStore } from "@/lib/store";
import { stageStore } from "@/lib/stage-store";
import { setEnvironment } from "./materials";

class StageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("[fempay] 3D disabled:", error);
    stageStore.set({ phase: "failed" });
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Environment() {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04);
    setEnvironment(target.texture);
    return () => {
      setEnvironment(null);
      target.dispose();
      pmrem.dispose();
      room.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const m = o.material as THREE.Material | THREE.Material[];
          if (Array.isArray(m)) m.forEach((x) => x.dispose());
          else m.dispose();
        }
      });
    };
  }, [gl]);
  return null;
}

function FrameControl({ active, still }: { active: boolean; still: boolean }) {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    if (!active && !still) {
      gl.setScissorTest(false);
      gl.clear(true, true);
    }
  }, [active, still, gl]);

  useEffect(() => {
    if (!still) return;
    const kick = () => invalidate();
    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, [still, invalidate]);

  useEffect(() => {
    const canvas = gl.domElement;
    const onLost = (e: Event) => {
      e.preventDefault();
      stageStore.set({ phase: "failed" });
    };
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [gl]);

  return null;
}

export default function StageCanvas() {
  const lite = useStore(stageStore, (s) => s.lite);
  const still = useStore(stageStore, (s) => s.still);
  const visible = useStore(stageStore, (s) => s.visible);
  const [pageVisible, setPageVisible] = useState(true);
  const active = visible > 0 && pageVisible;

  useEffect(() => {
    const onChange = () => setPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, [setPageVisible]);

  return (
    <div className="stage-canvas" aria-hidden>
      <StageBoundary>
        <Canvas
          dpr={[1, lite ? 1.25 : 1.5]}
          frameloop={still ? "demand" : active ? "always" : "never"}
          gl={{
            antialias: !lite,
            alpha: true,
            stencil: false,
            powerPreference: lite ? "low-power" : "high-performance",
          }}
          style={{ pointerEvents: "none" }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            gl.toneMapping = THREE.NeutralToneMapping;
            gl.toneMappingExposure = 0.98;
            stageStore.set({ phase: "ready" });
          }}
        >
          <Environment />
          <FrameControl active={active} still={still} />
          <View.Port />
        </Canvas>
      </StageBoundary>
    </div>
  );
}
