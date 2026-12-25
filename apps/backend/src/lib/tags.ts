/** Stored tags come from several sources ("#SaaS", "saas "). Compare and return them in one form. */
export function normalizeTag(raw: string): string {
  return raw.trim().replace(/^#+/, "").toLowerCase();
}

export function normalizeTags(raw: string[] | null | undefined): string[] {
  return [...new Set((raw ?? []).map(normalizeTag).filter(Boolean))];
}

/** Every stored spelling that should match a tag filter. */
export function tagVariants(raw: string): string[] {
  const tag = normalizeTag(raw);
  return [tag, `#${tag}`];
}
