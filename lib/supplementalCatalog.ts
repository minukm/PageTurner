import catalogData from "@/data/supplementalCatalog.json";
import { normalizeSearchTypos, withoutStopWords } from "./searchQuery";
import type { BookRecord } from "./types";

export interface SupplementalEntry {
  id: string;
  title: string;
  subtitle?: string;
  authors: string[];
  publishYear?: number;
  pageCount?: number;
  coverUrl?: string;
  isbn13?: string;
  categories?: string[];
  searchAliases?: string[];
  whyReadThis?: string;
  description?: string;
}

export const supplementalCatalog = catalogData as SupplementalEntry[];

function normalizeForMatch(text: string): string {
  return withoutStopWords(normalizeSearchTypos(text)).toLowerCase();
}

export function supplementalToBookRecord(entry: SupplementalEntry): BookRecord {
  const fullTitle = entry.subtitle
    ? `${entry.title}: ${entry.subtitle}`
    : entry.title;

  return {
    workKey: `supplemental:${entry.id}`,
    title: fullTitle,
    authors: entry.authors,
    firstPublishYear: entry.publishYear,
    pageCount: entry.pageCount,
    coverUrl: entry.coverUrl,
    subjects: entry.categories,
    source: "supplemental",
    description: entry.description,
    isbn13: entry.isbn13,
  };
}

function entrySearchBlob(entry: SupplementalEntry): string {
  const parts = [
    entry.title,
    entry.subtitle,
    entry.authors.join(" "),
    ...(entry.searchAliases ?? []),
    ...(entry.categories ?? []),
  ];
  return normalizeForMatch(parts.join(" "));
}

export function searchSupplementalCatalog(query: string): BookRecord[] {
  const q = normalizeForMatch(query);
  if (!q) return [];

  const tokens = q.split(/\s+/).filter((t) => t.length > 1);
  const matched: SupplementalEntry[] = [];

  for (const entry of supplementalCatalog) {
    const blob = entrySearchBlob(entry);
    const hit =
      blob.includes(q) ||
      tokens.every((t) => blob.includes(t)) ||
      (tokens.length >= 2 &&
        tokens.filter((t) => blob.includes(t)).length >= Math.min(2, tokens.length));
    if (hit) matched.push(entry);
  }

  return matched.map(supplementalToBookRecord);
}

export function getSupplementalEntry(
  workKey: string
): SupplementalEntry | undefined {
  const id = workKey.replace(/^supplemental:/, "");
  return supplementalCatalog.find((e) => e.id === id);
}

export function getSupplementalWhyNote(workKey: string): string | undefined {
  return getSupplementalEntry(workKey)?.whyReadThis;
}