import { searchGoogleBooks } from "./googleBooks";
import type { BookRecord } from "./types";

export interface OpenLibrarySearchDoc {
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

function mapDocToBook(doc: OpenLibrarySearchDoc): BookRecord | null {
  if (!doc.key || !doc.title) return null;
  const workKey = doc.key.startsWith("/works/")
    ? doc.key
    : `/works/${doc.key}`;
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

const SEARCH_URL = "https://openlibrary.org/search.json";

const FIELDS =
  "key,title,author_name,first_publish_year,number_of_pages_median,cover_i,edition_count,ratings_average,ratings_count,subject";

interface SearchResponse {
  numFound: number;
  docs: OpenLibrarySearchDoc[];
}

export function docsToBooks(docs: OpenLibrarySearchDoc[]): BookRecord[] {
  return docs.map(mapDocToBook).filter((b): b is BookRecord => b !== null);
}

export async function fetchOpenLibraryByQuery(
  q: string,
  limit: number
): Promise<SearchResponse> {
  const url = new URL(SEARCH_URL);
  url.searchParams.set("q", q);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("fields", FIELDS);

  const res = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    return { numFound: 0, docs: [] };
  }

  return res.json() as Promise<SearchResponse>;
}

export async function enrichCoversFromIsbn(
  books: BookRecord[]
): Promise<BookRecord[]> {
  return Promise.all(
    books.map(async (book) => {
      if (book.coverUrl || !book.isbn13) return book;
      const hits = await searchGoogleBooks(`isbn:${book.isbn13}`, 1);
      const cover = hits[0]?.coverUrl;
      return cover ? { ...book, coverUrl: cover } : book;
    })
  );
}