"use client";

import { useState } from "react";
import { btn, btnQuiet, formatWhen, input } from "@/components/ui";
import { thinkingPatterns } from "@/content/thinking-patterns";
import {
  newId,
  nowIso,
  responseMaps,
  type ResponseMap,
} from "@/lib/user-data/tools";
import { useUserStore } from "@/lib/user-data/user-store";
import { ToolShell } from "./ToolShell";

const blank = (): ResponseMap => ({
  id: "",
  createdAt: "",
  situation: "",
  fact: "",
  interpretation: "",
  body: "",
  emotions: "",
  impulse: "",
  action: "",
  next: "",
  patterns: [],
  altInterpretation: "",
  altEmotionBody: "",
  altImpulse: "",
  altAction: "",
  altResult: "",
});

type TextKey = Exclude<keyof ResponseMap, "id" | "createdAt" | "patterns">;

const original: [TextKey, string][] = [
  ["situation", "Situation"],
  ["fact", "Fact: what actually happened?"],
  ["interpretation", "Interpretation: what did it mean to you?"],
  ["body", "Bodily sensations"],
  ["emotions", "Emotions"],
  ["impulse", "What you wanted to do"],
  ["action", "What actions did you take?"],
  ["next", "What happened next?"],
];

const alternative: [TextKey, string][] = [
  ["altInterpretation", "Is there another way to see this?"],
  ["altEmotionBody", "What might happen inside me now?"],
  ["altImpulse", "What might I want to do?"],
  ["altAction", "What could I do differently?"],
  ["altResult", "What might happen next?"],
];

/** `reframe` adds the second column used from Activity 10 on. */
export function ResponseMapTool({ reframe = false }: { reframe?: boolean }) {
  const maps = useUserStore(responseMaps);
  const [draft, setDraft] = useState<ResponseMap>(blank);
  const [saved, setSaved] = useState(false);

  const set = (patch: Partial<ResponseMap>) => {
    setSaved(false);
    setDraft((d) => ({ ...d, ...patch }));
  };

  const save = () => {
    const map = {
      ...draft,
      id: draft.id || newId(),
      createdAt: draft.createdAt || nowIso(),
    };
    responseMaps.write([map, ...maps.filter((m) => m.id !== map.id)]);
    setDraft(map);
    setSaved(true);
  };

  const fields = (rows: [TextKey, string][]) =>
    rows.map(([key, label]) => (
      <label key={key} className="block text-sm">
        <span className="font-semibold">{label}</span>
        <textarea
          value={draft[key]}
          onChange={(e) => set({ [key]: e.target.value })}
          rows={2}
          className={`${input} mt-1`}
        />
      </label>
    ));

  return (
    <ToolShell
      title={
        reframe ? "The Response Map: a different perspective" : "Response Map"
      }
      help={
        reframe
          ? "The fact may stay the same. The meaning can change, and with it your response. Open a saved map or start a new one, then fill in the second column."
          : "Follow one situation from fact and interpretation to body, emotion, impulse, action and what happened next."
      }
    >
      <div className="space-y-6">
        <div className={reframe ? "grid gap-6 md:grid-cols-2" : ""}>
          <div className="space-y-3">
            {reframe && <h4 className="font-semibold">My original response</h4>}
            {fields(original)}
          </div>
          {reframe && (
            <div className="space-y-3 rounded-2xl border border-level-3 bg-level-3/10 p-4">
              <h4 className="font-semibold">
                New interpretation and possible response
              </h4>
              <fieldset>
                <legend className="text-sm font-semibold">
                  Thinking patterns you notice (optional)
                </legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {thinkingPatterns.map((p) => {
                    const on = draft.patterns.includes(p);
                    return (
                      <button
                        key={p}
                        type="button"
                        aria-pressed={on}
                        onClick={() =>
                          set({
                            patterns: on
                              ? draft.patterns.filter((x) => x !== p)
                              : [...draft.patterns, p],
                          })
                        }
                        className={`rounded-full border px-2.5 py-1 text-xs ${
                          on
                            ? "border-teal bg-teal text-cream"
                            : "border-line bg-white"
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              {fields(alternative)}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className={btn}
            disabled={!draft.situation.trim()}
            onClick={save}
          >
            Save map
          </button>
          <button
            type="button"
            className={btnQuiet}
            onClick={() => {
              setDraft(blank());
              setSaved(false);
            }}
          >
            New map
          </button>
          {saved && (
            <span role="status" className="text-sm text-teal">
              Map saved.
            </span>
          )}
        </div>

        {maps.length > 0 && (
          <div className="border-t border-line pt-4">
            <h4 className="font-semibold">
              Your Response Maps ({maps.length})
            </h4>
            <ul className="mt-2 space-y-2 text-sm">
              {maps.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-line p-3"
                >
                  <span>
                    <strong>{m.situation}</strong>
                    <span className="block opacity-70">
                      {formatWhen(m.createdAt)}
                      {m.altInterpretation ? " · has a new interpretation" : ""}
                    </span>
                  </span>
                  <span className="flex shrink-0 gap-3">
                    <button
                      type="button"
                      className="text-teal underline"
                      onClick={() => {
                        setDraft({ ...blank(), ...m });
                        setSaved(false);
                      }}
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      className="text-teal underline"
                      onClick={() =>
                        responseMaps.write(maps.filter((x) => x.id !== m.id))
                      }
                    >
                      Delete
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </ToolShell>
  );
}
