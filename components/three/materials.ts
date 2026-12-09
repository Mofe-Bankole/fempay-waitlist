import * as THREE from "three";

export const COLORS = {
  grape: "#7C3FED",
  grapeDeep: "#5B21B6",
  grapeLight: "#A77BFF",
  lilac: "#E4D8FF",
  sun: "#ECC850",
  sunDeep: "#C79A1E",
  teal: "#3FA9A7",
  tealDeep: "#2E8F8D",
  bubblegum: "#F08BD3",
  cream: "#FFF8EE",
  ink: "#1A1033",
  white: "#FFFFFF",
  silver: "#D9D6E6",
} as const;

type Spec = {
  color: string;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  envMapIntensity?: number;
  map?: THREE.Texture | null;
  side?: THREE.Side;
  flatShading?: boolean;
  transparent?: boolean;
  opacity?: number;
};

let envTexture: THREE.Texture | null = null;
const materials = new Map<string, THREE.MeshStandardMaterial>();
const geometries = new Map<string, THREE.BufferGeometry>();
const textures = new Map<string, THREE.Texture>();

export function setEnvironment(texture: THREE.Texture | null) {
  envTexture = texture;
  materials.forEach((m) => {
    m.envMap = texture;
    m.needsUpdate = true;
  });
}

export function material(key: string, spec: Spec): THREE.MeshStandardMaterial {
  const cached = materials.get(key);
  if (cached) return cached;
  const { color, emissive, ...rest } = spec;
  const m = new THREE.MeshStandardMaterial({
    roughness: 0.36,
    metalness: 0,
    envMapIntensity: 0.7,
    ...rest,
    color: new THREE.Color(color),
    emissive: new THREE.Color(emissive ?? "#000000"),
    envMap: envTexture,
  });
  materials.set(key, m);
  return m;
}

export const mats = {
  grape: () => material("grape", { color: COLORS.grape, roughness: 0.3 }),
  grapeDeep: () => material("grapeDeep", { color: COLORS.grapeDeep, roughness: 0.34 }),
  grapeLight: () => material("grapeLight", { color: COLORS.grapeLight, roughness: 0.3 }),
  lilac: () => material("lilac", { color: COLORS.lilac, roughness: 0.5 }),
  sun: () => material("sun", { color: COLORS.sun, roughness: 0.3 }),
  gold: () => material("gold", { color: COLORS.sun, roughness: 0.26, metalness: 0.55, envMapIntensity: 1.2 }),
  teal: () => material("teal", { color: COLORS.teal, roughness: 0.32 }),
  bubblegum: () => material("bubblegum", { color: COLORS.bubblegum, roughness: 0.32 }),
  cream: () => material("cream", { color: COLORS.cream, roughness: 0.45 }),
  white: () => material("white", { color: COLORS.white, roughness: 0.35 }),
  ink: () => material("ink", { color: COLORS.ink, roughness: 0.4 }),
  silver: () => material("silver", { color: COLORS.silver, roughness: 0.22, metalness: 0.7, envMapIntensity: 1.3 }),
  screen: () => material("screen", { color: COLORS.teal, roughness: 0.2, emissive: COLORS.teal, emissiveIntensity: 0.3 }),
  glow: () => material("glow", { color: "#FFE58A", roughness: 0.15, emissive: COLORS.sun, emissiveIntensity: 0.9 }),
  plane: () => material("plane", { color: COLORS.white, roughness: 0.5, side: THREE.DoubleSide, flatShading: true }),
  coinFace: () =>
    material("coinFace", { color: COLORS.white, roughness: 0.3, metalness: 0.45, envMapIntensity: 1.1, map: coinTexture() }),
};

export function geometry<T extends THREE.BufferGeometry>(key: string, make: () => T): T {
  const cached = geometries.get(key);
  if (cached) return cached as T;
  const g = make();
  geometries.set(key, g);
  return g;
}

function coinTexture(): THREE.Texture {
  const cached = textures.get("coin");
  if (cached) return cached;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const c = size / 2;
    ctx.translate(c, c);
    ctx.rotate(-Math.PI / 2);
    ctx.translate(-c, -c);
    ctx.fillStyle = COLORS.sun;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = COLORS.sunDeep;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(c, c, c - 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#7A5A00";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(c - 38, c + 52);
    ctx.lineTo(c - 38, c - 52);
    ctx.lineTo(c + 38, c + 52);
    ctx.lineTo(c + 38, c - 52);
    ctx.stroke();
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(c - 62, c - 12);
    ctx.lineTo(c + 62, c - 12);
    ctx.moveTo(c - 62, c + 14);
    ctx.lineTo(c + 62, c + 14);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  textures.set("coin", texture);
  return texture;
}

export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
