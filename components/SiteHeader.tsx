import { ArrowRight } from "lucide-react";
import { Wordmark } from "./Logo";

const LINKS = [
  { href: "#pay", label: "Pay" },
  { href: "#insights", label: "Insights" },
  { href: "#rewards", label: "Rewards" },
  { href: "#security", label: "Security" },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
      <a
        href="#main"
        className="sr-only-focusable absolute left-4 top-4 z-50 rounded-full bg-ink px-4 py-2 font-bold text-white"
      >
        Skip to content
      </a>
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full border-2 border-ink bg-cream/85 py-2 pl-4 pr-2 shadow-pop-sm backdrop-blur-md"
      >
        <a href="#top" aria-label="Fempay home" className="rounded-full">
          <Wordmark />
        </a>
        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="rounded-full px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-lilac"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#join"
          className="group inline-flex min-h-11 items-center gap-1.5 rounded-full bg-grape px-4 text-sm font-bold text-white transition-colors hover:bg-grape-deep sm:px-5"
        >
          Join waitlist
          <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
        </a>
      </nav>
    </header>
  );
}
