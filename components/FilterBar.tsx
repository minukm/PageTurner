"use client";

import type { DiscoveryLens } from "@/lib/types";

const lenses: { id: DiscoveryLens; label: string; short: string }[] = [
  { id: "all", label: "All", short: "All" },
  { id: "classics", label: "Classics", short: "Classics" },
  { id: "modern", label: "Modern", short: "Modern" },
  { id: "hiddenGems", label: "Hidden Gems", short: "Gems" },
  { id: "newThisWeek", label: "New", short: "New" },
];

interface FilterBarProps {
  lens: DiscoveryLens;
  onLensChange: (lens: DiscoveryLens) => void;
  quickReads: boolean;
  onQuickReadsChange: (v: boolean) => void;
  highlyRated: boolean;
  onHighlyRatedChange: (v: boolean) => void;
}

export function FilterBar({
  lens,
  onLensChange,
  quickReads,
  onQuickReadsChange,
  highlyRated,
  onHighlyRatedChange,
}: FilterBarProps) {
  return (
    <div className="space-y-2">
      <div className="scroll-tabs" role="tablist" aria-label="Discovery lens">
        <div className="flex min-w-min gap-1">
          {lenses.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={lens === item.id}
              onClick={() => onLensChange(item.id)}
              className={`shrink-0 rounded-md px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 sm:text-[13px] ${
                lens === item.id
                  ? "bg-[#303a4d] text-white dark:bg-app-muted-surface dark:text-app-text"
                  : "bg-app-page text-app-muted hover:text-app-text"
              }`}
            >
              <span className="sm:hidden">{item.short}</span>
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <ToggleChip
          label="Quick reads"
          shortLabel="<250p"
          pressed={quickReads}
          onClick={() => onQuickReadsChange(!quickReads)}
        />
        <ToggleChip
          label="Highly rated"
          shortLabel="4.0+"
          pressed={highlyRated}
          onClick={() => onHighlyRatedChange(!highlyRated)}
        />
      </div>
    </div>
  );
}

function ToggleChip({
  label,
  shortLabel,
  pressed,
  onClick,
}: {
  label: string;
  shortLabel: string;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      title={label}
      className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold ${
        pressed
          ? "border-[#303a4d] bg-app-page text-app-text"
          : "border-app-border bg-app-surface text-app-muted"
      }`}
    >
      <span className="sm:hidden">{shortLabel}</span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}