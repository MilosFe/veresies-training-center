"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { BlockView } from "@/components/BlockView";
import { btn, btnQuiet, input } from "@/components/ui";
import type { Block } from "@/content/types";
import { BlockEditor } from "./BlockEditor";
import {
  blockSummary,
  blockTypes,
  mediaFiles,
  newBlock,
  resetProducts,
  sampleUsers,
  setSeed,
  toolOptions,
  uid,
  useProducts,
  writeProducts,
  type AdminProduct,
  type AdminStep,
} from "./store";

type View =
  | { name: "dashboard" }
  | { name: "products" }
  | { name: "product"; id: string }
  | { name: "step"; id: string; stepId: string }
  | { name: "media" }
  | { name: "users" }
  | { name: "pages" };

const kindLabel = {
  training: "Training",
  program: "Focused Program",
  practice: "Practice",
} as const;

const statusLabel = {
  published: "Published",
  "coming-soon": "Coming soon",
  draft: "Draft",
} as const;

const statusTone = {
  published: "bg-level-3 text-white",
  "coming-soon": "bg-level-4 text-white",
  draft: "bg-line text-ink",
} as const;

const card = "rounded-2xl border border-line bg-white p-5";
const label = "block text-sm font-semibold";
const small =
  "rounded-lg border border-line bg-white px-2 py-1 text-xs hover:border-teal disabled:opacity-30";

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** A button that asks once more before it deletes. */
function DeleteButton({
  onDelete,
  what,
}: {
  onDelete: () => void;
  what: string;
}) {
  const [sure, setSure] = useState(false);
  return sure ? (
    <span className="inline-flex items-center gap-2 text-xs">
      Delete {what}?
      <button
        type="button"
        className={`${small} border-alert text-alert`}
        onClick={onDelete}
      >
        Yes, delete
      </button>
      <button type="button" className={small} onClick={() => setSure(false)}>
        Keep
      </button>
    </span>
  ) : (
    <button type="button" className={small} onClick={() => setSure(true)}>
      Delete
    </button>
  );
}

export function AdminApp({ seed }: { seed: AdminProduct[] }) {
  setSeed(seed);
  const products = useProducts(seed);
  const [view, setView] = useState<View>({ name: "dashboard" });

  // Start each screen at the top.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  const update = (id: string, patch: Partial<AdminProduct>) =>
    writeProducts(products.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  const menu: { view: View; title: string }[] = [
    { view: { name: "dashboard" }, title: "Overview" },
    { view: { name: "products" }, title: "Products" },
    { view: { name: "media" }, title: "Media" },
    { view: { name: "users" }, title: "Users" },
    { view: { name: "pages" }, title: "Site pages" },
  ];
  const section =
    view.name === "product" || view.name === "step" ? "products" : view.name;

  const product =
    view.name === "product" || view.name === "step"
      ? products.find((p) => p.id === view.id)
      : undefined;
  const step =
    view.name === "step"
      ? product?.steps.find((s) => s.id === view.stepId)
      : undefined;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <p className="rounded-xl bg-level-4/25 px-4 py-2 text-sm">
        <strong>Admin prototype.</strong> This shows how the admin panel will
        look and work. Changes are kept in this browser only and do not change
        the site.
      </p>

      <div className="mt-6 grid gap-6 md:grid-cols-[12rem_1fr]">
        <nav
          aria-label="Admin sections"
          className="flex gap-2 overflow-x-auto md:flex-col"
        >
          {menu.map((m) => (
            <button
              key={m.title}
              type="button"
              aria-current={section === m.view.name ? "page" : undefined}
              onClick={() => setView(m.view)}
              className={`shrink-0 rounded-xl px-4 py-2 text-left text-sm font-semibold ${
                section === m.view.name
                  ? "bg-teal text-cream"
                  : "bg-white text-ink hover:bg-sand"
              }`}
            >
              {m.title}
            </button>
          ))}
        </nav>

        <div className="min-w-0">
          {view.name === "dashboard" && (
            <Dashboard products={products} go={setView} />
          )}
          {view.name === "products" && (
            <Products products={products} go={setView} />
          )}
          {view.name === "product" &&
            (product ? (
              <ProductEditor
                product={product}
                update={(patch) => update(product.id, patch)}
                remove={() => {
                  writeProducts(products.filter((p) => p.id !== product.id));
                  setView({ name: "products" });
                }}
                go={setView}
              />
            ) : (
              <p>This product no longer exists.</p>
            ))}
          {view.name === "step" &&
            (product && step ? (
              <StepEditor
                product={product}
                step={step}
                update={(patch) =>
                  update(product.id, {
                    steps: product.steps.map((s) =>
                      s.id === step.id ? { ...s, ...patch } : s,
                    ),
                  })
                }
                back={() => setView({ name: "product", id: product.id })}
              />
            ) : (
              <p>This activity no longer exists.</p>
            ))}
          {view.name === "media" && <Media />}
          {view.name === "users" && <Users />}
          {view.name === "pages" && <Pages />}
        </div>
      </div>
    </div>
  );
}

function Dashboard({
  products,
  go,
}: {
  products: AdminProduct[];
  go: (v: View) => void;
}) {
  const count = (kind: AdminProduct["kind"]) =>
    products.filter((p) => p.kind === kind).length;
  const stats = [
    { n: count("training"), t: "Trainings" },
    { n: count("program"), t: "Focused Programs" },
    { n: count("practice"), t: "Practices" },
    {
      n: products.filter((p) => p.status === "published").length,
      t: "Published",
    },
    { n: products.reduce((a, p) => a + p.steps.length, 0), t: "Activities" },
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-4xl">Overview</h1>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {stats.map((s) => (
          <li key={s.t} className={card}>
            <p className="font-serif text-4xl text-teal">{s.n}</p>
            <p className="text-sm">{s.t}</p>
          </li>
        ))}
      </ul>
      <div className={card}>
        <h2 className="text-2xl">Where to start</h2>
        <p className="mt-2 text-sm">
          Open Products to edit a training, set its price and pace, and change
          the content of each activity block by block.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            className={btn}
            onClick={() => go({ name: "products" })}
          >
            Go to products
          </button>
          <button type="button" className={btnQuiet} onClick={resetProducts}>
            Reset the prototype to the original content
          </button>
        </div>
      </div>
    </div>
  );
}

function Products({
  products,
  go,
}: {
  products: AdminProduct[];
  go: (v: View) => void;
}) {
  const [filter, setFilter] = useState<"all" | AdminProduct["kind"]>("all");
  const shown = products.filter((p) => filter === "all" || p.kind === filter);

  const create = (kind: AdminProduct["kind"]) => {
    const p: AdminProduct = {
      id: uid(),
      kind,
      title: `New ${kindLabel[kind].toLowerCase()}`,
      intro: "",
      level: kind === "training" ? 1 : null,
      mandatory: false,
      status: "draft",
      price: null,
      freeSteps: kind === "training" ? 1 : 0,
      unlockEveryDays: kind === "practice" ? 0 : 3,
      accessMonths: 6,
      durationLabel: "",
      steps: [],
    };
    writeProducts([p, ...products]);
    go({ name: "product", id: p.id });
  };

  return (
    <div className="space-y-5">
      <h1 className="text-4xl">Products</h1>
      <div className="flex flex-wrap items-center gap-2">
        {(["all", "training", "program", "practice"] as const).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-3 py-1.5 text-sm ${
              filter === f
                ? "border-teal bg-teal text-cream"
                : "border-line bg-white"
            }`}
          >
            {f === "all" ? "All" : `${kindLabel[f]}s`}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold">Add new:</span>
        {(["training", "program", "practice"] as const).map((k) => (
          <button
            key={k}
            type="button"
            className={btnQuiet}
            onClick={() => create(k)}
          >
            {kindLabel[k]}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-sand text-xs uppercase tracking-wide">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Level</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Activities</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id} className="border-t border-line">
                <td className="px-4 py-3 font-semibold">
                  {p.title}
                  {p.mandatory && (
                    <span className="ml-2 rounded bg-alert px-1.5 py-0.5 text-[0.6rem] text-white">
                      MANDATORY
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">{kindLabel[p.kind]}</td>
                <td className="px-4 py-3">{p.level ?? "–"}</td>
                <td className="px-4 py-3">
                  {p.price === null ? "Not set" : `€${p.price}`}
                </td>
                <td className="px-4 py-3">{p.steps.length}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs ${statusTone[p.status]}`}
                  >
                    {statusLabel[p.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    className="text-teal underline"
                    onClick={() => go({ name: "product", id: p.id })}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ProductEditor({
  product,
  update,
  remove,
  go,
}: {
  product: AdminProduct;
  update: (patch: Partial<AdminProduct>) => void;
  remove: () => void;
  go: (v: View) => void;
}) {
  const num = (v: string) => (v === "" ? 0 : Math.max(0, Number(v)));
  const setSteps = (steps: AdminStep[]) => update({ steps });

  return (
    <div className="space-y-6">
      <button
        type="button"
        className="text-sm text-teal underline"
        onClick={() => go({ name: "products" })}
      >
        All products
      </button>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl">{product.title || "Untitled"}</h1>
        <div className="flex items-center gap-2 text-sm">
          <span className="rounded-full border border-line bg-white px-1 py-1">
            <span className="rounded-full bg-teal px-2.5 py-1 text-xs text-cream">
              EN
            </span>
            <span
              className="px-2.5 py-1 text-xs opacity-50"
              title="Greek editing comes with the real admin"
            >
              EL
            </span>
          </span>
          <label className="flex items-center gap-2">
            Status
            <select
              value={product.status}
              onChange={(e) =>
                update({ status: e.target.value as AdminProduct["status"] })
              }
              className="rounded-xl border border-line bg-white px-3 py-2"
            >
              <option value="draft">Draft</option>
              <option value="coming-soon">Coming soon</option>
              <option value="published">Published</option>
            </select>
          </label>
        </div>
      </div>

      <section className={`${card} space-y-4`}>
        <h2 className="text-2xl">Details</h2>
        <label className={label}>
          Title
          <input
            value={product.title}
            onChange={(e) => update({ title: e.target.value })}
            className={`${input} mt-1 font-normal`}
          />
        </label>
        <label className={label}>
          Introduction shown on the product page
          <textarea
            value={product.intro}
            rows={4}
            onChange={(e) => update({ intro: e.target.value })}
            className={`${input} mt-1 font-normal`}
          />
        </label>
        <p className="text-sm">
          Type: <strong>{kindLabel[product.kind]}</strong>
        </p>
        {product.kind === "training" && (
          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-2 text-sm font-semibold">
              Pyramid level
              <select
                value={product.level ?? 1}
                onChange={(e) => update({ level: Number(e.target.value) })}
                className="rounded-xl border border-line bg-white px-3 py-2 font-normal"
              >
                {[1, 2, 3, 4, 5].map((l) => (
                  <option key={l} value={l}>
                    {l}
                    {l === 1 ? " (bottom)" : l === 5 ? " (top)" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={product.mandatory}
                onChange={(e) => update({ mandatory: e.target.checked })}
              />
              Mandatory
            </label>
          </div>
        )}
      </section>

      <section className={`${card} space-y-4`}>
        <h2 className="text-2xl">Price and pace</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className={label}>
            Price in euro
            <input
              type="number"
              min={0}
              placeholder="Not set"
              value={product.price ?? ""}
              onChange={(e) =>
                update({
                  price:
                    e.target.value === ""
                      ? null
                      : Math.max(0, Number(e.target.value)),
                })
              }
              className={`${input} mt-1 font-normal`}
            />
          </label>
          <label className={label}>
            Free activities
            <input
              type="number"
              min={0}
              value={product.freeSteps}
              onChange={(e) => update({ freeSteps: num(e.target.value) })}
              className={`${input} mt-1 font-normal`}
            />
          </label>
          <label className={label}>
            Days between activities
            <input
              type="number"
              min={0}
              value={product.unlockEveryDays}
              onChange={(e) => update({ unlockEveryDays: num(e.target.value) })}
              className={`${input} mt-1 font-normal`}
            />
          </label>
          <label className={label}>
            Access in months
            <input
              type="number"
              min={0}
              value={product.accessMonths}
              onChange={(e) => update({ accessMonths: num(e.target.value) })}
              className={`${input} mt-1 font-normal`}
            />
          </label>
        </div>
        <label className={label}>
          Length shown to users, for example “6 weeks” or “1 week / 3 sessions”
          <input
            value={product.durationLabel}
            onChange={(e) => update({ durationLabel: e.target.value })}
            className={`${input} mt-1 font-normal`}
          />
        </label>
        {product.steps.length > 0 && product.unlockEveryDays > 0 && (
          <p className="text-sm opacity-70">
            With these settings the last activity opens on day{" "}
            {(product.steps.length - 1) * product.unlockEveryDays}.
          </p>
        )}
      </section>

      <section className={`${card} space-y-4`}>
        <h2 className="text-2xl">Activities ({product.steps.length})</h2>
        {product.steps.length === 0 && (
          <p className="text-sm opacity-70">No activities yet.</p>
        )}
        <ol className="space-y-2">
          {product.steps.map((s, i) => (
            <li
              key={s.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-3"
            >
              <span className="w-6 text-center font-serif text-xl text-teal">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <strong>{s.title || "Untitled activity"}</strong>
                <span className="block text-xs opacity-70">
                  {s.blocks.length} blocks
                  {i < product.freeSteps ? " · free" : ""}
                </span>
              </span>
              <span className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  className={small}
                  disabled={i === 0}
                  aria-label={`Move ${s.title} up`}
                  onClick={() => setSteps(move(product.steps, i, i - 1))}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className={small}
                  disabled={i === product.steps.length - 1}
                  aria-label={`Move ${s.title} down`}
                  onClick={() => setSteps(move(product.steps, i, i + 1))}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className={`${small} border-teal text-teal`}
                  onClick={() =>
                    go({ name: "step", id: product.id, stepId: s.id })
                  }
                >
                  Edit content
                </button>
                <DeleteButton
                  what="this activity"
                  onDelete={() =>
                    setSteps(product.steps.filter((x) => x.id !== s.id))
                  }
                />
              </span>
            </li>
          ))}
        </ol>
        <button
          type="button"
          className={btnQuiet}
          onClick={() => {
            const s: AdminStep = {
              id: uid(),
              title: "New activity",
              tagline: "",
              summary: "",
              blocks: [],
            };
            setSteps([...product.steps, s]);
            go({ name: "step", id: product.id, stepId: s.id });
          }}
        >
          Add activity
        </button>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm opacity-70">Changes are saved as you type.</p>
        <DeleteButton what="this product" onDelete={remove} />
      </div>
    </div>
  );
}

function PreviewBlock({ block }: { block: Block }) {
  // The tools need a logged-in user, so the preview shows a stand-in for them.
  if (block.type === "tool") {
    return (
      <div className="rounded-2xl border-2 border-dashed border-teal p-4 text-sm">
        Interactive tool:{" "}
        <strong>{toolOptions.find((t) => t.id === block.tool)?.title}</strong>
      </div>
    );
  }
  return <BlockView block={block} />;
}

function StepEditor({
  product,
  step,
  update,
  back,
}: {
  product: AdminProduct;
  step: AdminStep;
  update: (patch: Partial<AdminStep>) => void;
  back: () => void;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [adding, setAdding] = useState<Block["type"]>("text");
  const [preview, setPreview] = useState(false);
  const setBlocks = (blocks: Block[]) => update({ blocks });
  const number = product.steps.findIndex((s) => s.id === step.id) + 1;
  const typeLabel = (t: Block["type"]) =>
    blockTypes.find((b) => b.type === t)?.label ?? t;

  return (
    <div className="space-y-6">
      <button
        type="button"
        className="text-sm text-teal underline"
        onClick={back}
      >
        {product.title}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl">
          Activity {number}: {step.title || "Untitled"}
        </h1>
        <button
          type="button"
          className={btnQuiet}
          aria-pressed={preview}
          onClick={() => setPreview(!preview)}
        >
          {preview ? "Hide preview" : "Preview as the user sees it"}
        </button>
      </div>

      <div className={preview ? "grid gap-6 xl:grid-cols-2" : ""}>
        <div className="space-y-6">
          <section className={`${card} space-y-4`}>
            <h2 className="text-2xl">Activity details</h2>
            <label className={label}>
              Title
              <input
                value={step.title}
                onChange={(e) => update({ title: e.target.value })}
                className={`${input} mt-1 font-normal`}
              />
            </label>
            <label className={label}>
              One-line tagline
              <input
                value={step.tagline}
                onChange={(e) => update({ tagline: e.target.value })}
                className={`${input} mt-1 font-normal`}
              />
            </label>
            <label className={label}>
              Summary shown in the activity list
              <textarea
                value={step.summary}
                rows={2}
                onChange={(e) => update({ summary: e.target.value })}
                className={`${input} mt-1 font-normal`}
              />
            </label>
          </section>

          <section className={`${card} space-y-4`}>
            <h2 className="text-2xl">Blocks ({step.blocks.length})</h2>
            <p className="text-sm opacity-70">
              The user sees the blocks from top to bottom. Use the arrows to
              change the order.
            </p>
            <ol className="space-y-2">
              {step.blocks.map((b, i) => (
                <li key={i} className="rounded-xl border border-line">
                  <div className="flex flex-wrap items-center gap-3 p-3">
                    <span className="rounded-full bg-sand px-2.5 py-1 text-xs font-semibold">
                      {typeLabel(b.type)}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {blockSummary(b) || "Empty"}
                    </span>
                    <span className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        className={small}
                        disabled={i === 0}
                        aria-label={`Move block ${i + 1} up`}
                        onClick={() => {
                          setBlocks(move(step.blocks, i, i - 1));
                          setOpen(null);
                        }}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className={small}
                        disabled={i === step.blocks.length - 1}
                        aria-label={`Move block ${i + 1} down`}
                        onClick={() => {
                          setBlocks(move(step.blocks, i, i + 1));
                          setOpen(null);
                        }}
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className={`${small} border-teal text-teal`}
                        aria-expanded={open === i}
                        onClick={() => setOpen(open === i ? null : i)}
                      >
                        {open === i ? "Close" : "Edit"}
                      </button>
                      <DeleteButton
                        what="this block"
                        onDelete={() => {
                          setBlocks(step.blocks.filter((_, x) => x !== i));
                          setOpen(null);
                        }}
                      />
                    </span>
                  </div>
                  {open === i && (
                    <div className="border-t border-line bg-cream p-4">
                      <BlockEditor
                        block={b}
                        onChange={(next) =>
                          setBlocks(
                            step.blocks.map((x, k) => (k === i ? next : x)),
                          )
                        }
                      />
                    </div>
                  )}
                </li>
              ))}
            </ol>

            <div className="flex flex-wrap items-end gap-3 rounded-xl bg-sand p-3">
              <label className={label}>
                Add a block
                <select
                  value={adding}
                  onChange={(e) => setAdding(e.target.value as Block["type"])}
                  className={`${input} mt-1 font-normal`}
                >
                  {blockTypes.map((t) => (
                    <option key={t.type} value={t.type}>
                      {t.label}: {t.hint}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className={btn}
                onClick={() => {
                  setBlocks([...step.blocks, newBlock(adding)]);
                  setOpen(step.blocks.length);
                }}
              >
                Add
              </button>
            </div>
          </section>
        </div>

        {preview && (
          <section
            aria-label="Preview"
            className="rounded-2xl border border-teal bg-cream p-5"
          >
            <p className="text-xs uppercase tracking-widest text-teal">
              Preview · Activity {number}
            </p>
            <h2 className="text-4xl">{step.title}</h2>
            <p className="mt-1">{step.tagline}</p>
            <div className="mt-6 space-y-8">
              {step.blocks.map((b, i) => (
                <PreviewBlock key={i} block={b} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function Media() {
  return (
    <div className="space-y-5">
      <h1 className="text-4xl">Media</h1>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <button type="button" disabled className={`${btn} opacity-50`}>
          Upload files
        </button>
        <span className="opacity-70">
          Videos, audio, images and PDFs are uploaded here once and reused in
          blocks. Uploading works in the real admin.
        </span>
      </div>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {mediaFiles.map((f) => (
          <li key={f} className={`${card} p-3`}>
            <div className="relative aspect-square overflow-hidden rounded-xl bg-sand">
              <Image
                src={f}
                alt=""
                fill
                sizes="240px"
                className="object-contain"
              />
            </div>
            <p className="mt-2 truncate text-xs">{f.split("/").pop()}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Users() {
  return (
    <div className="space-y-5">
      <h1 className="text-4xl">Users</h1>
      <p className="text-sm opacity-70">
        Sample people, not real accounts. Staff see accounts and purchases here,
        never a user’s personal entries.
      </p>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-sand text-xs uppercase tracking-wide">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Purchases</th>
              <th className="px-4 py-3">Progress</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {sampleUsers.map((u) => (
              <tr key={u.email} className="border-t border-line">
                <td className="px-4 py-3 font-semibold">{u.name}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3">{u.joined}</td>
                <td className="px-4 py-3">
                  {u.purchases.join(", ") || "None"}
                </td>
                <td className="px-4 py-3">{u.progress}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    disabled
                    className={small}
                    title="Works in the real admin"
                  >
                    Grant access
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Pages() {
  const pages = [
    {
      title: "Home",
      fields:
        "Welcome heading, intro text, welcome video, the three Explore cards",
    },
    { title: "About", fields: "The About text and the main image" },
    { title: "Team", fields: "Each person’s name, role and photo" },
    { title: "Practices", fields: "The practice categories and their order" },
    { title: "Footer", fields: "Contact details" },
  ];
  return (
    <div className="space-y-5">
      <h1 className="text-4xl">Site pages</h1>
      <p className="text-sm opacity-70">
        The texts and images of the fixed pages. Editing them works in the real
        admin; this screen shows what will be editable.
      </p>
      <ul className="space-y-3">
        {pages.map((p) => (
          <li
            key={p.title}
            className={`${card} flex flex-wrap items-center justify-between gap-3`}
          >
            <span>
              <strong>{p.title}</strong>
              <span className="block text-sm opacity-70">{p.fields}</span>
            </span>
            <button type="button" disabled className={small}>
              Edit
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
