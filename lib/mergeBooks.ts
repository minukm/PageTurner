import { upgradeCoverUrl } from "./coverImage";
import type { BookRecord } from "./types";

function normalizeKey(title: string, author?: string): string {
  return [title, author ?? ""]
    .join("|")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Prefer Open Library, then supplemental (rich copy), then Google. */
const SOURCE_RANK: Record<string, number> = {
  openlibrary: 0,
  supplemental: 1,
  google: 2,
  internetarchive: 3,
};

export function mergeBookResults(lists: BookRecord[][]): BookRecord[] {
  const byKey = new Map<string, BookRecord>();

  for (const list of lists) {
    for (const book of list) {
      const key = normalizeKey(book.title, book.authors[0]);
      const existing = byKey.get(key);
      if (!existing) {
        byKey.set(key, book);
        continue;
      }

      const rankA = SOURCE_RANK[existing.source ?? "openlibrary"] ?? 3;
      const rankB = SOURCE_RANK[book.source ?? "openlibrary"] ?? 3;
      const preferred = rankB < rankA ? book : existing;
      const other = preferred === book ? existing : book;

      const mergedCoverUrl = preferred.coverUrl ?? other.coverUrl;
      byKey.set(key, {
        ...preferred,
        description: preferred.description ?? other.description,
        coverUrl: mergedCoverUrl ? upgradeCoverUrl(mergedCoverUrl) : undefined,
        coverId: preferred.coverId ?? other.coverId,
        ratingsAverage: preferred.ratingsAverage ?? other.ratingsAverage,
        pageCount: preferred.pageCount ?? other.pageCount,
      });
    }
  }

  return [...byKey.values()];
}