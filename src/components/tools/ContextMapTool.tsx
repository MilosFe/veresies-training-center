"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  getBodyScansServerSnapshot,
  getBodyScansSnapshot,
  subscribeBodyScans,
  type BodyScan,
} from "@/lib/user-data/body-scans";
import { ToolShell } from "./ToolShell";

const chip = (on: boolean) =>
  `rounded-full border px-3 py-1.5 text-sm ${
    on
      ? "border-teal bg-teal text-cream"
      : "border-line bg-white hover:border-teal"
  }`;

function count(scans: BodyScan[], pick: (s: BodyScan) => string) {
  const m = new Map<string, number>();
  for (const s of scans) {
    const v = pick(s);
    if (v) m.set(v, (m.get(v) ?? 0) + 1);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

function Bars({
  title,
  rows,
  total,
}: {
  title: string;
  rows: [string, number][];
  total: number;
}) {
  return (
    <div>
      <h4 className="font-semibold">{title}</h4>
      {rows.length === 0 ? (
        <p className="mt-1 text-sm opacity-70">Not recorded.</p>
      ) : (
        <ul className="mt-2 space-y-1.5 text-sm">
          {rows.map(([name, n]) => (
            <li
              key={name}
              className="grid grid-cols-[8rem_1fr_2rem] items-center gap-2"
            >
              <span>{name}</span>
              <span className="h-3 rounded-full bg-line">
                <span
                  className="block h-full rounded-full bg-teal"
                  style={{ width: `${(n / total) * 100}%` }}
                />
              </span>
              <span className="text-right">{n}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ContextMapTool() {
  const scans = useSyncExternalStore(
    subscribeBodyScans,
    getBodyScansSnapshot,
    getBodyScansServerSnapshot,
  );
  const [focus, setFocus] = useState<string[]>([]);

  const options = [
    ...new Set(scans.flatMap((s) => [...s.areas, ...s.sensations])),
  ];
  const chosen =
    focus.length === 0
      ? scans
      : scans.filter((s) =>
          [...s.areas, ...s.sensations].some((v) => focus.includes(v)),
        );

  return (
    <ToolShell
      title="Context Map"
      help="What was happening around you when your body reacted. Choose the sensations or body areas that repeat most, or leave all selected."
    >
      {scans.length === 0 ? (
        <p className="rounded-xl bg-sand p-4 text-sm">
          Your Context Map appears once you have saved some Body Scans.{" "}
          <Link href="/tools/body-scan" className="text-teal underline">
            Do a Body Scan
          </Link>
        </p>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {options.map((o) => {
              const on = focus.includes(o);
              return (
                <button
                  key={o}
                  type="button"
                  aria-pressed={on}
                  className={chip(on)}
                  onClick={() =>
                    setFocus(on ? focus.filter((f) => f !== o) : [...focus, o])
                  }
                >
                  {o}
                </button>
              );
            })}
          </div>
          <p className="text-sm">
            Looking at <strong>{chosen.length}</strong> of {scans.length} scans.
          </p>
          <div className="grid gap-6 sm:grid-cols-2">
            <Bars
              title="What were you doing?"
              rows={count(chosen, (s) => s.doing)}
              total={chosen.length}
            />
            <Bars
              title="Who were you with?"
              rows={count(chosen, (s) => s.company)}
              total={chosen.length}
            />
            <Bars
              title="How did it feel?"
              rows={count(chosen, (s) => s.feeling)}
              total={chosen.length}
            />
            <Bars
              title="Emotion"
              rows={count(chosen, (s) => s.emotion)}
              total={chosen.length}
            />
          </div>
        </div>
      )}
    </ToolShell>
  );
}
