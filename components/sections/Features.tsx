import {
  BadgeCheck,
  BookOpen,
  Bus,
  Droplets,
  Fingerprint,
  Gauge,
  Landmark,
  Lightbulb,
  Lock,
  QrCode,
  Receipt,
  Router,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Target,
  Trophy,
  Tv,
  Users,
  Wallet,
  Wifi,
  Zap,
} from "lucide-react";
import type { CSSProperties } from "react";
import SceneSlot from "../three/SceneSlot";
import { Blob, FeatureCard, SectionIntro } from "./parts";

export function PaySection() {
  return (
    <section id="pay" aria-labelledby="pay-title" className="relative px-5 py-24 sm:py-32">
      <Blob className="-left-32 top-40 size-80 bg-teal/25" />
      <div className="relative mx-auto max-w-6xl">
        <SectionIntro
          id="pay-title"
          Icon={Send}
          eyebrow="Pay & send"
          tone="teal"
          title={
            <>
              Pay anyone on campus <span className="text-teal-deep">in a tap.</span>
            </>
          }
          lede="Scan to pay the merchants around you, send money to any bank in Nigeria, and enjoy fast, free transfers between Fempay users."
        />
        <div className="mt-12 grid items-center gap-6 lg:grid-cols-[1fr_1.25fr_1fr]">
          <ul className="order-2 grid gap-4 sm:grid-cols-2 lg:order-1 lg:grid-cols-1">
            <FeatureCard Icon={QrCode} title="Scan & pay" tone="teal">
              Pay campus merchants instantly with a quick scan. No cash, no change wahala.
            </FeatureCard>
            <FeatureCard Icon={Landmark} title="Send to any bank" tone="sun" delay={80}>
              Move money to any Nigerian bank account in seconds.
            </FeatureCard>
          </ul>
          <SceneSlot scene="pay" className="order-1 h-[300px] sm:h-[380px] lg:order-2 lg:h-[440px]" />
          <ul className="order-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <FeatureCard Icon={Users} title="Free between friends" tone="bubblegum" delay={160}>
              Fast, free transfers to anyone else on Fempay. Paying back your roommate just got easier.
            </FeatureCard>
            <FeatureCard Icon={Store} title="Campus merchants" tone="grape" delay={240}>
              Discover the shops and spots around you, and unlock deals from campus merchants.
            </FeatureCard>
          </ul>
        </div>
      </div>
    </section>
  );
}

export function InsightsSection() {
  return (
    <section id="insights" aria-labelledby="insights-title" className="relative px-5 py-24 sm:py-32">
      <Blob className="-right-24 top-24 size-72 bg-lilac" />
      <div className="relative mx-auto max-w-6xl">
        <SectionIntro
          id="insights-title"
          Icon={Gauge}
          eyebrow="Spending insights"
          tone="grape"
          title={
            <>
              Know exactly where your <span className="text-grape">allowance</span> goes.
            </>
          }
          lede="Track every expense automatically, set daily and weekly spending limits, and get AI-powered insights that help you build better money habits."
        />
        <SceneSlot scene="insights" className="mx-auto mt-8 h-[320px] max-w-3xl sm:h-[400px]" />
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          <FeatureCard Icon={Target} title="Weekly budgets" tone="grape">
            Set a weekly spending limit and see how much you have left at a glance.
          </FeatureCard>
          <FeatureCard Icon={Gauge} title="Daily limits" tone="teal" delay={80}>
            Pick a daily cap that works for you. Fempay keeps you honest.
          </FeatureCard>
          <FeatureCard Icon={Sparkles} title="AI-powered insights" tone="sun" delay={160}>
            Smart nudges that turn your spending patterns into better habits.
          </FeatureCard>
        </ul>
      </div>
    </section>
  );
}

const REWARDS = [
  { Icon: Wifi, title: "₦500 data bonus", body: "Get a free 500MB data bundle.", tone: "teal" },
  { Icon: Wallet, title: "₦200 cashback", body: "Straight into your wallet.", tone: "sun" },
  { Icon: Bus, title: "Transport credit", body: "A ₦300 transport voucher.", tone: "bubblegum" },
  { Icon: BookOpen, title: "Study pack", body: "Free study material access.", tone: "grape" },
] as const;

export function RewardsSection() {
  return (
    <section id="rewards" aria-labelledby="rewards-title" className="relative px-5 py-24 sm:py-32">
      <Blob className="-left-20 bottom-24 size-80 bg-sun/35" />
      <div className="relative mx-auto max-w-6xl">
        <SectionIntro
          id="rewards-title"
          Icon={Zap}
          eyebrow="XP rewards"
          tone="sun"
          title={
            <>
              Every transaction earns you <span className="squiggle text-grape">XP.</span>
            </>
          }
          lede="Spend, send and pay to stack XP and climb the campus leaderboard. Earn 2% cashback on every transaction, then redeem rewards you'll actually use."
        />
        <div className="mt-12 grid items-center gap-8 lg:grid-cols-2">
          <SceneSlot scene="rewards" className="h-[320px] sm:h-[420px]" />
          <div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {REWARDS.map((r, i) => (
                <FeatureCard key={r.title} Icon={r.Icon} title={r.title} tone={r.tone} delay={i * 80}>
                  {r.body}
                </FeatureCard>
              ))}
            </ul>
            <div
              data-reveal
              style={{ "--reveal-delay": "320ms" } as CSSProperties}
              className="mt-4 flex flex-col items-start gap-3 rounded-[1.75rem] border-2 border-ink bg-ink p-5 text-white shadow-pop-sm sm:flex-row sm:items-center"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-white bg-sun text-ink">
                <Trophy aria-hidden className="size-6" strokeWidth={2.2} />
              </span>
              <p className="leading-relaxed">
                <strong className="font-display text-lg font-extrabold">2% cashback, every time.</strong>{" "}
                <span className="text-white/80">Cash out once you hit ₦100, or keep stacking for bigger rewards.</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const BILLS = [
  { Icon: Smartphone, label: "Airtime" },
  { Icon: Wifi, label: "Data bundles" },
  { Icon: Lightbulb, label: "Electricity" },
  { Icon: Tv, label: "Cable TV" },
  { Icon: Router, label: "Internet" },
  { Icon: Droplets, label: "Water" },
];

export function BillsSection() {
  return (
    <section id="bills" aria-labelledby="bills-title" className="relative px-5 py-24 sm:py-32">
      <div className="relative mx-auto max-w-6xl">
        <SectionIntro
          id="bills-title"
          Icon={Receipt}
          eyebrow="Top-ups & bills"
          tone="bubblegum"
          title={
            <>
              Airtime, data and bills, <span className="text-bubblegum-deep">sorted.</span>
            </>
          }
          lede="Top up on MTN, Airtel, Glo or 9mobile and pay for electricity, cable TV (DStv, GOtv, Startimes), internet and water without leaving the app."
        />
        <SceneSlot scene="bills" className="mt-6 h-[300px] sm:h-[360px]" />
        <ul data-reveal className="mx-auto mt-4 flex max-w-3xl flex-wrap justify-center gap-3">
          {BILLS.map(({ Icon, label }) => (
            <li
              key={label}
              className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white px-4 py-2 font-bold text-ink shadow-pop-sm"
            >
              <Icon aria-hidden className="size-5 text-grape" strokeWidth={2.2} />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function SecuritySection() {
  return (
    <section id="security" aria-labelledby="security-title" className="relative px-5 py-24 sm:py-32">
      <Blob className="-right-28 top-1/3 size-80 bg-teal/25" />
      <div className="relative mx-auto max-w-6xl">
        <SectionIntro
          id="security-title"
          Icon={ShieldCheck}
          eyebrow="Security"
          tone="teal"
          title={
            <>
              Your money, <span className="text-grape">locked down</span> tight.
            </>
          }
          lede="Your data and your money are protected with bank-level security: 256-bit encryption, biometric login and fraud protection, built in from day one."
        />
        <div className="mt-12 grid items-center gap-6 lg:grid-cols-[1fr_1.2fr_1fr]">
          <ul className="order-2 grid gap-4 sm:grid-cols-2 lg:order-1 lg:grid-cols-1">
            <FeatureCard Icon={Lock} title="256-bit encryption" tone="grape">
              Your data and every transaction are wrapped in bank-grade encryption.
            </FeatureCard>
            <FeatureCard Icon={Fingerprint} title="Biometric login" tone="sun" delay={80}>
              Log in with biometrics, so only you can open your wallet.
            </FeatureCard>
          </ul>
          <SceneSlot scene="security" className="order-1 h-[300px] sm:h-[380px] lg:order-2 lg:h-[420px]" />
          <ul className="order-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <FeatureCard Icon={ShieldCheck} title="Fraud protection" tone="teal" delay={160}>
              Fraud protection works quietly in the background to keep your naira yours.
            </FeatureCard>
            <FeatureCard Icon={BadgeCheck} title="Verified students only" tone="bubblegum" delay={240}>
              Fast student verification keeps Fempay a campus-only community.
            </FeatureCard>
          </ul>
        </div>
      </div>
    </section>
  );
}
