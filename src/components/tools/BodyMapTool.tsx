"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { bodyPoints, sensationColors } from "@/content/body-points";
import {
  getBodyScansServerSnapshot,
  getBodyScansSnapshot,
  subscribeBodyScans,
  type BodyScan,
} from "@/lib/user-data/body-scans";
import { ToolShell } from "./ToolShell";

type AreaStat = {
  area: string;
  count: number;
  top: string;
  bySensation: [string, number][];
};

// Counts, for every body area, how often each sensation was recorded there.
export function summarise(scans: BodyScan[]) {
  const areas = new Map<string, Map<string, number>>();
  const sensations = new Map<string, number>();
  for (const scan of scans) {
    for (const s of scan.sensations)
      sensations.set(s, (sensations.get(s) ?? 0) + 1);
    for (const area of scan.areas) {
      const m = areas.get(area) ?? new Map<string, number>();
      for (const s of scan.sensations) m.set(s, (m.get(s) ?? 0) + 1);
      areas.set(area, m);
    }
  }
  const areaStats: AreaStat[] = [...areas.entries()]
    .map(([area, m]) => {
      const bySensation = [...m.entries()].sort((a, b) => b[1] - a[1]);
      return {
        area,
        count: scans.filter((s) => s.areas.includes(area)).length,
        top: bySensation[0]?.[0] ?? "Other",
        bySensation,
      };
    })
    .sort((a, b) => b.count - a.count);
  return {
    areaStats,
    sensationStats: [...sensations.entries()].sort((a, b) => b[1] - a[1]),
  };
}

export function BodyMapTool() {
  const scans = useSyncExternalStore(
    subscribeBodyScans,
    getBodyScansSnapshot,
    getBodyScansServerSnapshot,
  );
  const { areaStats, sensationStats } = summarise(scans);
  const byArea = new Map(areaStats.map((a) => [a.area, a]));
  const max = Math.max(1, ...areaStats.map((a) => a.count));

  return (
    <ToolShell
      title="Body Map"
      help="Drawn from your saved Body Scans: each dot takes the colour of the sensation you recorded there most, and grows the more often it repeats."
    >
      {scans.length === 0 ? (
        <p className="rounded-xl bg-sand p-4 text-sm">
          Your Body Map appears once you have saved some Body Scans.{" "}
          <Link href="/tools/body-scan" className="text-teal underline">
            Do a Body Scan
          </Link>
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-[13rem_1fr]">
          <div>
            <div className="relative mx-auto w-full max-w-52">
              <Image
                src="/images/stress-reset/body-figure.png"
                alt=""
                width={175}
                height={351}
                className="h-auto w-full"
              />
              {bodyPoints.map(({ area, x, y }, i) => {
                const stat = byArea.get(area);
                if (!stat) return null;
                const size = 14 + Math.round((stat.count / max) * 16);
                return (
                  <span
                    key={i}
                    title={`${area}: ${stat.count} scans, mostly ${stat.top}`}
                    style={{
                      left: `${x}%`,
                      top: `${y}%`,
                      width: size,
                      height: size,
                      backgroundColor: sensationColors[stat.top],
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white opacity-90"
                  />
                );
              })}
            </div>
            <ul className="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs">
              {sensationStats.map(([name]) => (
                <li key={name} className="flex items-center gap-1">
                  <span
                    className="inline-block size-3 rounded-full"
                    style={{ backgroundColor: sensationColors[name] }}
                  />
                  {name}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-5 text-sm">
            <p>
              Based on <strong>{scans.length}</strong>{" "}
              {scans.length === 1 ? "scan" : "scans"}.
            </p>
            <div>
              <h4 className="font-semibold">Where your body reacts</h4>
              <ul className="mt-2 space-y-1">
                {areaStats.map((a) => (
                  <li key={a.area}>
                    <strong>{a.area}</strong>: {a.count}×{" "}
                    <span className="opacity-70">
                      ({a.bySensation.map(([s, n]) => `${s} ${n}`).join(", ")})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold">What keeps repeating</h4>
              <ul className="mt-2 space-y-1">
                {sensationStats.map(([name, n]) => (
                  <li key={name}>
                    {name}: {n}×
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </ToolShell>
  );
}
