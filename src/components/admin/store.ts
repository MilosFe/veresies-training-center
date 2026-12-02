// The admin prototype's working copy. It starts from the real content, lives
// in this browser's localStorage, and never changes the public site. The real
// admin will read and write a database instead of this file.
import { useSyncExternalStore } from "react";
import type { Block, ToolId } from "@/content/types";

export type AdminStep = {
  id: string;
  title: string;
  tagline: string;
  summary: string;
  blocks: Block[];
};

export type AdminProduct = {
  id: string;
  kind: "training" | "program" | "practice";
  title: string;
  intro: string;
  level: number | null;
  mandatory: boolean;
  status: "published" | "coming-soon" | "draft";
  /** Price in euro; null while not set. */
  price: number | null;
  freeSteps: number;
  unlockEveryDays: number;
  accessMonths: number;
  durationLabel: string;
  steps: AdminStep[];
};

const KEY = "vtc.admin.v1";
let seed: AdminProduct[] = [];
let cache: AdminProduct[] | null = null;
const listeners = new Set<() => void>();

export function setSeed(products: AdminProduct[]) {
  seed = products;
}

function read(): AdminProduct[] {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as AdminProduct[]) : seed;
  } catch {
    cache = seed;
  }
  return cache;
}

export function writeProducts(next: AdminProduct[]) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: changes then last until reload.
  }
  listeners.forEach((l) => l());
}

export function resetProducts() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Nothing stored.
  }
  cache = seed;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useProducts(serverSeed: AdminProduct[]) {
  return useSyncExternalStore(subscribe, read, () => serverSeed);
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export const blockTypes: {
  type: Block["type"];
  label: string;
  hint: string;
}[] = [
  { type: "text", label: "Text", hint: "A heading and paragraphs" },
  { type: "list", label: "List", hint: "Bullet points" },
  { type: "video", label: "Video", hint: "An uploaded video with its script" },
  { type: "audio", label: "Audio", hint: "A guided recording" },
  { type: "image", label: "Image", hint: "A picture from the media library" },
  { type: "needs", label: "You will need", hint: "Materials for the activity" },
  {
    type: "practice",
    label: "Grounding practice",
    hint: "A short practice card",
  },
  {
    type: "tool",
    label: "Interactive tool",
    hint: "Body Scan, Root Map and others",
  },
  {
    type: "reflection",
    label: "Reflection questions",
    hint: "Questions to think about",
  },
  { type: "download", label: "PDF download", hint: "A printable worksheet" },
  {
    type: "homework",
    label: "Homework",
    hint: "The task until the next activity",
  },
  { type: "link", label: "Link", hint: "To a practice or another product" },
];

export const toolOptions: { id: ToolId; title: string }[] = [
  { id: "body-scan", title: "Body Scan" },
  { id: "body-map", title: "Body Map" },
  { id: "context-map", title: "Context Map" },
  { id: "root-map", title: "Root Map" },
  { id: "list-of-changes", title: "My List of Changes" },
  { id: "response-map", title: "Response Map" },
  {
    id: "response-map-reframe",
    title: "Response Map: a different perspective",
  },
];

export function newBlock(type: Block["type"]): Block {
  switch (type) {
    case "text":
      return { type, heading: "", body: "" };
    case "list":
      return { type, heading: "", items: [] };
    case "video":
      return { type, title: "", ready: false, transcript: "" };
    case "audio":
      return { type, title: "", transcript: "" };
    case "image":
      return {
        type,
        src: "/images/stress-reset/body-figure.png",
        alt: "",
        width: 175,
        height: 351,
      };
    case "needs":
      return { type, items: [] };
    case "practice":
      return { type, title: "" };
    case "tool":
      return { type, tool: "body-scan" };
    case "reflection":
      return { type, questions: [] };
    case "download":
      return { type, title: "" };
    case "homework":
      return { type, body: "" };
    case "link":
      return { type, label: "", href: "/practices" };
  }
}

export function blockSummary(b: Block): string {
  switch (b.type) {
    case "text":
      return b.heading || b.body.slice(0, 80);
    case "list":
      return b.heading || b.items[0] || "";
    case "video":
    case "audio":
    case "practice":
    case "download":
      return b.title;
    case "image":
      return b.alt || b.src;
    case "needs":
      return b.items.join(", ");
    case "tool":
      return toolOptions.find((t) => t.id === b.tool)?.title ?? b.tool;
    case "reflection":
      return b.questions[0] ?? "";
    case "homework":
      return b.body.slice(0, 80);
    case "link":
      return b.label;
  }
}

// Sample people for the Users screen. Invented, not real accounts.
export const sampleUsers = [
  {
    name: "Sample User A",
    email: "user.a@example.com",
    joined: "12 Nov 2026",
    purchases: ["Stress Reset"],
    progress: "6 of 15",
  },
  {
    name: "Sample User B",
    email: "user.b@example.com",
    joined: "18 Nov 2026",
    purchases: ["Stress Reset"],
    progress: "2 of 15",
  },
  {
    name: "Sample User C",
    email: "user.c@example.com",
    joined: "21 Nov 2026",
    purchases: [],
    progress: "Free activity only",
  },
  {
    name: "Sample User D",
    email: "user.d@example.com",
    joined: "27 Nov 2026",
    purchases: ["Stress Reset"],
    progress: "15 of 15",
  },
];

export const mediaFiles = [
  "/images/logo.png",
  "/images/welcome.jpg",
  "/images/explore-trainings.jpg",
  "/images/explore-programs.jpg",
  "/images/explore-practices.jpg",
  "/images/about.jpg",
  "/images/stress-reset/body-figure.png",
  "/images/stress-reset/wallpaper-night.jpg",
  "/images/stress-reset/wallpaper-dawn.jpg",
];
