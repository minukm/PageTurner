"use client";

import { Loader2, X, Wand2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { BookRecord } from "@/lib/types";
import { fetchWorkDetailsClient } from "@/lib/discoverClient";
import { BookCover } from "./BookCover";

interface BookDetailModalProps {
  book: BookRecord | null;
  whyNote?: string;
  onClose: () => void;
  onFindSimilar: (subjects: string[]) => void;
  onToggleShelf: (book: BookRecord) => void;
  onShelf: boolean;
}

export function BookDetailModal({
  book,
  whyNote,
  onClose,
  onFindSimilar,
  onToggleShelf,
  onShelf,
}: BookDetailModalProps) {
  const [description, setDescription] = useState<string | undefined>();
  const [subjects, setSubjects] = useState<string[] | undefined>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!book) return;
    setLoading(true);
    setDescription(undefined);
    setSubjects(book.subjects);
    fetchWorkDetailsClient(book.workKey)
      .then((data) => {
        setDescription(data.description ?? whyNote);
        setSubjects(data.subjects ?? book.subjects);
      })
      .catch(() => {
        setDescription(whyNote);
      })
      .finally(() => setLoading(false));
  }, [book, whyNote]);

  if (!book) return null;

  const topSubjects = (subjects ?? []).slice(0, 5);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-detail-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="safe-pb flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-app-surface shadow-xl sm:max-h-[90vh] sm:rounded-2xl">
        <div className="flex shrink-0 items-start justify-between border-b border-app-border p-4">
          <h2
            id="book-detail-title"
            className="line-clamp-3 pr-6 text-base font-semibold text-app-text sm:text-lg"
          >
            {book.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-app-muted hover:bg-app-muted-surface"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <BookCover
              title={book.title}
              coverId={book.coverId}
              coverUrl={book.coverUrl}
              size="md"
            />
            <div className="w-full text-center text-sm text-app-muted sm:text-left">
              <p>{book.authors.join(", ")}</p>
              {book.firstPublishYear && <p>{book.firstPublishYear}</p>}
              {book.pageCount && <p>{book.pageCount} pages</p>}
              {book.ratingsAverage && (
                <p>★ {book.ratingsAverage.toFixed(1)} average rating</p>
              )}
            </div>
          </div>
          <MotionDesc loading={loading} description={description} whyNote={whyNote} />
          {topSubjects.length > 0 && (
            <MotionSubjectsList subjects={topSubjects} />
          )}
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => onToggleShelf(book)}
              className="min-h-11 flex-1 rounded-full border border-app-border py-2 text-sm font-medium text-app-text hover:bg-app-muted-surface"
            >
              {onShelf ? "Remove from Shelf" : "+ Save to Shelf"}
            </button>
            <button
              type="button"
              onClick={() => onFindSimilar(topSubjects)}
              disabled={topSubjects.length === 0}
              className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-app-accent py-2 text-sm font-semibold text-white hover:bg-app-accent-hover disabled:opacity-50 dark:text-[#303a4d]"
            >
              <Wand2 className="h-4 w-4" />
              Find Similar Vibes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MotionDesc({
  loading,
  description,
  whyNote,
}: {
  loading: boolean;
  description?: string;
  whyNote?: string;
}) {
  return (
    <div className="mt-4 text-sm leading-relaxed text-app-text">
      {loading ? (
        <p className="flex items-center gap-2 text-app-muted">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading description…
        </p>
      ) : (
        <p>
          {description ??
            whyNote ??
            "No synopsis yet—Open Library did not have a description for this work."}
        </p>
      )}
    </div>
  );
}

function MotionSubjectsList({ subjects }: { subjects: string[] }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {subjects.map((s) => (
        <span
          key={s}
          className="rounded-full bg-app-muted-surface px-2 py-0.5 text-xs text-app-muted"
        >
          {s}
        </span>
      ))}
    </div>
  );
}