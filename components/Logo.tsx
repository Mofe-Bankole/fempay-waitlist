export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden focusable="false">
      <circle cx="24" cy="13" r="8.5" fill="#ECC850" stroke="#1A1033" strokeWidth="2.5" />
      <path d="M21.5 10.5v5M24 9.5v7M26.5 10.5v5" stroke="#1A1033" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="6" y="16" width="36" height="26" rx="8" fill="#7C3FED" stroke="#1A1033" strokeWidth="2.5" />
      <path d="M6 22.5h36" stroke="#1A1033" strokeWidth="2.5" />
      <rect x="29" y="26" width="15" height="10" rx="5" fill="#55BFBD" stroke="#1A1033" strokeWidth="2.5" />
      <circle cx="34.5" cy="31" r="2" fill="#fff" stroke="#1A1033" strokeWidth="1.6" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark />
      <span className="font-display text-2xl font-extrabold tracking-tight text-ink">Fempay</span>
    </span>
  );
}
