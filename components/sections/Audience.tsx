import { Check, Users } from "lucide-react";
import type { CSSProperties } from "react";
import JoinAsButton from "../JoinAsButton";
import SceneSlot from "../three/SceneSlot";
import { SectionIntro } from "./parts";

const CARDS = [
  {
    role: "student",
    scene: "student",
    title: "For students",
    body: "Track your spending, save smarter, earn XP and pay merchants on campus.",
    points: ["Pay and send in seconds", "Budgets and spending limits", "XP, cashback and rewards"],
    cta: "Join as a student",
    bg: "bg-lilac",
    button: "bg-grape text-white",
  },
  {
    role: "merchant",
    scene: "merchant",
    title: "For merchants",
    body: "Accept payments, create offers, manage your shop and attract students on campus.",
    points: ["Accept payments instantly", "Create offers students love", "Get discovered on campus"],
    cta: "Join as a merchant",
    bg: "bg-sun-soft",
    button: "bg-ink text-white",
  },
] as const;

export default function AudienceSection() {
  return (
    <section id="who" aria-labelledby="who-title" className="relative px-5 py-24 sm:py-32">
      <div className="relative mx-auto max-w-6xl">
        <SectionIntro
          id="who-title"
          Icon={Users}
          eyebrow="Who it's for"
          tone="bubblegum"
          title={
            <>
              Made for both sides of the <span className="squiggle text-grape">counter.</span>
            </>
          }
          lede="Whether you're buying lunch between lectures or running the spot everyone queues at, Fempay has you covered."
        />
        <ul className="mt-12 grid gap-6 md:grid-cols-2">
          {CARDS.map((c, i) => (
            <li
              key={c.role}
              data-hover-scope
              data-reveal
              style={{ "--reveal-delay": `${i * 120}ms` } as CSSProperties}
              className={`flex flex-col overflow-hidden rounded-[2.25rem] border-2 border-ink ${c.bg} shadow-pop`}
            >
              <SceneSlot scene={c.scene} className="h-56 sm:h-64" />
              <div className="flex flex-1 flex-col items-center px-6 pb-8 text-center sm:px-10">
                <h3 className="headline text-4xl text-ink sm:text-5xl">{c.title}</h3>
                <p className="mt-3 max-w-sm text-lg leading-relaxed text-ink-soft">{c.body}</p>
                <ul className="mt-5 space-y-2 text-left">
                  {c.points.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 font-semibold text-ink">
                      <span className="grid size-6 place-items-center rounded-full border-2 border-ink bg-white">
                        <Check aria-hidden className="size-3.5" strokeWidth={3.5} />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
                <JoinAsButton role={c.role} label={c.cta} className={`mt-7 ${c.button}`} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
