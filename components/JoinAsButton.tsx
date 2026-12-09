"use client";

import { ArrowRight } from "lucide-react";
import type { Role } from "@/lib/waitlist";
import { waitlistStore } from "@/lib/waitlist-store";

export default function JoinAsButton({ role, label, className = "" }: { role: Role; label: string; className?: string }) {
  function onClick() {
    waitlistStore.set({ role, fieldError: "" });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("join")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    window.setTimeout(() => document.getElementById("final-email")?.focus({ preventScroll: true }), reduce ? 0 : 550);
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border-2 border-ink px-6 font-bold shadow-pop-sm transition-transform hover:-translate-y-0.5 active:translate-y-0.5 ${className}`}
    >
      {label}
      <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" />
    </button>
  );
}
