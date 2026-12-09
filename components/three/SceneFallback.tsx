import {
  Coins,
  Fingerprint,
  Gauge,
  Gift,
  GraduationCap,
  Lightbulb,
  Lock,
  PartyPopper,
  QrCode,
  Send,
  ShieldCheck,
  Smartphone,
  Store,
  TrendingUp,
  Tv,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { LogoMark } from "../Logo";
import type { SceneName } from "./scene-names";

type Badge = { Icon: LucideIcon; bg: string; pos: string; size: string; rotate: string; delay: string };

const BADGES: Record<Exclude<SceneName, "hero">, { blob: string; items: Badge[] }> = {
  pay: {
    blob: "bg-teal-soft",
    items: [
      { Icon: QrCode, bg: "bg-white", pos: "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2", size: "size-28", rotate: "-6deg", delay: "0s" },
      { Icon: Send, bg: "bg-sun", pos: "left-[18%] top-[18%]", size: "size-16", rotate: "12deg", delay: "-2s" },
    ],
  },
  insights: {
    blob: "bg-lilac",
    items: [
      { Icon: Gauge, bg: "bg-white", pos: "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2", size: "size-28", rotate: "4deg", delay: "0s" },
      { Icon: TrendingUp, bg: "bg-teal", pos: "right-[16%] top-[16%]", size: "size-16", rotate: "-10deg", delay: "-3s" },
    ],
  },
  rewards: {
    blob: "bg-sun-soft",
    items: [
      { Icon: Zap, bg: "bg-sun", pos: "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2", size: "size-28", rotate: "-8deg", delay: "0s" },
      { Icon: Gift, bg: "bg-bubblegum", pos: "right-[14%] bottom-[14%]", size: "size-16", rotate: "10deg", delay: "-2s" },
      { Icon: Coins, bg: "bg-white", pos: "left-[14%] top-[16%]", size: "size-14", rotate: "-12deg", delay: "-4s" },
    ],
  },
  bills: {
    blob: "bg-teal-soft",
    items: [
      { Icon: Lightbulb, bg: "bg-sun", pos: "left-[14%] top-[22%]", size: "size-18", rotate: "-8deg", delay: "0s" },
      { Icon: Wifi, bg: "bg-white", pos: "left-[38%] top-[48%]", size: "size-18", rotate: "6deg", delay: "-1.5s" },
      { Icon: Tv, bg: "bg-bubblegum", pos: "right-[30%] top-[18%]", size: "size-18", rotate: "-4deg", delay: "-3s" },
      { Icon: Smartphone, bg: "bg-lilac", pos: "right-[10%] top-[52%]", size: "size-18", rotate: "10deg", delay: "-4.5s" },
    ],
  },
  security: {
    blob: "bg-lilac",
    items: [
      { Icon: Lock, bg: "bg-white", pos: "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2", size: "size-28", rotate: "0deg", delay: "0s" },
      { Icon: ShieldCheck, bg: "bg-teal", pos: "left-[16%] top-[18%]", size: "size-16", rotate: "-10deg", delay: "-2s" },
      { Icon: Fingerprint, bg: "bg-sun", pos: "right-[16%] bottom-[16%]", size: "size-16", rotate: "8deg", delay: "-4s" },
    ],
  },
  student: {
    blob: "bg-lilac",
    items: [{ Icon: GraduationCap, bg: "bg-white", pos: "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2", size: "size-24", rotate: "-6deg", delay: "0s" }],
  },
  merchant: {
    blob: "bg-sun-soft",
    items: [{ Icon: Store, bg: "bg-white", pos: "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2", size: "size-24", rotate: "6deg", delay: "-1s" }],
  },
  finale: {
    blob: "bg-transparent",
    items: [
      { Icon: Coins, bg: "bg-sun", pos: "left-[6%] top-[20%]", size: "size-16", rotate: "-12deg", delay: "0s" },
      { Icon: Zap, bg: "bg-white", pos: "right-[6%] top-[14%]", size: "size-16", rotate: "10deg", delay: "-2s" },
      { Icon: PartyPopper, bg: "bg-bubblegum", pos: "right-[10%] bottom-[12%]", size: "size-14", rotate: "-6deg", delay: "-4s" },
      { Icon: Gift, bg: "bg-teal", pos: "left-[10%] bottom-[14%]", size: "size-14", rotate: "8deg", delay: "-3s" },
    ],
  },
};

function FloatBadge({ Icon, bg, pos, size, rotate, delay }: Badge) {
  return (
    <span
      className={`absolute ${pos} grid ${size} animate-float place-items-center rounded-[28%] border-2 border-ink ${bg} shadow-pop-sm`}
      style={{ ["--float-rotate" as string]: rotate, animationDelay: delay }}
    >
      <Icon className="size-1/2 text-ink" strokeWidth={2.2} />
    </span>
  );
}

export default function SceneFallback({ scene }: { scene: SceneName }) {
  if (scene === "hero") {
    return (
      <div className="absolute inset-x-0 bottom-0 h-[min(420px,48%)]">
        <div className="absolute bottom-[-30%] left-1/2 aspect-square w-[min(560px,90%)] -translate-x-1/2 rounded-full bg-lilac" />
        <div className="absolute bottom-[8%] left-1/2 -translate-x-1/2 animate-float" style={{ ["--float-rotate" as string]: "-4deg" }}>
          <LogoMark className="size-48 drop-shadow-[0_18px_0_rgba(26,16,51,0.12)] sm:size-60" />
        </div>
        <FloatBadge Icon={Coins} bg="bg-sun" pos="left-[12%] top-[18%] sm:left-[22%]" size="size-14 sm:size-16" rotate="-12deg" delay="-1s" />
        <FloatBadge Icon={Zap} bg="bg-white" pos="right-[12%] top-[8%] sm:right-[22%]" size="size-14 sm:size-16" rotate="10deg" delay="-3s" />
        <FloatBadge Icon={Gift} bg="bg-bubblegum" pos="right-[8%] bottom-[22%] sm:right-[18%]" size="size-12 sm:size-14" rotate="-6deg" delay="-2s" />
      </div>
    );
  }
  const { blob, items } = BADGES[scene];
  return (
    <div className="absolute inset-0">
      <div className={`absolute left-1/2 top-1/2 aspect-square w-[min(78%,340px)] -translate-x-1/2 -translate-y-1/2 rounded-full ${blob}`} />
      {items.map((b, i) => (
        <FloatBadge key={i} {...b} />
      ))}
    </div>
  );
}
