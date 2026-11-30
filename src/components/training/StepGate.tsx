"use client";

import Link from "next/link";
import { btn, formatDay } from "@/components/ui";
import { useUser } from "@/lib/auth/use-user";
import {
  enrolments,
  stepStatus,
  updateEnrolment,
  useNow,
  type Pace,
} from "@/lib/user-data/enrolment";
import { useUserStore } from "@/lib/user-data/user-store";

// Shows an activity only when it is open for this user. In this demo the
// check runs in the browser; the real version must check on the server.
export function StepGate({
  slug,
  step,
  total,
  pace,
  children,
}: {
  slug: string;
  step: number;
  total: number;
  pace: Pace;
  children: React.ReactNode;
}) {
  const user = useUser();
  const enrolment = useUserStore(enrolments)[slug];
  const now = useNow();
  if (user === undefined) return null; // still loading

  const status = stepStatus(enrolment, step, pace, now);
  const back = (
    <Link href={`/trainings/${slug}`} className={`${btn} mt-4 inline-block`}>
      Go to the training page
    </Link>
  );

  if (status.state !== "open") {
    return (
      <div className="rounded-2xl bg-sand p-5">
        <p>
          {status.state === "waiting"
            ? `This activity opens on ${formatDay(status.opensAt)}. Use the days in between for the homework.`
            : status.state === "needs-purchase"
              ? "This activity is part of the full training. Unlock it on the training page."
              : "Start the training to open this activity."}
        </p>
        {back}
      </div>
    );
  }

  const done = enrolment?.completed ?? [];
  const isDone = done.includes(step);
  return (
    <>
      {children}
      <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-line pt-6">
        {enrolment && (
          <button
            type="button"
            className={btn}
            onClick={() =>
              updateEnrolment(slug, {
                completed: isDone
                  ? done.filter((n) => n !== step)
                  : [...done, step].sort((a, b) => a - b),
              })
            }
          >
            {isDone ? "Done ✓ (undo)" : "Mark activity as done"}
          </button>
        )}
        {step < total ? (
          <Link
            href={`/trainings/${slug}/${step + 1}`}
            className="text-teal underline"
          >
            Next: Activity {step + 1}
          </Link>
        ) : (
          <Link href={`/trainings/${slug}`} className="text-teal underline">
            Back to the training
          </Link>
        )}
      </div>
    </>
  );
}
