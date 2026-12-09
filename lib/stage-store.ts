import { createStore } from "./store";

export type StagePhase = "idle" | "loading" | "ready" | "unsupported" | "failed";

export type StageState = {
  phase: StagePhase;
  lite: boolean;
  still: boolean;
  visible: number;
};

export const stageStore = createStore<StageState>({
  phase: "idle",
  lite: false,
  still: false,
  visible: 0,
});

export const pointer = { x: 0, y: 0, active: false };

export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl =
      (canvas.getContext("webgl2") as WebGL2RenderingContext | null) ??
      (canvas.getContext("webgl") as WebGLRenderingContext | null);
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function isLiteDevice(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  const small = window.matchMedia("(max-width: 640px)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  return cores <= 4 || memory <= 4 || (small && coarse);
}
