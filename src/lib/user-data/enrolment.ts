// A user's place in each training: when they started, whether they bought it,
// and which activities they finished. Demo data, like the other stores.
import { useSyncExternalStore } from "react";
import { createUserStore } from "./user-store";

export type Enrolment = {
  startedAt: string;
  purchased: boolean;
  completed: number[];
  /** Demo switch: open every activity without the waiting time. */
  skipWait: boolean;
};

export const enrolments = createUserStore<Record<string, Enrolment>>(
  "vtc.enrolments.v1",
  {},
);

export type Pace = { freeSteps: number; unlockEveryDays: number };

const DAY = 24 * 60 * 60 * 1000;

export type StepStatus =
  | { state: "open" }
  | { state: "not-started" }
  | { state: "needs-purchase" }
  | { state: "waiting"; opensAt: Date };

/** Activity N opens (N - 1) × unlockEveryDays days after the start. */
export function stepStatus(
  enrolment: Enrolment | undefined,
  step: number,
  pace: Pace,
  now: number,
): StepStatus {
  if (step <= pace.freeSteps) return { state: "open" };
  if (!enrolment) return { state: "not-started" };
  if (!enrolment.purchased) return { state: "needs-purchase" };
  const opensAt = new Date(
    new Date(enrolment.startedAt).getTime() +
      (step - 1) * pace.unlockEveryDays * DAY,
  );
  if (enrolment.skipWait || now >= opensAt.getTime()) return { state: "open" };
  return { state: "waiting", opensAt };
}

export function updateEnrolment(slug: string, patch: Partial<Enrolment>) {
  const all = enrolments.read();
  const current = all[slug];
  if (!current) return;
  enrolments.write({ ...all, [slug]: { ...current, ...patch } });
}

export function startTraining(slug: string) {
  const all = enrolments.read();
  if (all[slug]) return;
  enrolments.write({
    ...all,
    [slug]: {
      startedAt: new Date().toISOString(),
      purchased: false,
      completed: [],
      skipWait: false,
    },
  });
}

// The current time, refreshed once a minute, so waiting activities open on
// their own. Zero while rendering on the server.
let now = 0;
const subscribeNow = (listener: () => void) => {
  const tick = () => {
    now = Date.now();
    listener();
  };
  const id = window.setInterval(tick, 60_000);
  return () => window.clearInterval(id);
};
const getNow = () => (now ||= Date.now());
export const useNow = () => useSyncExternalStore(subscribeNow, getNow, () => 0);
