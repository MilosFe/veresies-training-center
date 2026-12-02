import type { Metadata } from "next";
import { AdminApp } from "@/components/admin/AdminApp";
import type { AdminProduct } from "@/components/admin/store";
import type { Product } from "@/content/types";
import { getFocusedPrograms, getTrainings } from "@/lib/content";

export const metadata: Metadata = { title: "Admin prototype" };

// Turns the site's real content into the admin prototype's starting data.
const toAdmin = (p: Product): AdminProduct => ({
  id: p.slug,
  kind: p.kind,
  title: p.title,
  intro: p.intro ?? "",
  level: p.level ?? null,
  mandatory: p.mandatory ?? false,
  status: p.available ? "published" : "coming-soon",
  price: null,
  freeSteps: p.freeSteps ?? (p.kind === "training" ? 1 : 0),
  unlockEveryDays: p.unlockEveryDays ?? 3,
  accessMonths: p.accessMonths ?? 6,
  durationLabel: p.durationLabel ?? "",
  steps: p.steps.map((s) => ({
    id: `${p.slug}-${s.number}`,
    title: s.title,
    tagline: s.tagline,
    summary: s.summary,
    blocks: s.blocks,
  })),
});

export default async function AdminPage() {
  const seed = [...(await getTrainings()), ...(await getFocusedPrograms())].map(
    toAdmin,
  );
  return <AdminApp seed={seed} />;
}
