import { createStore } from "./store";
import type { Role, WaitlistCode } from "./waitlist";

export type FormStatus = "idle" | "loading" | "joined" | "duplicate" | "error";

export type WaitlistState = {
  email: string;
  role: Role;
  status: FormStatus;
  code: WaitlistCode | null;
  message: string;
  fieldError: string;
  joinedAt: number;
};

export const waitlistStore = createStore<WaitlistState>({
  email: "",
  role: "student",
  status: "idle",
  code: null,
  message: "",
  fieldError: "",
  joinedAt: 0,
});

export function isDone(status: FormStatus) {
  return status === "joined" || status === "duplicate";
}
