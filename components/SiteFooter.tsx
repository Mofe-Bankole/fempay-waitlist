import { ArrowUp, MapPin } from "lucide-react";
import { Wordmark } from "./Logo";

export default function SiteFooter() {
  return (
    <footer className="px-5 pb-28 pt-6 md:pb-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 border-t-2 border-ink/10 pt-10 text-center md:flex-row md:justify-between md:text-left">
        <div className="flex flex-col items-center gap-2 md:items-start">
          <Wordmark />
          <p className="font-display font-bold text-grape">Smart money. Smart life.</p>
        </div>
        <p className="inline-flex items-center gap-2 text-ink-soft">
          <MapPin aria-hidden className="size-4 text-grape" />
          Launching first at Lagos State University
        </p>
        <div className="flex flex-col items-center gap-3 md:items-end">
          <a
            href="#top"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink bg-white px-4 font-bold text-ink shadow-pop-sm transition-transform hover:-translate-y-0.5"
          >
            <ArrowUp aria-hidden className="size-4" />
            Back to top
          </a>
          <p className="text-sm text-ink-soft">© {new Date().getFullYear()} Fempay. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
