"use client";

import { Heart, Sparkles } from "lucide-react";
import type { BookRecord } from "@/lib/types";
import { inferBadges } from "@/lib/discovery";
import { BookCover } from "./BookCover";

const badgeLabels: Record<string, { label: string; emoji: string }> = {
  classic: { label: "Classic", emoji: "🏛️" },
  favorite: { label: "Favorite", emoji: "🔥" },
  hiddenGem: { label: "Gem", emoji: "💎" },
};

interface BookCardProps {
  book: BookRecord;
  onWhyRead: (book: BookRecord) => void;
  onToggleShelf: (book: BookRecord) => void;
  onShelf: boolean;
  whyNote?: string;
}

export function BookCard({
  book,
  onWhyRead,
  onToggleShelf,
  onShelf,
  whyNote,
}: BookCardProps) {
  const badges = inferBadges(book);

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-app-border bg-app-surface">
      <div className="flex gap-3 p-2.5 sm:p-3">
        <BookCover
          title={book.title}
          coverId={book.coverId}
          coverUrl={book.coverUrl}
          size="sm"
        />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-app-text">
            {book.title}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-xs text-app-muted">
            {book.authors.join(", ") || "Unknown author"}
          </p>
          <p className="mt-0.5 text-[11px] text-app-muted">
            {book.firstPublishYear ?? "—"}
            {book.pageCount ? ` · ${book.pageCount}p` : ""}
            {book.ratingsAverage
              ? ` · ★ ${book.ratingsAverage.toFixed(1)}`
              : ""}
          </p>
          {badges.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1">
              {badges.slice(0, 2).map((b) => {
                const meta = badgeLabels[b];
                if (!meta) return null;
                return (
                  <span
                    key={b}
                    className="rounded bg-app-page px-1.5 py-0.5 text-[10px] text-app-muted"
                  >
                    {meta.emoji} {meta.label}
                  </span>
                );
              })}
            </div>
          )}
          {whyNote && (
            <p className="mt-1 line-clamp-2 text-[11px] text-app-muted">
              {whyNote}
            </p>
          )}
        </div>
      </div>
      <div className="mt-auto flex border-t border-app-border text-xs">
        <button
          type="button"
          onClick={() => onWhyRead(book)}
          className="flex min-h-9 flex-1 items-center justify-center gap-1 py-2 font-medium text-app-text hover:bg-app-page"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Why
        </button>
        <button
          type="button"
          onClick={() => onToggleShelf(book)}
          className={`flex min-h-9 flex-1 items-center justify-center gap-1 border-l border-app-border py-2 font-medium ${
            onShelf ? "text-app-accent" : "text-app-text hover:bg-app-page"
          }`}
          aria-pressed={onShelf}
        >
          <Heart
            className={`h-3.5 w-3.5 ${onShelf ? "fill-current" : ""}`}
          />
          {onShelf ? "Saved" : "Save"}
        </button>
      </div>
    </article>
  );
}