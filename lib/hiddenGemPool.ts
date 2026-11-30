import curatedPicksData from "@/data/curatedPicks.json";
import {
  applyDiscoveryLens,
  applyHighlyRatedFilter,
  applyQuickReadsFilter,
  compareByPopularity,
  dedupeBooks,
  inferBadges,
} from "./discovery";
import type { BookRecord, CuratedPick } from "./types";

const curatedHiddenGems = (): BookRecord[] =>
  (curatedPicksData as CuratedPick[])
    .filter((p) => p.category === "hiddenGem")
    .map((pick) => ({
      workKey: pick.workKey ?? `/works/unknown-${pick.id}`,
      title: pick.title,
      authors: [pick.author],
      firstPublishYear: pick.firstPublishYear,
      pageCount: pick.pageCount,
      coverId: pick.coverId,
    }));

/** Softer than applyDiscoveryLens("hiddenGems") for when OL rating fields are sparse. */
export function looseHiddenGemCandidates(books: BookRecord[]): BookRecord[] {
  return books.filter((b) => {
    if (inferBadges(b).includes("hiddenGem")) return true;
    const avg = b.ratingsAverage ?? 0;
    const count = b.ratingsCount ?? 0;
    const editions = b.editionCount ?? 999;
    return avg >= 3.5 && count >= 5 && editions <= 25;
  });
}

function applyToggles(
  books: BookRecord[],
  quickReadsOnly?: boolean,
  highlyRatedOnly?: boolean
): BookRecord[] {
  let result = books;
  if (quickReadsOnly) {
    result = applyQuickReadsFilter(result);
  }
  if (highlyRatedOnly) {
    result = applyHighlyRatedFilter(result);
  }
  return result;
}

/**
 * Build a hidden-gem pool, honoring toggles when possible and relaxing when empty.
 */
export function buildHiddenGemPool(
  fromOpenLibrary: BookRecord[],
  options: { quickReadsOnly?: boolean; highlyRatedOnly?: boolean; limit?: number }
): BookRecord[] {
  const limit = Math.max(12, options.limit ?? 24);

  const strict = applyDiscoveryLens(fromOpenLibrary, "hiddenGems");
  const loose = looseHiddenGemCandidates(fromOpenLibrary);
  let base = dedupeBooks([
    ...curatedHiddenGems(),
    ...strict,
    ...loose,
    ...fromOpenLibrary.slice(0, 40),
  ]);

  let pool = applyToggles(base, options.quickReadsOnly, options.highlyRatedOnly);

  if (pool.length === 0 && (options.quickReadsOnly || options.highlyRatedOnly)) {
    pool = applyToggles(base, false, options.highlyRatedOnly);
  }
  if (pool.length === 0 && options.highlyRatedOnly) {
    pool = applyToggles(base, false, false);
  }
  if (pool.length === 0) {
    pool = dedupeBooks([...curatedHiddenGems(), ...loose, ...fromOpenLibrary]);
  }

  pool.sort(compareByPopularity);
  return pool.slice(0, limit);
}