"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { hasWebGL, isLiteDevice, pointer, stageStore } from "@/lib/stage-store";

const StageCanvas = dynamic(() => import("./StageCanvas"), { ssr: false });

export default function Stage() {
  const phase = useStore(stageStore, (s) => s.phase);

  useEffect(() => {
    if (!hasWebGL()) {
      stageStore.set({ phase: "unsupported" });
      return;
    }
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    stageStore.set({ lite: isLiteDevice(), still: motion.matches });
    const onMotion = () => stageStore.set({ still: motion.matches });
    motion.addEventListener("change", onMotion);

    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
      pointer.active = true;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let idleId = 0;
    let timeoutId = 0;
    const start = () => {
      if (stageStore.get().phase === "idle") stageStore.set({ phase: "loading" });
    };
    const schedule = () => {
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(start, { timeout: 1500 });
      } else {
        timeoutId = window.setTimeout(start, 400);
      }
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    return () => {
      motion.removeEventListener("change", onMotion);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("load", schedule);
      if (idleId && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleId);
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, []);

  if (phase !== "loading" && phase !== "ready") return null;
  return <StageCanvas />;
}
