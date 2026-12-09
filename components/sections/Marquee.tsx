import { Asterisk } from "lucide-react";

const ITEMS = [
  "Scan & pay",
  "Send to any bank",
  "Free Fempay transfers",
  "Airtime & data",
  "Pay bills",
  "Spending limits",
  "AI-powered insights",
  "Earn XP",
  "2% cashback",
  "Verified students only",
];

function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {ITEMS.map((item) => (
        <li key={item} className="flex items-center gap-5 pr-5 font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
          {item}
          <Asterisk aria-hidden className="size-6 text-sun" strokeWidth={3} />
        </li>
      ))}
    </ul>
  );
}

export default function Marquee() {
  return (
    <div className="relative z-10 -mx-2 my-6 rotate-[-2deg] overflow-hidden border-y-2 border-ink bg-grape py-4 shadow-pop">
      <p className="sr-only">Fempay features: {ITEMS.join(", ")}.</p>
      <div aria-hidden className="flex w-max animate-marquee motion-reduce:animate-none">
        <Row hidden />
        <Row hidden />
      </div>
    </div>
  );
}
