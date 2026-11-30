"use client";

import { MOODS } from "@/data/moods";
import type { MoodId } from "@/lib/types";
import { X } from "lucide-react";
import { SectionShell } from "./SectionShell";

interface MoodGridProps {
  activeMoodIds: MoodId[];
  onToggleMood: (id: MoodId) => void;
  onClearMoods: () => void;
}

export function MoodGrid({
  activeMoodIds,
  onToggleMood,
  onClearMoods,
}: MoodGridProps) {
  const selected = new Set(activeMoodIds);

  return (
    <SectionShell
      id="moods"
      label="Moods"
      title="Mix vibes"
      hint="Select one or more. Tap again to remove."
    >
      {activeMoodIds.length > 0 && (
        <button
          type="button"
          onClick={onClearMoods}
          className="mb-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-app-accent"
        >
          <X className="h-3 w-3" aria-hidden />
          Clear ({activeMoodIds.length})
        </button>
      )}
      <ul className="grid grid-cols-2 gap-1.5 lg:grid-cols-2">
        {MOODS.map((mood) => {
          const isOn = selected.has(mood.id);
          return (
            <li key={mood.id} className="flex">
              <button
                type="button"
                onClick={() => onToggleMood(mood.id)}
                aria-pressed={isOn}
                title={mood.subtitle}
                className={`flex h-14 w-full items-center gap-1.5 rounded-md border px-2 text-left transition ${
                  isOn
                    ? "border-[#303a4d] bg-app-page dark:border-[#e5e7eb]"
                    : "border-app-border bg-app-surface hover:border-app-muted"
                }`}
              >
                <span className="shrink-0 text-base leading-none" aria-hidden>
                  {mood.emoji}
                </span>
                <span className="line-clamp-2 min-h-0 min-w-0 flex-1 text-[11px] font-semibold leading-snug text-app-text">
                  {mood.title}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </SectionShell>
  );
}