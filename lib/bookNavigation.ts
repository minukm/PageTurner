import type { BookRecord } from "./types";

const SESSION_KEY = "pageturner-book-record";

export function stashBookRecord(book: BookRecord): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(book));
}

export function loadStashedBookRecord(): BookRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as BookRecord;
  } catch {
    return null;
  }
}

export function bookDetailHref(book: BookRecord): string {
  stashBookRecord(book);
  return `/book?key=${encodeURIComponent(book.workKey)}`;
}