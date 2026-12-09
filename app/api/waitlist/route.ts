import { NextResponse } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  MESSAGES,
  isRole,
  isValidEmail,
  normalizeEmail,
  type WaitlistCode,
  type WaitlistResponse,
} from "@/lib/waitlist";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STATUS: Record<WaitlistCode, number> = {
  joined: 201,
  duplicate: 200,
  invalid_email: 400,
  invalid_role: 400,
  invalid_request: 400,
  unavailable: 503,
  error: 500,
};

let client: SupabaseClient | null = null;

function readEnv(...names: string[]): string | undefined {
  for (const name of names) {
    const value = process.env[name];
    if (value) return value;
  }
  return undefined;
}

function getClient(): SupabaseClient | null {
  if (client) return client;
  const url = readEnv("SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL");
  const key = readEnv(
    "SUPABASE_PUBLISHABLE_KEY",
    "SUPABASE_ANON_KEY",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  );
  if (!url || !key) return null;
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

function reply(code: WaitlistCode) {
  const body: WaitlistResponse = {
    ok: code === "joined" || code === "duplicate",
    code,
    message: MESSAGES[code],
  };
  return NextResponse.json(body, { status: STATUS[code] });
}

export async function POST(req: Request) {
  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return reply("invalid_request");
  }

  if (!payload || typeof payload !== "object") return reply("invalid_request");

  const { email: rawEmail, role, company } = payload as Record<string, unknown>;

  if (typeof company === "string" && company.trim() !== "") return reply("joined");

  const email = normalizeEmail(rawEmail);
  if (!isValidEmail(email)) return reply("invalid_email");
  if (!isRole(role)) return reply("invalid_role");

  const supabase = getClient();
  if (!supabase) {
    console.error("[waitlist] Supabase env vars are missing");
    return reply("unavailable");
  }

  try {
    const { error } = await supabase
      .from("waitlist")
      .insert({ email, role })
      .abortSignal(AbortSignal.timeout(8000));

    if (!error) return reply("joined");
    if (error.code === "23505") return reply("duplicate");

    console.error("[waitlist] insert failed", error.code, error.message);
    const network = !error.code || /fetch failed|abort|timeout|network/i.test(error.message);
    return reply(network ? "unavailable" : "error");
  } catch (err) {
    console.error("[waitlist] unexpected failure", err);
    return reply("unavailable");
  }
}
