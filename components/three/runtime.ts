import * as THREE from "three";
import { pointer, stageStore } from "@/lib/stage-store";

export const CAM_Z = 10;
export const FOV = 32;

export const damp = THREE.MathUtils.damp;
export const clamp = THREE.MathUtils.clamp;
export const lerp = THREE.MathUtils.lerp;

export function easeOutBack(x: number) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function easeInOut(x: number) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export type Frame = {
  w: number;
  h: number;
  aspect: number;
  progress: number;
  enter: number;
  leave: number;
  still: boolean;
  lite: boolean;
  px: number;
  py: number;
  dt: number;
};

const worldH = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAM_Z;

export function readFrame(el: HTMLElement | null, delta: number): Frame {
  const { still, lite } = stageStore.get();
  const vh = window.innerHeight || 1;
  const rect = el?.getBoundingClientRect();
  const width = rect?.width || 1;
  const height = rect?.height || 1;
  const top = rect?.top ?? 0;
  const aspect = width / height;
  const progress = clamp((vh - top) / (vh + height), 0, 1);
  const enter = still ? 1 : clamp((vh - top) / (Math.min(height, vh) * 0.85), 0, 1);
  const leave = still ? 0 : clamp(-top / (height * 0.7), 0, 1);
  return {
    w: worldH * aspect,
    h: worldH,
    aspect,
    progress: still ? 0.5 : progress,
    enter,
    leave,
    still,
    lite,
    px: still ? 0 : pointer.x,
    py: still ? 0 : pointer.y,
    dt: Math.min(delta, 0.1),
  };
}
