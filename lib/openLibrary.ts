import { getMoodById } from "@/data/moods";
import {
  applyDiscoveryLens,
  applyHighlyRatedFilter,
  applyQuickReadsFilter,
  compareByPopularity,
  dedupeBooks,
} from "./discovery";
import { fetchGoogleVolume } from "./googleBooks";
import { fetchArchiveDetails } from "./internetArchive";
import { searchEverywhere } from "./federatedSearch";
import { getSupplementalEntry } from "./supplementalCatalog";
import { applyPostFilters } from "./openLibraryFilters";
import { buildHiddenGemPool } from "./hiddenGemPool";
import type {
  BookRecord,
  DiscoveryLens,
  MoodId,
  SearchOptions,
} from "./types";

export type { SearchBooksResult } from "./searchTypes";

const OPEN_LIBRARY_BASE = "https://openlibrary.org";
const SEARCH_URL = `${OPEN_LIBRARY_BASE}/search.json`;

/** Raw document shape from Open Library search API (subset we use). */
interface OpenLibrarySearchDoc {
  key?: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  number_of_pages_median?: number;
  cover_i?: number;
  edition_count?: number;
  ratings_average?: number;
  ratings_count?: number;
  subject?: string[];
}

interface SearchResponse {
  numFound: number;
  docs: OpenLibrarySearchDoc[];
}

export class OpenLibraryError extends Error {
  constructor(
    message: string,
    public readonly status?: number
  ) {
    super(message);
    this.name = "OpenLibraryError";
  }
}

function workKeyFromDoc(doc: OpenLibrarySearchDoc): string | null {
  if (!doc.key) return null;
  return doc.key.startsWith("/works/") ? doc.key : `/works/${doc.key}`;
}

export function mapDocToBook(doc: OpenLibrarySearchDoc): BookRecord | null {
  const workKey = workKeyFromDoc(doc);
  if (!workKey || !doc.title) return null;

  return {
    workKey,
    title: doc.title,
    authors: doc.author_name ?? [],
    firstPublishYear: doc.first_publish_year,
    pageCount: doc.number_of_pages_median,
    coverId: doc.cover_i,
    editionCount: doc.edition_count,
    ratingsAverage: doc.ratings_average,
    ratingsCount: doc.ratings_count,
    subjects: doc.subject?.slice(0, 12),
    source: "openlibrary",
  };
}

export function getCoverUrl(
  coverId: number | undefined,
  size: "S" | "M" | "L" = "M"
): string | null {
  if (coverId === undefined) return null;
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}

async function fetchSearch(params: Record<string, string>): Promise<SearchResponse> {
  const url = new URL(SEARCH_URL);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const res = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new OpenLibraryError(
      `Open Library search failed: ${res.statusText}`,
      res.status
    );
  }

  return res.json() as Promise<SearchResponse>;
}

function docsToBooks(docs: OpenLibrarySearchDoc[]): BookRecord[] {
  return docs
    .map(mapDocToBook)
    .filter((b): b is BookRecord => b !== null);
}

/** Federated title search (Open Library + Google Books + Internet Archive + index). */
export async function searchBooks(
  query: string,
  options: SearchOptions = {}
) {
  return searchEverywhere(query, { ...options, limit: options.limit ?? 40 });
}

function applyMoodPostFilters(
  books: BookRecord[],
  options: SearchOptions
): BookRecord[] {
  return applyPostFilters(books, options);
}

/**
 * Build an OR query from mood subject terms and search Open Library.
 */
export async function searchByMood(
  moodId: MoodId,
  options: SearchOptions = {}
): Promise<{ books: BookRecord[]; total: number }> {
  const mood = getMoodById(moodId);
  if (!mood) {
    return { books: [], total: 0 };
  }

  const perTermLimit = Math.min(12, options.limit ?? 24);
  const merged: BookRecord[] = [];

  for (const term of mood.searchTerms) {
    const data = await fetchSearch({
      q: `subject:"${term}" OR title:"${term}"`,
      limit: String(perTermLimit),
      fields:
        "key,title,author_name,first_publish_year,number_of_pages_median,cover_i,edition_count,ratings_average,ratings_count,subject",
    });
    merged.push(...docsToBooks(data.docs));
  }

  let books = dedupeBooks(merged);

  const searchOptions: SearchOptions = {
    ...options,
    quickReadsOnly: options.quickReadsOnly ?? mood.shortReads ?? false,
  };

  books = applyMoodPostFilters(books, searchOptions);

  return { books: books.slice(0, options.limit ?? 24), total: books.length };
}

export async function searchByMoods(
  moodIds: MoodId[],
  options: SearchOptions = {}
): Promise<{ books: BookRecord[]; total: number }> {
  if (moodIds.length === 0) {
    return { books: [], total: 0 };
  }

  const limit = options.limit ?? 32;
  const perMood = Math.max(8, Math.ceil(limit / moodIds.length));
  const merged: BookRecord[] = [];

  for (const moodId of moodIds) {
    const { books } = await searchByMood(moodId, { ...options, limit: perMood });
    merged.push(...books);
  }

  const books = dedupeBooks(merged).slice(0, limit);
  return { books, total: books.length };
}

/**
 * Hidden-gem discovery: high ratings, modest reader counts, few editions.
 */
export async function searchHiddenGems(
  options: Omit<SearchOptions, "lens"> = {}
): Promise<{ books: BookRecord[]; total: number }> {
  const poolLimit = Math.max(24, options.limit ?? 24);
  const data = await fetchSearch({
    q: "fiction",
    limit: "100",
    fields:
      "key,title,author_name,first_publish_year,number_of_pages_median,cover_i,edition_count,ratings_average,ratings_count,subject",
  });

  const fromOl = docsToBooks(data.docs);
  const books = buildHiddenGemPool(fromOl, {
    quickReadsOnly: options.quickReadsOnly,
    highlyRatedOnly: options.highlyRatedOnly,
    limit: poolLimit,
  });

  return { books, total: books.length };
}

export async function fetchWorkDetails(workKey: string): Promise<{
  description?: string;
  subjects?: string[];
  title?: string;
}> {
  if (workKey.startsWith("supplemental:")) {
    const entry = getSupplementalEntry(workKey);
    if (!entry) return {};
    const title = entry.subtitle
      ? `${entry.title}: ${entry.subtitle}`
      : entry.title;
    return {
      title,
      description: entry.description,
      subjects: entry.categories,
    };
  }

  if (workKey.startsWith("google:")) {
    return fetchGoogleVolume(workKey.replace(/^google:/, ""));
  }

  if (workKey.startsWith("archive:")) {
    return fetchArchiveDetails(workKey.replace(/^archive:/, ""));
  }

  const path = workKey.startsWith("/") ? workKey : `/works/${workKey}`;
  const url = `${OPEN_LIBRARY_BASE}${path}.json`;

  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: 86400 },
  });

  if (!res.ok) {
    throw new OpenLibraryError(
      `Failed to load work ${workKey}`,
      res.status
    );
  }

  const data = (await res.json()) as {
    title?: string;
    description?: string | { value?: string };
    subjects?: string[];
  };

  let description: string | undefined;
  if (typeof data.description === "string") {
    description = data.description;
  } else if (data.description?.value) {
    description = data.description.value;
  }

  return {
    title: data.title,
    description,
    subjects: data.subjects,
  };
}

/** Subject page JSON (alternate discovery path). */
export async function fetchSubjectBooks(
  subjectSlug: string,
  limit = 20
): Promise<BookRecord[]> {
  const url = `${OPEN_LIBRARY_BASE}/subjects/${encodeURIComponent(subjectSlug)}.json?limit=${limit}`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new OpenLibraryError(`Subject fetch failed: ${res.statusText}`, res.status);
  }

  const data = (await res.json()) as {
    works?: Array<{
      key: string;
      title: string;
      authors?: Array<{ name: string }>;
      cover_id?: number;
      first_publish_year?: number;
    }>;
  };

  return (data.works ?? []).map((w) => ({
    workKey: w.key,
    title: w.title,
    authors: w.authors?.map((a) => a.name) ?? [],
    firstPublishYear: w.first_publish_year,
    coverId: w.cover_id,
  }));
}

export type { DiscoveryLens };