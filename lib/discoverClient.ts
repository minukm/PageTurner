import { fetchNewReleases as fetchNewReleasesFeed } from "./federatedSearch";
import {
  fetchWorkDetails,
  searchBooks,
  searchByMood,
  searchByMoods,
  searchHiddenGems,
} from "./openLibrary";
import { searchHintForQuery } from "./searchQuery";
import type { BookRecord, DiscoveryLens, MoodId, SearchOptions } from "./types";

export interface SearchFetchResult {
  books: BookRecord[];
  filteredOut?: boolean;
  resolvedQuery?: string;
  hint?: string;
  sourcesUsed?: string[];
}

interface FetchParams {
  lens: DiscoveryLens;
  quickReads: boolean;
  highlyRated: boolean;
}

function toSearchOptions(opts: FetchParams, limit?: number): SearchOptions {
  const lens = opts.lens === "newThisWeek" ? "all" : opts.lens;
  return {
    lens,
    quickReadsOnly: opts.quickReads,
    highlyRatedOnly: opts.highlyRated,
    limit,
  };
}

/** Runs in the browser — required for GitHub Pages (no server). */
export async function fetchSearch(
  query: string,
  opts: FetchParams
): Promise<SearchFetchResult> {
  const result = await searchBooks(query, {
    ...toSearchOptions(opts, 24),
    applyDiscoveryLens: false,
  });
  return {
    books: result.books ?? [],
    filteredOut: result.filteredOut,
    resolvedQuery: result.resolvedQuery,
    hint: searchHintForQuery(query),
    sourcesUsed: result.sourcesUsed,
  };
}

export async function fetchMoods(
  moodIds: MoodId[],
  opts: FetchParams
): Promise<BookRecord[]> {
  if (moodIds.length === 0) return [];
  const options = toSearchOptions(opts, 32);
  const result =
    moodIds.length === 1
      ? await searchByMood(moodIds[0], options)
      : await searchByMoods(moodIds, options);
  return result.books ?? [];
}

export async function fetchNewReleases(limit = 24): Promise<BookRecord[]> {
  return fetchNewReleasesFeed(limit);
}

export async function fetchSurprise(opts: FetchParams): Promise<BookRecord[]> {
  const result = await searchHiddenGems({
    quickReadsOnly: opts.quickReads,
    highlyRatedOnly: opts.highlyRated,
    limit: 32,
  });
  if (result.books.length > 0) {
    const pick = result.books[Math.floor(Math.random() * result.books.length)];
    return [pick];
  }
  return result.books;
}

export async function fetchWorkDetailsClient(workKey: string): Promise<{
  description?: string;
  subjects?: string[];
  title?: string;
}> {
  return fetchWorkDetails(workKey);
}