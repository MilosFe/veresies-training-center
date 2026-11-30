"use client";

import Link from "next/link";
import { enrolments } from "@/lib/user-data/enrolment";
import { useUserStore } from "@/lib/user-data/user-store";

// The "In progress" and "Completed" lists on My Journey.
export function JourneyProgress({
  trainings,
}: {
  trainings: { slug: string; title: string; total: number }[];
}) {
  const all = useUserStore(enrolments);
  const started = trainings
    .filter((t) => all[t.slug] && t.total > 0)
    .map((t) => ({ ...t, done: all[t.slug].completed.length }));
  const inProgress = started.filter((t) => t.done < t.total);
  const completed = started.filter((t) => t.done >= t.total);

  return (
    <>
      <p className="mt-6 text-sm font-semibold uppercase">In progress</p>
      {inProgress.length === 0 ? (
        <p className="text-sm">
          Nothing yet.{" "}
          <Link href="/trainings/stress-reset" className="text-teal underline">
            Start with Stress Reset
          </Link>
        </p>
      ) : (
        inProgress.map((t) => {
          const percent = Math.round((t.done / t.total) * 100);
          return (
            <Link
              key={t.slug}
              href={`/trainings/${t.slug}`}
              className="mt-2 block"
            >
              <span>{t.title}</span>
              <span className="block text-sm">{percent}% complete</span>
              <span className="mt-1 block h-3 overflow-hidden rounded-full border border-teal">
                <span
                  className="block h-full bg-teal"
                  style={{ width: `${percent}%` }}
                />
              </span>
            </Link>
          );
        })
      )}
      <p className="mt-6 text-sm font-semibold uppercase">Completed</p>
      {completed.length === 0 ? (
        <p className="text-sm">None yet</p>
      ) : (
        <ul className="text-sm">
          {completed.map((t) => (
            <li key={t.slug}>✓ {t.title}</li>
          ))}
        </ul>
      )}
    </>
  );
}
