import type { BookRecord } from "./types";

export interface SearchBooksResult {
  books: BookRecord[];
  total: number;
  resolvedQuery?: string;
  filteredOut?: boolean;
  sourcesUsed?: string[];
}