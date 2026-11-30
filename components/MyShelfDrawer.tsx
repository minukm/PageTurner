"use client";

import { BookCover } from "./BookCover";
import {
  clearShelf,
  exportShelfMarkdown,
  setShelfStatus,
  type ShelfEntry,
  type ShelfStatus,
} from "@/lib/shelf";
import { Download, Trash2, X } from "lucide-react";

interface MyShelfDrawerProps {
  open: boolean;
  onClose: () => void;
  shelf: ShelfEntry[];
  onShelfChange: (entries: ShelfEntry[]) => void;
}

export function MyShelfDrawer({
  open,
  onClose,
  shelf,
  onShelfChange,
}: MyShelfDrawerProps) {
  if (!open) return null;

  const exportMd = () => {
    const blob = new Blob([exportShelfMarkdown(shelf)], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pageturner-shelf.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  const updateStatus = (workKey: string, status: ShelfStatus) => {
    onShelfChange(setShelfStatus(workKey, status, shelf));
  };

  const handleClear = () => {
    if (!confirm("Clear your entire shelf?")) return;
    clearShelf();
    onShelfChange([]);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <button
        type="button"
        className="min-h-full min-w-0 flex-1 sm:max-w-none"
        aria-label="Close shelf"
        onClick={onClose}
      />
      <aside className="safe-pb flex h-full w-[min(100%,24rem)] max-w-full flex-col bg-app-surface shadow-2xl sm:w-full sm:max-w-md">
        <MotionShelfHeader onClose={onClose} count={shelf.length} />
        <div className="flex-1 overflow-y-auto p-4">
          {shelf.length === 0 ? (
            <p className="text-sm text-stone-500">
              Books you save will appear here—try a mood card or community pick.
            </p>
          ) : (
            <ul className="space-y-4">
              {shelf.map((entry) => (
                <li
                  key={entry.workKey}
                  className="flex gap-3 rounded-xl border border-stone-100 p-3"
                >
                  <BookCover
                    title={entry.title}
                    coverId={entry.coverId}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-stone-900">{entry.title}</p>
                    <p className="text-sm text-stone-500">
                      {entry.authors[0]}
                    </p>
                    <select
                      value={entry.status}
                      onChange={(e) =>
                        updateStatus(
                          entry.workKey,
                          e.target.value as ShelfStatus
                        )
                      }
                      className="mt-2 rounded border border-stone-200 text-xs"
                      aria-label={`Status for ${entry.title}`}
                    >
                      <option value="want">Want to Read</option>
                      <option value="finished">Finished</option>
                    </select>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <MotionShelfFooter
          disabled={shelf.length === 0}
          onExport={exportMd}
          onClear={handleClear}
        />
      </aside>
    </div>
  );
}

function MotionShelfHeader({
  onClose,
  count,
}: {
  onClose: () => void;
  count: number;
}) {
  return (
    <div className="flex items-center justify-between border-b border-stone-100 p-4">
      <h2 className="text-lg font-semibold">My Shelf ({count})</h2>
      <button
        type="button"
        onClick={onClose}
        className="rounded-full p-1 hover:bg-stone-100"
        aria-label="Close"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  );
}

function MotionShelfFooter({
  disabled,
  onExport,
  onClear,
}: {
  disabled: boolean;
  onExport: () => void;
  onClear: () => void;
}) {
  return (
    <div className="flex gap-2 border-t border-stone-100 p-4">
      <button
        type="button"
        disabled={disabled}
        onClick={onExport}
        className="flex flex-1 items-center justify-center gap-2 rounded-full border border-stone-300 py-2 text-sm font-medium disabled:opacity-40"
      >
        <Download className="h-4 w-4" />
        Export Markdown
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={onClear}
        className="flex items-center justify-center gap-2 rounded-full border border-red-200 px-4 py-2 text-sm text-red-700 disabled:opacity-40"
      >
        <Trash2 className="h-4 w-4" />
        Clear
      </button>
    </div>
  );
}