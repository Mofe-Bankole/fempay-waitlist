import { MapPin, Sparkles } from "lucide-react";
import WaitlistForm from "../WaitlistForm";
import SceneSlot from "../three/SceneSlot";
import { Blob } from "./parts";

export default function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden px-5 pt-8 sm:pt-10">
      <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      <Blob className="-left-24 top-24 size-64 bg-sun/70 sm:size-80" />
      <Blob className="-right-28 top-[38%] size-72 bg-teal/45 sm:size-96" />
      <Blob className="bottom-24 left-[8%] hidden size-40 bg-bubblegum/40 md:block" />

      <SceneSlot scene="hero" className="absolute inset-0" />

      <div className="relative mx-auto max-w-5xl text-center">
        <p className="mx-auto inline-flex animate-pop-in items-center gap-2 rounded-full border-2 border-ink bg-white px-4 py-1.5 text-sm font-bold text-ink shadow-pop-sm">
          <MapPin aria-hidden className="size-4 text-grape" strokeWidth={2.5} />
          Launching first at LASU
          <Sparkles aria-hidden className="size-4 text-sun-deep" strokeWidth={2.5} />
        </p>

        <p className="mt-5 font-display text-lg font-bold tracking-tight text-grape sm:text-xl">
          Smart money. Smart life.
        </p>
        <h1 id="hero-title" className="headline mx-auto mt-2 max-w-[14ch] text-[clamp(3rem,9.6vw,7rem)] text-ink">
          Campus money, built <span className="squiggle text-grape">different.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-3xl text-lg leading-relaxed text-ink-soft sm:text-xl">
          Fempay is your campus financial companion. Pay merchants around you, send money in seconds, keep your
          allowance in check and earn XP rewards on every transaction, all in one app.
        </p>

        <div id="hero-signup" className="mt-8">
          <WaitlistForm id="hero" />
        </div>
      </div>

      <div aria-hidden data-hero-stage className="h-[320px] sm:h-[380px] lg:h-[430px]" />
    </section>
  );
}
