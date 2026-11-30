"use client";

import { BookOpen } from "lucide-react";
import { ThemeToggle } from "../ThemeToggle";

interface TemplateHeaderProps {
  shelfCount: number;
  onOpenShelf: () => void;
  onScrollTo: (id: string) => void;
}

export function TemplateHeader({
  shelfCount,
  onOpenShelf,
  onScrollTo,
}: TemplateHeaderProps) {
  return (
    <header className="sticky top-0 z-[1000] border-b border-app-border bg-app-surface/95 backdrop-blur">
      <div className="mx-auto flex h-12 w-full max-w-3xl items-center justify-between gap-2 px-4 sm:max-w-4xl lg:max-w-7xl lg:px-6">
        <button
          type="button"
          onClick={() => onScrollTo("top")}
          className="flex items-center gap-1.5 text-sm font-semibold text-app-text"
        >
          <BookOpen className="h-5 w-5 text-app-accent" aria-hidden />
          PageTurner
        </button>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <button
            type="button"
            onClick={onOpenShelf}
            className="rounded-md px-2 py-1 text-xs font-semibold text-app-text hover:bg-app-page"
          >
            Shelf ({shelfCount})
          </button>
        </div>
      </div>
    </header>
  );
}