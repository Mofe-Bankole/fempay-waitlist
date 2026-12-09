"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { stageStore } from "@/lib/stage-store";
import type { SceneName } from "./scene-names";
import SceneFallback from "./SceneFallback";

const SceneView = dynamic(() => import("./SceneView"), { ssr: false });

type Props = {
  scene: SceneName;
  className?: string;
};

export default function SceneSlot({ scene, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const hover = useRef(false);
  const phase = useStore(stageStore, (s) => s.phase);
  const [live, setLive] = useState(false);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    let inView = false;
    const viewIo = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === inView) return;
      inView = entry.isIntersecting;
      stageStore.set((s) => ({ visible: Math.max(0, s.visible + (inView ? 1 : -1)) }));
    });
    const nearIo = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          nearIo.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    viewIo.observe(el);
    nearIo.observe(el);
    const scope = el.closest<HTMLElement>("[data-hover-scope]");
    const enter = () => {
      hover.current = true;
    };
    const leave = () => {
      hover.current = false;
    };
    scope?.addEventListener("pointerenter", enter);
    scope?.addEventListener("pointerleave", leave);
    scope?.addEventListener("focusin", enter);
    scope?.addEventListener("focusout", leave);
    return () => {
      viewIo.disconnect();
      nearIo.disconnect();
      if (inView) stageStore.set((s) => ({ visible: Math.max(0, s.visible - 1) }));
      scope?.removeEventListener("pointerenter", enter);
      scope?.removeEventListener("pointerleave", leave);
      scope?.removeEventListener("focusin", enter);
      scope?.removeEventListener("focusout", leave);
    };
  }, []);

  const onReady = useCallback(() => setLive(true), []);
  const showScene = phase === "ready" && near;
  const hideFallback = showScene && live;

  return (
    <div
      ref={ref}
      aria-hidden
      className={`pointer-events-none select-none ${/\babsolute\b/.test(className) ? "" : "relative"} ${className}`}
    >
      <div className="slot-fallback absolute inset-0" data-hidden={hideFallback}>
        <SceneFallback scene={scene} />
      </div>
      {showScene ? <SceneView scene={scene} track={ref} hover={hover} onReady={onReady} /> : null}
    </div>
  );
}
