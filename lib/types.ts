export type DiscoveryLens =
  | "all"
  | "classics"
  | "modern"
  | "hiddenGems"
  | "newThisWeek";

export type MoodId =
  | "cozy"
  | "mindBending"
  | "pageTurner"
  | "emotional"
  | "dark"
  | "short";

export interface MoodDefinition {
  id: MoodId;
  title: string;
  subtitle: string;
  emoji: string;
  /** Open Library search subject/keyword terms (OR-combined in queries). */
  searchTerms: string[];
  /** When true, results also respect page count ≤ 250. */
  shortReads?: boolean;
}

export type CuratedCategory = "classic" | "modern" | "hiddenGem";

export interface CuratedPick {
  id: string;
  title: string;
  author: string;
  category: CuratedCategory;
  firstPublishYear?: number;
  coverId?: number;
  workKey?: string;
  whyReadersLoveIt: string;
  pageCount?: number;
}

export type BookSource =
  | "openlibrary"
  | "google"
  | "supplemental"
  | "internetarchive";

/** Normalized book from Open Library, Google Books, or supplemental catalog. */
export interface BookRecord {
  workKey: string;
  title: string;
  authors: string[];
  firstPublishYear?: number;
  pageCount?: number;
  coverId?: number;
  coverUrl?: string;
  editionCount?: number;
  ratingsAverage?: number;
  ratingsCount?: number;
  subjects?: string[];
  source?: BookSource;
  /** Short synopsis when embedded (supplemental / cached). */
  description?: string;
  isbn13?: string;
}

export interface SearchOptions {
  limit?: number;
  lens?: DiscoveryLens;
  quickReadsOnly?: boolean;
  highlyRatedOnly?: boolean;
  offset?: number;
  /** When false, title search ignores classics / modern / hidden-gem lens tabs. */
  applyDiscoveryLens?: boolean;
}

export interface MoodSearchOptions extends SearchOptions {
  moodId: MoodId;
}