"use client";

import type { BookRecord } from "@/lib/types";
import { BookCard } from "./BookCard";

interface BookGridProps {
  books: BookRecord[];
  loading: boolean;
  whyNotes?: Record<string, string>;
  shelfKeys: Set<string>;
  onWhyRead: (book: BookRecord) => void;
  onToggleShelf: (book: BookRecord) => void;
  onBroadenFilters?: () => void;
  emptyMessage?: string;
}

function SkeletonCard() {
  return (
    <div className="h-28 animate-pulse rounded-lg bg-app-page" aria-hidden />
  );
}

export function BookGrid({
  books,
  loading,
  whyNotes,
  shelfKeys,
  onWhyRead,
  onToggleShelf,
  onBroadenFilters,
  emptyMessage,
}: BookGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5 xl:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-app-border bg-app-page px-4 py-8 text-center">
        <p className="text-sm text-app-muted">
          {emptyMessage ?? "No books matched those filters."}
        </p>
        {onBroadenFilters && (
          <button
            type="button"
            onClick={onBroadenFilters}
            className="tpl-button mt-4 text-sm"
          >
            Broaden filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-2.5 xl:grid-cols-2">
      {books.map((book) => (
        <BookCard
          key={book.workKey}
          book={book}
          onWhyRead={onWhyRead}
          onToggleShelf={onToggleShelf}
          onShelf={shelfKeys.has(book.workKey)}
          whyNote={whyNotes?.[book.workKey]}
        />
      ))}
    </div>
  );
}