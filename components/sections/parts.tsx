import type { LucideIcon } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

const PILL_TONES = {
  grape: "bg-lilac text-grape-deep",
  sun: "bg-sun-soft text-sun-deep",
  teal: "bg-teal-soft text-teal-deep",
  bubblegum: "bg-bubblegum-soft text-bubblegum-deep",
  white: "bg-white text-ink",
} as const;

export type Tone = keyof typeof PILL_TONES;

export function Eyebrow({ Icon, children, tone = "grape" }: { Icon: LucideIcon; children: ReactNode; tone?: Tone }) {
  return (
    <p
      className={`mx-auto inline-flex items-center gap-2 rounded-full border-2 border-ink px-4 py-1.5 text-sm font-bold shadow-pop-sm ${PILL_TONES[tone]}`}
    >
      <Icon aria-hidden className="size-4" strokeWidth={2.4} />
      {children}
    </p>
  );
}

export function SectionIntro({
  id,
  Icon,
  eyebrow,
  tone,
  title,
  lede,
}: {
  id: string;
  Icon: LucideIcon;
  eyebrow: string;
  tone?: Tone;
  title: ReactNode;
  lede: ReactNode;
}) {
  return (
    <div data-reveal className="mx-auto max-w-3xl text-center">
      <Eyebrow Icon={Icon} tone={tone}>
        {eyebrow}
      </Eyebrow>
      <h2 id={id} className="headline mt-5 text-[clamp(2.5rem,6.4vw,5rem)] text-ink">
        {title}
      </h2>
      <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft sm:text-xl">{lede}</p>
    </div>
  );
}

const ICON_TONES: Record<Tone, string> = {
  grape: "bg-grape text-white",
  sun: "bg-sun text-ink",
  teal: "bg-teal text-ink",
  bubblegum: "bg-bubblegum text-ink",
  white: "bg-white text-ink",
};

export function FeatureCard({
  Icon,
  title,
  children,
  tone = "grape",
  delay = 0,
  className = "",
}: {
  Icon: LucideIcon;
  title: string;
  children: ReactNode;
  tone?: Tone;
  delay?: number;
  className?: string;
}) {
  return (
    <li
      data-reveal
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
      className={`group rounded-[1.75rem] border-2 border-ink bg-white p-5 shadow-pop-sm transition-transform duration-300 hover:-translate-y-1 hover:rotate-[-0.6deg] ${className}`}
    >
      <span
        className={`mb-4 grid size-12 place-items-center rounded-2xl border-2 border-ink ${ICON_TONES[tone]} transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-105`}
      >
        <Icon aria-hidden className="size-6" strokeWidth={2.2} />
      </span>
      <h3 className="font-display text-xl font-extrabold tracking-tight text-ink">{title}</h3>
      <p className="mt-1.5 leading-relaxed text-ink-soft">{children}</p>
    </li>
  );
}

export function Blob({ className }: { className: string }) {
  return <div aria-hidden className={`pointer-events-none absolute rounded-full ${className}`} />;
}
