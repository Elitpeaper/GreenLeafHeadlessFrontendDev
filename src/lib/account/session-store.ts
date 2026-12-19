/**
 * Session state for the account screens (K-370 §3.2). NOT persisted (the adapter is the source of truth); starts as
 * "unknown" on the server and on the first client render, so hydration never mismatches (same pattern as the cart).
 * The header does not use this file (it would pull the adapter into the first load) — see session-hint.ts.
 */
import { create } from "zustand";
import { account } from "./index";
import type { Session } from "./types";

export type SessionStatus = "unknown" | "guest" | "member";

interface SessionState {
  status: SessionStatus;
  session: Session | null;
  /** Idempotent: loads the session once and keeps it in sync across tabs. */
  init: () => void;
}

let started = false;

export const useSessionStore = create<SessionState>()((set) => ({
  status: "unknown",
  session: null,
  init: () => {
    if (started) return;
    started = true;
    const apply = (session: Session | null) => set({ status: session ? "member" : "guest", session });
    void account.getSession().then(apply);
    account.subscribe(apply);
  },
}));
