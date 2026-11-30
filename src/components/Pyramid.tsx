import Link from "next/link";
import type { Product } from "@/content/types";
import { levelColor } from "@/lib/content";

const levelNames: Record<number, string> = {
  1: "Level 1 · Start here",
  2: "Level 2",
  3: "Level 3",
  4: "Level 4",
  5: "Level 5",
};

function Cell({ t, className }: { t: Product; className: string }) {
  return (
    <li className="relative">
      <Link
        href={`/trainings/${t.slug}`}
        className={`flex items-center justify-center rounded-xl px-1.5 text-center leading-tight text-white transition hover:brightness-110 ${
          levelColor[t.level ?? 1]
        } ${t.available ? "" : "opacity-80"} ${className}`}
      >
        {t.title}
      </Link>
      {t.mandatory && (
        <span className="absolute -left-2 -top-2 -rotate-12 rounded bg-alert px-1.5 py-0.5 text-[0.6rem] font-semibold tracking-wide text-white">
          MANDATORY
        </span>
      )}
    </li>
  );
}

// The trainings by level. From tablet width up they form the pyramid, level 5
// on top. On phones the pyramid cannot fit, so the levels are listed from
// level 1 down the page, in the order they are taken.
export function Pyramid({ trainings }: { trainings: Product[] }) {
  const byLevel = (level: number) => trainings.filter((t) => t.level === level);
  return (
    <>
      <div className="hidden flex-col items-center gap-2 md:flex">
        {[5, 4, 3, 2, 1].map((level) => (
          <ul key={level} className="flex justify-center gap-2">
            {byLevel(level).map((t) => (
              <Cell key={t.slug} t={t} className="h-20 w-26 text-[0.8rem]" />
            ))}
          </ul>
        ))}
      </div>

      <div className="space-y-6 md:hidden">
        {[1, 2, 3, 4, 5].map((level) => (
          <section key={level}>
            <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-teal">
              {levelNames[level]}
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-3">
              {byLevel(level).map((t) => (
                <Cell key={t.slug} t={t} className="h-16 text-sm" />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
