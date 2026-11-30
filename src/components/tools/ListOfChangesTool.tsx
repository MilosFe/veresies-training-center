"use client";

import { useState } from "react";
import { btnQuiet, input } from "@/components/ui";
import {
  listOfChanges,
  newId,
  type ChangeItem,
  type ListOfChanges,
} from "@/lib/user-data/tools";
import { useUserStore } from "@/lib/user-data/user-store";
import { ToolShell } from "./ToolShell";

const priorities = [
  "Important and urgent",
  "Important, not urgent",
  "Urgent, not important",
  "Neither",
];

type Key = keyof ListOfChanges;

const columns: { key: Key; title: string; hint: string; tone: string }[] = [
  {
    key: "dontWant",
    title: "I don’t want",
    hint: "Stressors I would like to reduce or remove",
    tone: "border-alert bg-alert/5",
  },
  {
    key: "want",
    title: "I want",
    hint: "Things I would like to have or improve",
    tone: "border-level-2 bg-level-2/10",
  },
  {
    key: "need",
    title: "I need",
    hint: "My main priorities, from the first two columns",
    tone: "border-level-3 bg-level-3/10",
  },
];

function Column({
  title,
  hint,
  tone,
  items,
  isNeed,
  onAdd,
  onRemove,
  onPromote,
  onPriority,
}: {
  title: string;
  hint: string;
  tone: string;
  items: ChangeItem[];
  isNeed: boolean;
  onAdd: (text: string) => void;
  onRemove: (id: string) => void;
  onPromote: (item: ChangeItem) => void;
  onPriority: (id: string, p: string) => void;
}) {
  const [text, setText] = useState("");
  return (
    <div className={`rounded-2xl border p-4 ${tone}`}>
      <h4 className="font-semibold">{title}</h4>
      <p className="text-xs opacity-70">{hint}</p>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          onAdd(text.trim());
          setText("");
        }}
      >
        <input
          aria-label={`Add to ${title}`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className={input}
        />
        <button type="submit" className={btnQuiet}>
          Add
        </button>
      </form>
      <ul className="mt-3 space-y-2 text-sm">
        {items.map((item) => (
          <li key={item.id} className="rounded-xl bg-white p-2">
            <p>{item.text}</p>
            {isNeed && (
              <select
                aria-label={`Priority of ${item.text}`}
                value={item.priority ?? ""}
                onChange={(e) => onPriority(item.id, e.target.value)}
                className="mt-1 w-full rounded-lg border border-line px-2 py-1 text-xs"
              >
                <option value="">Set priority…</option>
                {priorities.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            )}
            <p className="mt-1 flex gap-3 text-xs">
              {!isNeed && (
                <button
                  type="button"
                  className="text-teal underline"
                  onClick={() => onPromote(item)}
                >
                  Add to I need
                </button>
              )}
              <button
                type="button"
                className="text-teal underline"
                onClick={() => onRemove(item.id)}
              >
                Remove
              </button>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ListOfChangesTool() {
  const list = useUserStore(listOfChanges);
  const update = (key: Key, items: ChangeItem[]) =>
    listOfChanges.write({ ...list, [key]: items });

  return (
    <ToolShell
      title="My List of Changes"
      help="Write what you don’t want and what you want, then move the most important ones to I need and give each a priority. Everything is saved as you type."
    >
      <div className="grid gap-4 md:grid-cols-3">
        {columns.map(({ key, title, hint, tone }) => (
          <Column
            key={key}
            title={title}
            hint={hint}
            tone={tone}
            items={list[key]}
            isNeed={key === "need"}
            onAdd={(text) => update(key, [...list[key], { id: newId(), text }])}
            onRemove={(id) =>
              update(
                key,
                list[key].filter((i) => i.id !== id),
              )
            }
            onPromote={(item) =>
              update("need", [...list.need, { id: newId(), text: item.text }])
            }
            onPriority={(id, priority) =>
              update(
                "need",
                list.need.map((i) => (i.id === id ? { ...i, priority } : i)),
              )
            }
          />
        ))}
      </div>
    </ToolShell>
  );
}
