"use client";

import Link from "next/link";
import { btn, formatDay } from "@/components/ui";
import { useUser } from "@/lib/auth/use-user";
import {
  enrolments,
  startTraining,
  stepStatus,
  updateEnrolment,
  useNow,
  type Pace,
} from "@/lib/user-data/enrolment";
import { useUserStore } from "@/lib/user-data/user-store";

type StepInfo = {
  number: number;
  title: string;
  tagline: string;
  summary: string;
};

// The interactive part of a training page: start, demo purchase, and the list
// of activities with each one's current status.
export function TrainingPanel({
  slug,
  pace,
  accessMonths,
  steps,
}: {
  slug: string;
  pace: Pace;
  accessMonths: number;
  steps: StepInfo[];
}) {
  const user = useUser();
  const enrolment = useUserStore(enrolments)[slug];
  const now = useNow();
  const done = enrolment?.completed ?? [];

  const accessUntil = enrolment && new Date(enrolment.startedAt);
  accessUntil?.setMonth(accessUntil.getMonth() + accessMonths);

  return (
    <div className="mt-10">
      <div className="rounded-2xl bg-sand p-5">
        {user === undefined ? null : !user ? (
          <>
            <p>
              Activity 1 is free. Create an account to start and save your work.
            </p>
            <Link
              href={`/login?next=${encodeURIComponent(`/trainings/${slug}`)}`}
              className={`${btn} mt-3 inline-block`}
            >
              Log in or create account
            </Link>
          </>
        ) : !enrolment ? (
          <>
            <p>
              Activity 1 is free. Starting sets the date your activities open
              from.
            </p>
            <button
              type="button"
              className={`${btn} mt-3`}
              onClick={() => startTraining(slug)}
            >
              Start my training
            </button>
          </>
        ) : (
          <div className="space-y-3">
            <p>
              <strong>
                {done.length} of {steps.length}
              </strong>{" "}
              activities done. Started{" "}
              {formatDay(new Date(enrolment.startedAt))}
              {accessUntil && <>; access until {formatDay(accessUntil)}</>}.
            </p>
            {!enrolment.purchased ? (
              <div>
                <button
                  type="button"
                  className={btn}
                  onClick={() => updateEnrolment(slug, { purchased: true })}
                >
                  Unlock the full training
                </button>
                <p className="mt-2 text-xs opacity-70">
                  Demo purchase: no payment is taken.
                </p>
              </div>
            ) : (
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={enrolment.skipWait}
                  onChange={(e) =>
                    updateEnrolment(slug, { skipWait: e.target.checked })
                  }
                />
                Demo: open all activities now, without the{" "}
                {pace.unlockEveryDays}-day wait
              </label>
            )}
          </div>
        )}
      </div>

      <ol className="mt-6 space-y-3">
        {steps.map((step) => {
          const status = stepStatus(enrolment, step.number, pace, now);
          const isDone = done.includes(step.number);
          const label = isDone
            ? "Done"
            : status.state === "open"
              ? step.number <= pace.freeSteps
                ? "Free"
                : "Open"
              : status.state === "waiting"
                ? `Opens ${formatDay(status.opensAt)}`
                : "Locked";
          const body = (
            <>
              <p className="text-xs uppercase tracking-widest text-teal">
                Activity {step.number} · {label}
              </p>
              <h2 className="mt-1 text-2xl">{step.title}</h2>
              <p className="mt-1 text-sm">
                {step.tagline} {step.summary}
              </p>
            </>
          );
          return (
            <li key={step.number}>
              {status.state === "open" ? (
                <Link
                  href={`/trainings/${slug}/${step.number}`}
                  className={`block rounded-2xl border p-5 hover:bg-sand ${
                    isDone
                      ? "border-level-3 bg-level-3/10"
                      : "border-teal bg-white"
                  }`}
                >
                  {body}
                </Link>
              ) : (
                <div className="rounded-2xl border border-line p-5 opacity-70">
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
