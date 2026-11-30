import type { BookRecord, DiscoveryLens } from "./types";

const CLASSIC_YEAR_CUTOFF = 1980;
const MODERN_YEAR_START = 2010;
const QUICK_READ_MAX_PAGES = 250;

export function applyQuickReadsFilter(books: BookRecord[]): BookRecord[] {
  return books.filter(
    (b) =>
      b.pageCount !== undefined && b.pageCount <= QUICK_READ_MAX_PAGES
  );
}

export function applyHighlyRatedFilter(books: BookRecord[]): BookRecord[] {
  return books.filter(
    (b) => b.ratingsAverage !== undefined && b.ratingsAverage >= 4.0
  );
}

export function applyDiscoveryLens(
  books: BookRecord[],
  lens: DiscoveryLens
): BookRecord[] {
  if (lens === "all" || lens === "newThisWeek") {
    return books;
  }

  if (lens === "classics") {
    return books.filter(
      (b) =>
        b.firstPublishYear !== undefined &&
        b.firstPublishYear < CLASSIC_YEAR_CUTOFF &&
        (b.editionCount ?? 0) >= 20
    );
  }

  if (lens === "modern") {
    const modern = books.filter(
      (b) =>
        b.firstPublishYear !== undefined &&
        b.firstPublishYear >= MODERN_YEAR_START
    );
    return [...modern].sort(compareByPopularity);
  }

  // hiddenGems
  return books.filter(
    (b) =>
      (b.ratingsAverage ?? 0) >= 4.0 &&
      (b.ratingsCount ?? 0) >= 15 &&
      (b.ratingsCount ?? 0) <= 500 &&
      (b.editionCount ?? 0) <= 10
  );
}

export function compareByPopularity(a: BookRecord, b: BookRecord): number {
  const ratingDiff = (b.ratingsAverage ?? 0) - (a.ratingsAverage ?? 0);
  if (ratingDiff !== 0) return ratingDiff;
  return (b.ratingsCount ?? 0) - (a.ratingsCount ?? 0);
}

export function dedupeBooks(books: BookRecord[]): BookRecord[] {
  const seen = new Set<string>();
  const result: BookRecord[] = [];
  for (const book of books) {
    if (seen.has(book.workKey)) continue;
    seen.add(book.workKey);
    result.push(book);
  }
  return result;
}

export function inferBadges(book: BookRecord): string[] {
  const badges: string[] = [];
  const year = book.firstPublishYear;
  const editions = book.editionCount ?? 0;
  const avg = book.ratingsAverage ?? 0;
  const count = book.ratingsCount ?? 0;

  if (year !== undefined && year < CLASSIC_YEAR_CUTOFF && editions >= 20) {
    badges.push("classic");
  }
  if (year !== undefined && year >= MODERN_YEAR_START && avg >= 4 && count >= 50) {
    badges.push("favorite");
  }
  if (
    avg >= 4 &&
    count >= 15 &&
    count <= 500 &&
    editions <= 10
  ) {
    badges.push("hiddenGem");
  }
  return badges;
}