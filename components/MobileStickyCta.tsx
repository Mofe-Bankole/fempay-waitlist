"use client";

import { useEffect, useState } from "react";
import { ArrowUp, Check } from "lucide-react";
import { useStore } from "@/lib/store";
import { isDone, waitlistStore } from "@/lib/waitlist-store";

export default function MobileStickyCta() {
  const [show, setShow] = useState(false);
  const status = useStore(waitlistStore, (s) => s.status);

  useEffect(() => {
    const targets = ["hero-signup", "join"]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!targets.length || !("IntersectionObserver" in window)) return;
    const visible = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) visible.set(e.target, e.isIntersecting);
      const anyVisible = Array.from(visible.values()).some(Boolean);
      const pastHero = (document.getElementById("hero-signup")?.getBoundingClientRect().bottom ?? 0) < 0;
      setShow(!anyVisible && pastHero);
    });
    targets.forEach((t) => io.observe(t));
    const onScroll = () => {
      const hero = document.getElementById("hero-signup");
      if (hero && hero.getBoundingClientRect().bottom > 0) setShow(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  function goToForm() {
    const target = document.getElementById("join");
    target?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    window.setTimeout(() => document.getElementById("final-email")?.focus({ preventScroll: true }), 450);
  }

  const done = isDone(status);

  return (
    <div
      className={`fixed inset-x-3 z-40 transition-[transform,opacity] duration-300 md:hidden ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-24 opacity-0"
      }`}
      style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      inert={!show}
    >
      <div className="flex items-center gap-3 rounded-full border-2 border-ink bg-white py-2 pl-5 pr-2 shadow-pop-sm">
        <p className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">
          {done ? "You're on the list. See you at LASU!" : "Fempay is coming to LASU"}
        </p>
        {done ? (
          <span className="grid size-11 place-items-center rounded-full bg-teal text-ink">
            <Check aria-hidden className="size-5" strokeWidth={3} />
          </span>
        ) : (
          <button
            type="button"
            onClick={goToForm}
            className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-grape px-4 text-sm font-bold text-white"
          >
            Join waitlist
            <ArrowUp aria-hidden className="size-4 rotate-45" />
          </button>
        )}
      </div>
    </div>
  );
}
