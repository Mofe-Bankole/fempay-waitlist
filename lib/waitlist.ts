export const ROLES = ["student", "merchant"] as const;

export type Role = (typeof ROLES)[number];

export type WaitlistCode =
  | "joined"
  | "duplicate"
  | "invalid_email"
  | "invalid_role"
  | "invalid_request"
  | "unavailable"
  | "error";

export type WaitlistResponse = {
  ok: boolean;
  code: WaitlistCode;
  message: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidEmail(email: string): boolean {
  return email.length > 0 && email.length <= 254 && EMAIL_PATTERN.test(email);
}

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

export const MESSAGES: Record<WaitlistCode, string> = {
  joined: "We'll email you the moment Fempay opens its doors at LASU. Keep an eye on your inbox.",
  duplicate: "This email is already on the list, so your spot is safe. We'll be in touch at launch.",
  invalid_email: "That email doesn't look right. Mind checking it?",
  invalid_role: "Pick whether you're joining as a student or a merchant.",
  invalid_request: "Something was off with that request. Please try again.",
  unavailable: "Our waitlist is taking a quick breather. Please try again in a minute.",
  error: "Something went wrong on our side. Please try again.",
};
