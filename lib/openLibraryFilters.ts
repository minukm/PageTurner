import {
  applyDiscoveryLens,
  applyHighlyRatedFilter,
  applyQuickReadsFilter,
  compareByPopularity,
} from "./discovery";
import type { BookRecord, SearchOptions } from "./types";

export function applyPostFilters(
  books: BookRecord[],
  options: SearchOptions
): BookRecord[] {
  let result = books;
  const lens =
    options.lens === "newThisWeek" ? "all" : (options.lens ?? "all");

  if (options.quickReadsOnly) {
    result = applyQuickReadsFilter(result);
  }
  if (options.highlyRatedOnly) {
    result = applyHighlyRatedFilter(result);
  }

  if (options.applyDiscoveryLens !== false) {
    result = applyDiscoveryLens(result, lens);
  }

  if (options.applyDiscoveryLens !== false && lens === "modern") {
    result = [...result].sort(compareByPopularity);
  }

  return result;
}