import { MapPin } from "lucide-react";
import WaitlistForm from "../WaitlistForm";
import SceneSlot from "../three/SceneSlot";

export default function FinalCta() {
  return (
    <section id="join" aria-labelledby="join-title" className="relative px-3 pb-16 pt-12 sm:px-5 sm:pb-24">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] border-2 border-ink bg-grape px-5 py-16 shadow-pop sm:rounded-[3.5rem] sm:px-10 sm:py-24">
        <div aria-hidden className="pointer-events-none absolute -left-16 -top-16 size-64 rounded-full bg-grape-light/50" />
        <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-10 size-80 rounded-full bg-teal/40" />
        <div aria-hidden className="pointer-events-none absolute right-[18%] top-10 size-16 rounded-full bg-sun" />
        <SceneSlot scene="finale" className="absolute inset-0" />
        <div className="relative mx-auto max-w-3xl text-center">
          <p className="mx-auto inline-flex items-center gap-2 rounded-full border-2 border-ink bg-sun px-4 py-1.5 text-sm font-bold text-ink shadow-pop-sm">
            <MapPin aria-hidden className="size-4" strokeWidth={2.5} />
            LASU, you&apos;re first
          </p>
          <h2 id="join-title" className="headline mt-6 text-[clamp(2.75rem,7.5vw,6rem)] text-white">
            Be first in line when Fempay lands.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-white/90 sm:text-xl">
            Join the waitlist and we&apos;ll send your invite the moment Fempay goes live on campus.
          </p>
          <div className="mt-9">
            <WaitlistForm id="final" tone="grape" />
          </div>
        </div>
      </div>
    </section>
  );
}
