const ACRONYMS: Record<string, string> = {
  saas: "SaaS", ai: "AI", api: "API", ux: "UX", ui: "UI", b2b: "B2B", b2c: "B2C", mvp: "MVP",
};

/** "saas-billing" becomes "SaaS billing". Leaves already readable names alone. */
export function categoryLabel(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const words = raw.split("-").map((w) => ACRONYMS[w.toLowerCase()] ?? w);
  const label = words.join(" ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
}

export function shortDate(iso: string): string {
  const d = new Date(iso);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString("en-US", {
    month: "short", day: "numeric", ...(sameYear ? {} : { year: "numeric" }),
  });
}

export function relativeTime(iso: string): string {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return days < 7 ? `${days}d ago` : shortDate(iso);
}

/** Problem categories, in the order they get their colors. */
export const CATEGORIES = [
  "analytics", "automation", "content-creation", "design-tools", "dev-tools",
  "onboarding", "saas-billing", "scheduling", "team-collaboration", "other",
];

/** One of the seven hue classes, always the same one for the same text. */
export function hueClass(seed: string): string {
  const key = seed.toLowerCase();
  const known = CATEGORIES.indexOf(key);
  if (known >= 0) return `hue-${known % 7}`;
  let hash = 2166136261;
  for (const ch of key) hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619) >>> 0;
  return `hue-${(hash >>> 8) % 7}`;
}
