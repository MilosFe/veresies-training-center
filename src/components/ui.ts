// Shared class names so tools look alike.
export const btn =
  "rounded-xl bg-teal px-5 py-2.5 text-sm font-semibold uppercase tracking-wide text-cream disabled:opacity-40";
export const btnQuiet =
  "rounded-xl border border-line bg-white px-4 py-2 text-sm hover:border-teal";
export const input =
  "block w-full rounded-xl border border-line bg-white px-3 py-2";
export const toolCard = "rounded-2xl border border-teal bg-white p-5";
export const eyebrow = "text-xs uppercase tracking-widest text-teal";

export const formatWhen = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));

export const formatDay = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
