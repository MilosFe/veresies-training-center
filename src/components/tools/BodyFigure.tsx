"use client";

import Image from "next/image";
import { bodyPoints } from "@/content/body-points";

// The body outline from the Stress Reset document, with a clickable dot on
// each point. Dots belonging to the same body area switch on and off together.

export function BodyFigure({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const toggle = (area: string) =>
    onChange(
      value.includes(area) ? value.filter((v) => v !== area) : [...value, area],
    );

  return (
    <div
      role="group"
      aria-label="Body figure: choose where you notice something"
      className="relative mx-auto w-full max-w-60 sm:max-w-48"
    >
      <Image
        src="/images/stress-reset/body-figure.png"
        alt=""
        width={175}
        height={351}
        className="h-auto w-full select-none"
        draggable={false}
      />
      {bodyPoints.map(({ area, x, y, added }, i) => {
        const on = value.includes(area);
        return (
          <button
            key={i}
            type="button"
            aria-label={area}
            aria-pressed={on}
            title={area}
            onClick={() => toggle(area)}
            style={{ left: `${x}%`, top: `${y}%` }}
            className={`absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition ${
              on
                ? "border-white bg-level-5 shadow-[0_0_0_4px_rgb(184_122_106/0.35)]"
                : `hover:border-teal hover:bg-white/60 ${
                    added
                      ? "scale-50 border-white/80 bg-white/70 hover:scale-100"
                      : "border-transparent"
                  }`
            }`}
          />
        );
      })}
    </div>
  );
}
