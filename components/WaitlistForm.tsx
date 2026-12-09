"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  GraduationCap,
  Link2,
  Loader2,
  PartyPopper,
  Share2,
  Store,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { isDone, waitlistStore } from "@/lib/waitlist-store";
import {
  MESSAGES,
  isValidEmail,
  normalizeEmail,
  type Role,
  type WaitlistResponse,
} from "@/lib/waitlist";

type Props = {
  id: string;
  tone?: "light" | "grape";
};

const ROLE_OPTIONS: { value: Role; label: string; Icon: typeof GraduationCap }[] = [
  { value: "student", label: "Student", Icon: GraduationCap },
  { value: "merchant", label: "Merchant", Icon: Store },
];

async function submit(email: string, role: Role, company: string) {
  waitlistStore.set({ status: "loading", message: "", fieldError: "", code: null });
  try {
    const res = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, role, company }),
      signal: AbortSignal.timeout(15000),
    });
    let data: WaitlistResponse | null = null;
    try {
      data = (await res.json()) as WaitlistResponse;
    } catch {
      data = null;
    }
    if (!data) {
      waitlistStore.set({ status: "error", code: "error", message: MESSAGES.error });
      return;
    }
    if (data.code === "joined") {
      waitlistStore.set({ status: "joined", code: data.code, message: data.message, joinedAt: Date.now() });
      return;
    }
    if (data.code === "duplicate") {
      waitlistStore.set({ status: "duplicate", code: data.code, message: data.message });
      return;
    }
    if (data.code === "invalid_email" || data.code === "invalid_role") {
      waitlistStore.set({ status: "idle", code: data.code, fieldError: data.message });
      return;
    }
    waitlistStore.set({ status: "error", code: data.code, message: data.message });
  } catch {
    waitlistStore.set({
      status: "error",
      code: "unavailable",
      message: "We couldn't reach Fempay. Check your connection and try again.",
    });
  }
}

export default function WaitlistForm({ id, tone = "light" }: Props) {
  const uid = useId();
  const emailId = `${id}-email`;
  const errorId = `${uid}-error`;
  const statusId = `${uid}-status`;
  const inputRef = useRef<HTMLInputElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);

  const email = useStore(waitlistStore, (s) => s.email);
  const role = useStore(waitlistStore, (s) => s.role);
  const status = useStore(waitlistStore, (s) => s.status);
  const message = useStore(waitlistStore, (s) => s.message);
  const fieldError = useStore(waitlistStore, (s) => s.fieldError);

  const loading = status === "loading";
  const onGrape = tone === "grape";

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    const normalized = normalizeEmail(email);
    if (!isValidEmail(normalized)) {
      waitlistStore.set({
        fieldError: normalized ? MESSAGES.invalid_email : "Pop your email in so we can save your spot.",
        status: "idle",
        message: "",
      });
      inputRef.current?.focus();
      return;
    }
    void submit(normalized, role, honeypotRef.current?.value ?? "");
  }

  if (isDone(status)) {
    return <SuccessCard status={status} message={message} onGrape={onGrape} />;
  }

  return (
    <form
      id={id}
      onSubmit={onSubmit}
      noValidate
      aria-busy={loading}
      aria-describedby={status === "error" ? statusId : undefined}
      className="relative mx-auto w-full max-w-xl text-left"
    >
      <fieldset className="mb-4" disabled={loading}>
        <legend
          className={`mb-2 block w-full text-center text-sm font-semibold ${onGrape ? "text-white" : "text-ink"}`}
        >
          I&apos;m joining as a
        </legend>
        <div className="mx-auto grid max-w-xs grid-cols-2 gap-1.5 rounded-full border-2 border-ink bg-white p-1.5 shadow-pop-sm">
          {ROLE_OPTIONS.map(({ value, label, Icon }) => {
            const checked = role === value;
            return (
              <label
                key={value}
                className={`relative flex cursor-pointer items-center justify-center gap-2 rounded-full px-3 py-2 text-sm font-bold transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-grape ${
                  checked ? "bg-grape text-white" : "text-ink hover:bg-lilac"
                }`}
              >
                <input
                  type="radio"
                  name={`${id}-role`}
                  value={value}
                  checked={checked}
                  onChange={() => waitlistStore.set({ role: value, fieldError: "" })}
                  className="sr-only"
                />
                <Icon aria-hidden className="size-4" strokeWidth={2.4} />
                {label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <label
        htmlFor={emailId}
        className={`mb-2 block text-sm font-semibold ${onGrape ? "text-white" : "text-ink"}`}
      >
        Email address
      </label>
      <div
        className={`flex flex-col gap-2 rounded-[1.75rem] border-2 bg-white p-2 shadow-pop transition-shadow has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-4 sm:flex-row sm:items-center sm:rounded-full ${
          onGrape ? "has-[input:focus-visible]:outline-sun" : "has-[input:focus-visible]:outline-grape"
        } ${fieldError ? "border-danger" : "border-ink"}`}
      >
        <input
          ref={inputRef}
          id={emailId}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          placeholder="you@lasu.edu.ng"
          value={email}
          disabled={loading}
          aria-invalid={fieldError ? true : undefined}
          aria-describedby={fieldError ? errorId : undefined}
          onChange={(e) =>
            waitlistStore.set({
              email: e.target.value,
              fieldError: "",
              ...(waitlistStore.get().status === "error" ? { status: "idle", message: "" } : {}),
            })
          }
          className="min-h-12 w-full min-w-0 flex-1 rounded-full bg-transparent px-4 text-base text-ink placeholder:text-ink-soft/70 focus:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={loading}
          className="group inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-grape px-6 text-base font-bold text-white transition-[transform,background-color] hover:bg-grape-deep active:translate-y-0.5 disabled:cursor-wait disabled:bg-grape-deep focus-visible:outline-offset-4"
        >
          {loading ? (
            <>
              <Loader2 aria-hidden className="size-5 animate-spin" />
              Saving your spot…
            </>
          ) : (
            <>
              Join the waitlist
              <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </div>

      <div aria-hidden className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
        <label htmlFor={`${id}-company`}>Company</label>
        <input ref={honeypotRef} id={`${id}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-3 min-h-6 text-center text-sm" aria-live="polite">
        {fieldError ? (
          <p
            id={errorId}
            className="inline-flex items-center gap-1.5 rounded-full bg-danger-soft px-3 py-1 font-semibold text-danger"
          >
            <AlertCircle aria-hidden className="size-4 shrink-0" />
            {fieldError}
          </p>
        ) : status === "error" ? (
          <p
            id={statusId}
            role="alert"
            className="inline-flex items-center gap-1.5 rounded-full bg-danger-soft px-3 py-1 font-semibold text-danger"
          >
            <AlertCircle aria-hidden className="size-4 shrink-0" />
            {message}
          </p>
        ) : loading ? (
          <span className="sr-only">Submitting, please wait.</span>
        ) : (
          <p className={onGrape ? "text-white/85" : "text-ink-soft"}>
            Free to join. No spam, just your launch invite.
          </p>
        )}
      </div>
    </form>
  );
}

function SuccessCard({
  status,
  message,
  onGrape,
}: {
  status: "joined" | "duplicate" | string;
  message: string;
  onGrape: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const joined = status === "joined";

  async function share() {
    const url = window.location.origin;
    const text = "I just joined the Fempay waitlist. Campus money, built different. Launching first at LASU!";
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Fempay", text, url });
        return;
      } catch {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`mx-auto w-full max-w-xl animate-pop-in rounded-[2rem] border-2 border-ink p-6 text-center shadow-pop sm:p-8 ${
        onGrape ? "bg-white" : "bg-sun-soft"
      }`}
    >
      <span
        aria-hidden
        className={`mx-auto mb-3 grid size-14 place-items-center rounded-full border-2 border-ink ${
          joined ? "bg-sun" : "bg-teal"
        }`}
      >
        {joined ? <PartyPopper className="size-7 text-ink" /> : <Check className="size-7 text-ink" strokeWidth={3} />}
      </span>
      <p className="headline text-3xl text-ink sm:text-4xl">
        {joined ? "You're on the list!" : "You're already in!"}
      </p>
      <p className="mx-auto mt-2 max-w-sm text-ink-soft">{message}</p>
      <button
        type="button"
        onClick={share}
        className="mt-5 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-ink bg-white px-5 font-bold text-ink shadow-pop-sm transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
      >
        {copied ? <Link2 aria-hidden className="size-4" /> : <Share2 aria-hidden className="size-4" />}
        {copied ? "Link copied!" : "Tell your campus crew"}
      </button>
    </div>
  );
}
