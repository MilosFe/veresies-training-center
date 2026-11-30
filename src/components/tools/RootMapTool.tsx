"use client";

import { useState } from "react";
import { btn, btnQuiet, formatWhen, input } from "@/components/ui";
import { newId, nowIso, rootMaps, type RootMap } from "@/lib/user-data/tools";
import { useUserStore } from "@/lib/user-data/user-store";
import { ToolShell } from "./ToolShell";

const blank = (): RootMap => ({
  id: "",
  createdAt: "",
  situation: "",
  nodes: {},
  influence: {},
});

const two = ["1", "2"];

export function RootMapTool() {
  const maps = useUserStore(rootMaps);
  const [draft, setDraft] = useState<RootMap>(blank);
  const [saved, setSaved] = useState(false);

  const setNode = (path: string, text: string) => {
    setSaved(false);
    setDraft((d) => ({ ...d, nodes: { ...d.nodes, [path]: text } }));
  };
  const setInfluence = (path: string, v: "can" | "cannot") => {
    setSaved(false);
    setDraft((d) => ({ ...d, influence: { ...d.influence, [path]: v } }));
  };

  const save = () => {
    const map = {
      ...draft,
      id: draft.id || newId(),
      createdAt: draft.createdAt || nowIso(),
    };
    rootMaps.write([map, ...maps.filter((m) => m.id !== map.id)]);
    setDraft(map);
    setSaved(true);
  };

  const leaves = two.flatMap((a) =>
    two.flatMap((b) => two.map((c) => `${a}.${b}.${c}`)),
  );
  const listed = (v: "can" | "cannot") =>
    leaves.filter((p) => draft.nodes[p]?.trim() && draft.influence[p] === v);

  const box = (path: string, label: string) => (
    <label className="block text-sm">
      <span className="font-semibold">{label}</span>
      <input
        value={draft.nodes[path] ?? ""}
        onChange={(e) => setNode(path, e.target.value)}
        className={`${input} mt-1`}
      />
    </label>
  );

  return (
    <ToolShell
      title="Root Map"
      help="Split one stressful situation into smaller parts until you can say, for each one, whether you can change or influence it."
    >
      <div className="space-y-6">
        <label className="block">
          <span className="font-semibold">The situation</span>
          <textarea
            value={draft.situation}
            onChange={(e) => {
              setSaved(false);
              setDraft({ ...draft, situation: e.target.value });
            }}
            rows={2}
            className={`${input} mt-1`}
          />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          {two.map((a) => (
            <div
              key={a}
              className={`space-y-3 rounded-2xl border p-4 ${
                a === "1"
                  ? "border-level-4 bg-level-4/10"
                  : "border-level-1 bg-level-1/10"
              }`}
            >
              {box(a, `Problem ${a}`)}
              {two.map((b) => (
                <div key={b} className="space-y-2 border-l-2 border-line pl-3">
                  {box(`${a}.${b}`, `Part ${a}.${b}`)}
                  {two.map((c) => {
                    const path = `${a}.${b}.${c}`;
                    return (
                      <div key={c} className="border-l-2 border-line pl-3">
                        {box(path, `Root ${path}`)}
                        <div className="mt-1 flex gap-2 text-xs">
                          {(["can", "cannot"] as const).map((v) => (
                            <button
                              key={v}
                              type="button"
                              aria-pressed={draft.influence[path] === v}
                              onClick={() => setInfluence(path, v)}
                              className={`rounded-full border px-2.5 py-1 ${
                                draft.influence[path] === v
                                  ? v === "can"
                                    ? "border-level-3 bg-level-3 text-white"
                                    : "border-alert bg-alert text-white"
                                  : "border-line bg-white"
                              }`}
                            >
                              {v === "can"
                                ? "Can influence"
                                : "Cannot influence"}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-level-3 bg-level-3/10 p-4">
            <h4 className="font-semibold">Can change / influence</h4>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {listed("can").map((p) => (
                <li key={p}>{draft.nodes[p]}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-alert bg-alert/5 p-4">
            <h4 className="font-semibold">Cannot change / influence</h4>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {listed("cannot").map((p) => (
                <li key={p}>{draft.nodes[p]}</li>
              ))}
            </ul>
          </div>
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
            <h4 className="font-semibold">Your Root Maps ({maps.length})</h4>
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
                    </span>
                  </span>
                  <span className="flex shrink-0 gap-3">
                    <button
                      type="button"
                      className="text-teal underline"
                      onClick={() => {
                        setDraft(m);
                        setSaved(false);
                      }}
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      className="text-teal underline"
                      onClick={() =>
                        rootMaps.write(maps.filter((x) => x.id !== m.id))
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
