"use client";

import type { Block } from "@/content/types";
import { input } from "@/components/ui";
import { mediaFiles, toolOptions } from "./store";

const label = "block text-sm font-semibold";
const lines = (s: string) =>
  s
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

function Field({
  title,
  value,
  onChange,
  rows,
}: {
  title: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <label className={label}>
      {title}
      {rows ? (
        <textarea
          value={value}
          rows={rows}
          onChange={(e) => onChange(e.target.value)}
          className={`${input} mt-1 font-normal`}
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${input} mt-1 font-normal`}
        />
      )}
    </label>
  );
}

function Upload({ what }: { what: string }) {
  return (
    <div className="rounded-xl border border-dashed border-line p-3 text-sm">
      <button
        type="button"
        disabled
        className="rounded-lg border border-line bg-white px-3 py-1.5 opacity-60"
      >
        Upload {what}
      </button>
      <span className="ml-3 opacity-70">
        Uploading works in the real admin, not in this prototype.
      </span>
    </div>
  );
}

// The form for one block. Each block type has its own few fields.
export function BlockEditor({
  block,
  onChange,
}: {
  block: Block;
  onChange: (next: Block) => void;
}) {
  switch (block.type) {
    case "text":
      return (
        <div className="space-y-3">
          <Field
            title="Heading (optional)"
            value={block.heading ?? ""}
            onChange={(heading) => onChange({ ...block, heading })}
          />
          <Field
            title="Text"
            rows={8}
            value={block.body}
            onChange={(body) => onChange({ ...block, body })}
          />
        </div>
      );
    case "list":
      return (
        <div className="space-y-3">
          <Field
            title="Heading (optional)"
            value={block.heading ?? ""}
            onChange={(heading) => onChange({ ...block, heading })}
          />
          <Field
            title="Items, one per line"
            rows={6}
            value={block.items.join("\n")}
            onChange={(v) => onChange({ ...block, items: lines(v) })}
          />
        </div>
      );
    case "video":
      return (
        <div className="space-y-3">
          <Field
            title="Title"
            value={block.title}
            onChange={(title) => onChange({ ...block, title })}
          />
          <Upload what="video" />
          <Field
            title="Script or transcript (optional)"
            rows={6}
            value={block.transcript ?? ""}
            onChange={(transcript) => onChange({ ...block, transcript })}
          />
        </div>
      );
    case "audio":
      return (
        <div className="space-y-3">
          <Field
            title="Title"
            value={block.title}
            onChange={(title) => onChange({ ...block, title })}
          />
          <Upload what="audio" />
          <Field
            title="Script or transcript (optional)"
            rows={6}
            value={block.transcript ?? ""}
            onChange={(transcript) => onChange({ ...block, transcript })}
          />
        </div>
      );
    case "image":
      return (
        <div className="space-y-3">
          <label className={label}>
            Image from the media library
            <select
              value={block.src}
              onChange={(e) => onChange({ ...block, src: e.target.value })}
              className={`${input} mt-1 font-normal`}
            >
              {mediaFiles.map((f) => (
                <option key={f} value={f}>
                  {f.split("/").pop()}
                </option>
              ))}
            </select>
          </label>
          <Field
            title="Description for screen readers"
            value={block.alt}
            onChange={(alt) => onChange({ ...block, alt })}
          />
        </div>
      );
    case "needs":
      return (
        <Field
          title="What the user needs, one per line"
          rows={5}
          value={block.items.join("\n")}
          onChange={(v) => onChange({ ...block, items: lines(v) })}
        />
      );
    case "practice":
      return (
        <Field
          title="Practice title or instruction"
          value={block.title}
          onChange={(title) => onChange({ ...block, title })}
        />
      );
    case "tool":
      return (
        <label className={label}>
          Which tool
          <select
            value={block.tool}
            onChange={(e) =>
              onChange({ ...block, tool: e.target.value as typeof block.tool })
            }
            className={`${input} mt-1 font-normal`}
          >
            {toolOptions.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </label>
      );
    case "reflection":
      return (
        <Field
          title="Questions, one per line"
          rows={5}
          value={block.questions.join("\n")}
          onChange={(v) => onChange({ ...block, questions: lines(v) })}
        />
      );
    case "download":
      return (
        <div className="space-y-3">
          <Field
            title="Title"
            value={block.title}
            onChange={(title) => onChange({ ...block, title })}
          />
          <Upload what="PDF" />
        </div>
      );
    case "homework":
      return (
        <Field
          title="Homework text"
          rows={6}
          value={block.body}
          onChange={(body) => onChange({ ...block, body })}
        />
      );
    case "link":
      return (
        <div className="space-y-3">
          <Field
            title="Link text"
            value={block.label}
            onChange={(l) => onChange({ ...block, label: l })}
          />
          <Field
            title="Goes to (page address)"
            value={block.href}
            onChange={(href) => onChange({ ...block, href })}
          />
        </div>
      );
  }
}
