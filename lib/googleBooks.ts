import { upgradeGoogleCoverUrl } from "./coverImage";
import type { BookRecord } from "./types";

const GOOGLE_BOOKS_API = "https://www.googleapis.com/books/v1/volumes";

interface GoogleVolumeInfo {
  title?: string;
  subtitle?: string;
  authors?: string[];
  publishedDate?: string;
  pageCount?: number;
  description?: string;
  categories?: string[];
  averageRating?: number;
  ratingsCount?: number;
  imageLinks?: {
    smallThumbnail?: string;
    thumbnail?: string;
    small?: string;
    medium?: string;
    large?: string;
    extraLarge?: string;
  };
  industryIdentifiers?: Array<{ type?: string; identifier?: string }>;
}

interface GoogleVolume {
  id: string;
  volumeInfo: GoogleVolumeInfo;
}

interface GoogleSearchResponse {
  totalItems?: number;
  items?: GoogleVolume[];
}

function yearFromPublished(date?: string): number | undefined {
  if (!date) return undefined;
  const y = parseInt(date.slice(0, 4), 10);
  return Number.isFinite(y) ? y : undefined;
}

function isbn13FromVolume(info: GoogleVolumeInfo): string | undefined {
  return info.industryIdentifiers?.find((i) => i.type === "ISBN_13")
    ?.identifier;
}

export function mapGoogleVolumeToBook(volume: GoogleVolume): BookRecord {
  const info = volume.volumeInfo;
  const title = info.subtitle
    ? `${info.title ?? "Untitled"}: ${info.subtitle}`
    : (info.title ?? "Untitled");
  const links = info.imageLinks;
  const raw =
    links?.extraLarge ??
    links?.large ??
    links?.medium ??
    links?.thumbnail ??
    links?.smallThumbnail ??
    links?.small;
  const thumb = raw ? upgradeGoogleCoverUrl(raw) : undefined;

  return {
    workKey: `google:${volume.id}`,
    title,
    authors: info.authors ?? [],
    firstPublishYear: yearFromPublished(info.publishedDate),
    pageCount: info.pageCount,
    coverUrl: thumb,
    ratingsAverage: info.averageRating,
    ratingsCount: info.ratingsCount,
    subjects: info.categories,
    source: "google",
    description: info.description,
    isbn13: isbn13FromVolume(info),
  };
}

function googleBooksUrl(
  query: string,
  maxResults: number,
  orderBy?: "relevance" | "newest"
): URL {
  const url = new URL(GOOGLE_BOOKS_API);
  url.searchParams.set("q", query);
  url.searchParams.set("maxResults", String(Math.min(40, maxResults)));
  url.searchParams.set("printType", "books");
  if (orderBy) url.searchParams.set("orderBy", orderBy);
  const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
  if (apiKey) url.searchParams.set("key", apiKey);
  return url;
}

export async function searchGoogleBooks(
  query: string,
  maxResults = 20
): Promise<BookRecord[]> {
  const url = googleBooksUrl(query, maxResults, "relevance");

  try {
    const res = await fetch(url.toString(), {
      headers: { Accept: "application/json" },
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      return [];
    }

    const data = (await res.json()) as GoogleSearchResponse;
    return (data.items ?? []).map(mapGoogleVolumeToBook);
  } catch {
    return [];
  }
}

/** Bias toward newly published titles (works like a “new releases” shelf). */
export async function searchGoogleBooksNewest(
  query: string,
  maxResults = 20
): Promise<BookRecord[]> {
  const url = googleBooksUrl(query, maxResults, "newest");
  try {
    const res = await fetch(url.toString(), {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as GoogleSearchResponse;
    return (data.items ?? []).map(mapGoogleVolumeToBook);
  } catch {
    return [];
  }
}

export async function fetchGoogleVolume(
  volumeId: string
): Promise<{ description?: string; subjects?: string[]; title?: string }> {
  const key = process.env.GOOGLE_BOOKS_API_KEY;
  const volumeUrl = key
    ? `${GOOGLE_BOOKS_API}/${volumeId}?key=${key}`
    : `${GOOGLE_BOOKS_API}/${volumeId}`;
  const res = await fetch(volumeUrl, {
    headers: { Accept: "application/json" },
    next: { revalidate: 86400 },
  });

  if (!res.ok) return {};

  const volume = (await res.json()) as GoogleVolume;
  const info = volume.volumeInfo;
  return {
    title: info.title,
    description: info.description,
    subjects: info.categories,
  };
}