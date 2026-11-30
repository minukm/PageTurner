import {
  buildSearchAttempts,
  normalizeSearchTypos,
  stripLikePrefix,
  withoutStopWords,
} from "./searchQuery";
import { searchGoogleBooks, searchGoogleBooksNewest } from "./googleBooks";
import { searchInternetArchive } from "./internetArchive";
import { mergeBookResults } from "./mergeBooks";
import {
  docsToBooks,
  enrichCoversFromIsbn,
  fetchOpenLibraryByQuery,
} from "./openLibrarySearch";
import {
  supplementalCatalog,
  supplementalToBookRecord,
  searchSupplementalCatalog,
} from "./supplementalCatalog";
import type { BookRecord, SearchOptions } from "./types";
import { applyPostFilters } from "./openLibraryFilters";
import type { SearchBooksResult } from "./searchTypes";

const ISBN_RE = /\b(?:97[89]\d{10}|\d{9}[\dXx])\b/;

function searchRelevanceScore(book: BookRecord, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;
  const title = book.title.toLowerCase();
  const authors = book.authors.join(" ").toLowerCase();
  const tokens = q.split(/\s+/).filter(Boolean);
  let score = 0;
  if (authors.includes(q)) score += 20;
  if (title.includes(q)) score += 12;
  for (const t of tokens) {
    if (authors.includes(t)) score += 6;
    if (title.includes(t)) score += 4;
  }
  return score;
}

function rankSearchResults(books: BookRecord[], query: string): BookRecord[] {
  const trimmed = query.trim();
  if (!trimmed) return books;
  return [...books].sort(
    (a, b) =>
      searchRelevanceScore(b, trimmed) - searchRelevanceScore(a, trimmed)
  );
}

export function detectIsbn(query: string): string | undefined {
  const m = query.replace(/-/g, "").match(ISBN_RE);
  return m?.[0];
}

function googleQueryFromUser(query: string): string {
  return (
    withoutStopWords(normalizeSearchTypos(stripLikePrefix(query))) ||
    query.trim()
  );
}

/**
 * Fan-out search across catalogs in parallel (closest to “search the web for books”).
 */
export async function searchEverywhere(
  query: string,
  options: SearchOptions = {}
): Promise<SearchBooksResult> {
  const limit = options.limit ?? 40;
  const trimmed = query.trim();
  const isbn = detectIsbn(trimmed);
  const googleQ = isbn ? `isbn:${isbn}` : googleQueryFromUser(trimmed);
  const sourcesUsed: string[] = [];

  const supplemental = searchSupplementalCatalog(trimmed);
  if (supplemental.length) sourcesUsed.push("PageTurner index");

  const attempts = buildSearchAttempts(trimmed);
  const olQueries = attempts.length > 0 ? attempts : [trimmed];

  const [olSettled, googleSettled, iaSettled, newestSettled] =
    await Promise.allSettled([
      fetchOpenLibraryBestOfAttempts(olQueries, limit),
      searchGoogleBooks(googleQ, Math.min(40, limit)),
      searchInternetArchive(trimmed, limit),
      searchGoogleBooksNewest(googleQ, 15),
    ]);

  let openLibrary: BookRecord[] = [];
  let resolvedQuery: string | undefined;
  let total = 0;

  if (olSettled.status === "fulfilled" && olSettled.value.books.length) {
    openLibrary = olSettled.value.books;
    resolvedQuery = olSettled.value.resolvedQuery;
    total = olSettled.value.total;
    sourcesUsed.push("Open Library");
  }

  const google =
    googleSettled.status === "fulfilled" ? googleSettled.value : [];
  if (google.length) sourcesUsed.push("Google Books");

  const archive =
    iaSettled.status === "fulfilled" ? iaSettled.value : [];
  if (archive.length) sourcesUsed.push("Internet Archive");

  const newest =
    newestSettled.status === "fulfilled" ? newestSettled.value : [];

  let raw = await enrichCoversFromIsbn(
    mergeBookResults([supplemental, openLibrary, google, newest, archive])
  );
  raw = rankSearchResults(raw, trimmed);

  let books = applyPostFilters(raw, options);
  let filteredOut = false;

  if (books.length === 0 && raw.length > 0) {
    filteredOut = true;
    books = applyPostFilters(raw, { ...options, lens: "all" }).slice(0, limit);
    if (books.length === 0) {
      books = raw.slice(0, limit);
    }
  } else {
    books = books.slice(0, limit);
  }

  total = Math.max(total, raw.length);

  return {
    books,
    total,
    resolvedQuery,
    filteredOut,
    sourcesUsed: [...new Set(sourcesUsed)],
  };
}

async function fetchOpenLibraryBestOfAttempts(
  queries: string[],
  limit: number
): Promise<{ books: BookRecord[]; total: number; resolvedQuery?: string }> {
  let best: BookRecord[] = [];
  let total = 0;
  let resolvedQuery: string | undefined;

  for (const q of queries) {
    const data = await fetchOpenLibraryByQuery(q, limit);
    const books = docsToBooks(data.docs);
    if (books.length > best.length) {
      best = books;
      total = data.numFound;
      resolvedQuery = q;
    }
  }

  return { books: best, total, resolvedQuery };
}

export async function fetchNewReleases(limit = 24): Promise<BookRecord[]> {
  const year = new Date().getFullYear();
  const supplementalRecent = supplementalCatalog
    .filter((e) => (e.publishYear ?? 0) >= year - 1)
    .map(supplementalToBookRecord);
  const recent = await searchGoogleBooksNewest(`published:${year - 1}..`, limit);
  return mergeBookResults([supplementalRecent, recent]).slice(0, limit);
}