import type { BookRecord } from "./types";

export type ShelfStatus = "want" | "finished";

export interface ShelfEntry extends BookRecord {
  savedAt: string;
  status: ShelfStatus;
}

const STORAGE_KEY = "pageturner-shelf-v1";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function loadShelf(): ShelfEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ShelfEntry[];
  } catch {
    return [];
  }
}

export function saveShelf(entries: ShelfEntry[]): void {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function isOnShelf(workKey: string, shelf: ShelfEntry[]): boolean {
  return shelf.some((e) => e.workKey === workKey);
}

export function toggleShelfBook(
  book: BookRecord,
  shelf: ShelfEntry[]
): ShelfEntry[] {
  const exists = shelf.find((e) => e.workKey === book.workKey);
  if (exists) {
    return shelf.filter((e) => e.workKey !== book.workKey);
  }
  const entry: ShelfEntry = {
    ...book,
    savedAt: new Date().toISOString(),
    status: "want",
  };
  return [entry, ...shelf];
}

export function setShelfStatus(
  workKey: string,
  status: ShelfStatus,
  shelf: ShelfEntry[]
): ShelfEntry[] {
  return shelf.map((e) => (e.workKey === workKey ? { ...e, status } : e));
}

export function clearShelf(): void {
  if (!isBrowser()) return;
  localStorage.removeItem(STORAGE_KEY);
}

export function exportShelfMarkdown(shelf: ShelfEntry[]): string {
  const lines = ["# My PageTurner shelf", ""];
  for (const entry of shelf) {
    const author = entry.authors[0] ?? "Unknown author";
    const status =
      entry.status === "finished" ? "Finished" : "Want to Read";
    lines.push(
      `- **${entry.title}** — ${author} (${status})${
        entry.firstPublishYear ? `, ${entry.firstPublishYear}` : ""
      }`
    );
  }
  return lines.join("\n");
}