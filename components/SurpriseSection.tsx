"use client";

import { Gem } from "lucide-react";
import { SectionShell } from "./SectionShell";

interface SurpriseSectionProps {
  onSurprise: () => void;
  loading?: boolean;
  notice?: string | null;
}

export function SurpriseSection({
  onSurprise,
  loading,
  notice,
}: SurpriseSectionProps) {
  return (
    <SectionShell
      id="surprise"
      label="Surprise"
      title="Hidden gem"
      hint="Random hidden gem—filters below optional."
    >
      <button
        type="button"
        onClick={onSurprise}
        disabled={loading}
        className="tpl-button gap-2 sm:w-auto"
      >
        <Gem className="h-4 w-4" aria-hidden />
        {loading ? "Finding…" : "Surprise me"}
      </button>
      {notice ? (
        <p className="mt-2 rounded-lg border border-app-border bg-app-page px-3 py-2 text-xs text-app-text">
          {notice}
        </p>
      ) : null}
    </SectionShell>
  );
}