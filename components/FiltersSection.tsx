"use client";

import { FilterBar } from "./FilterBar";
import { SectionShell } from "./SectionShell";
import type { DiscoveryLens } from "@/lib/types";

interface FiltersSectionProps {
  lens: DiscoveryLens;
  onLensChange: (lens: DiscoveryLens) => void;
  quickReads: boolean;
  onQuickReadsChange: (v: boolean) => void;
  highlyRated: boolean;
  onHighlyRatedChange: (v: boolean) => void;
}

export function FiltersSection(props: FiltersSectionProps) {
  return (
    <SectionShell id="filters" label="Filters" title="Lens & toggles">
      <FilterBar {...props} />
    </SectionShell>
  );
}