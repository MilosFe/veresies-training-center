import type { Metadata } from "next";
import { RequireUser } from "@/components/auth/RequireUser";
import { Pyramid } from "@/components/Pyramid";
import { JourneyProgress } from "@/components/training/JourneyProgress";
import { getTrainings } from "@/lib/content";

export const metadata: Metadata = { title: "My Journey" };

export default async function MyJourneyPage() {
  const trainings = await getTrainings();
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <RequireUser reason="Log in to see your trainings and your progress.">
        <div className="grid gap-10 md:grid-cols-[1fr_3fr]">
          <aside>
            <h1 className="rounded-xl bg-teal px-4 py-2 text-center font-sans text-sm font-semibold uppercase tracking-wide !text-cream">
              Your trainings
            </h1>
            <JourneyProgress
              trainings={trainings.map((t) => ({
                slug: t.slug,
                title: t.title,
                total: t.steps.length,
              }))}
            />
            <p className="mt-8 rounded-xl bg-line px-4 py-2 text-center text-sm font-semibold uppercase">
              Your practices
            </p>
            <p className="mt-3 rounded-xl bg-line px-4 py-2 text-center text-sm font-semibold uppercase">
              Your focused programs
            </p>
          </aside>
          <Pyramid trainings={trainings} />
        </div>
      </RequireUser>
    </div>
  );
}
