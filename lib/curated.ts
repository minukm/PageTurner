import curatedPicksData from "@/data/curatedPicks.json";
import {
  applyDiscoveryLens,
  applyHighlyRatedFilter,
  applyQuickReadsFilter,
} from "./discovery";
import type { BookRecord, CuratedPick, DiscoveryLens } from "./types";
import { getCoverUrl } from "./openLibrary";

export const curatedPicks = curatedPicksData as CuratedPick[];

export function curatedPickToBookRecord(pick: CuratedPick): BookRecord {
  return {
    workKey: pick.workKey ?? `/works/unknown-${pick.id}`,
    title: pick.title,
    authors: [pick.author],
    firstPublishYear: pick.firstPublishYear,
    pageCount: pick.pageCount,
    coverId: pick.coverId,
  };
}

export function getCuratedPicksAsBooks(): BookRecord[] {
  return curatedPicks.map(curatedPickToBookRecord);
}

export function getCuratedWhyNote(pickId: string): string | undefined {
  return curatedPicks.find((p) => p.id === pickId)?.whyReadersLoveIt;
}

export function exportCoverForPick(pick: CuratedPick): string | null {
  return getCoverUrl(pick.coverId, "M");
}

export function filterCuratedPicks(
  picks: CuratedPick[],
  lens: DiscoveryLens,
  quickReads: boolean,
  highlyRated: boolean
): { picks: CuratedPick[]; books: BookRecord[] } {
  let filtered = [...picks];
  if (lens === "classics") {
    filtered = filtered.filter((p) => p.category === "classic");
  } else if (lens === "modern") {
    filtered = filtered.filter((p) => p.category === "modern");
  } else if (lens === "hiddenGems") {
    filtered = filtered.filter((p) => p.category === "hiddenGem");
  }

  let books = filtered.map(curatedPickToBookRecord);
  if (quickReads) books = applyQuickReadsFilter(books);
  if (highlyRated) books = applyHighlyRatedFilter(books);
  if (lens === "all") {
    books = applyDiscoveryLens(books, "all");
  }

  const workKeys = new Set(books.map((b) => b.workKey));
  const alignedPicks = filtered.filter(
    (p) => p.workKey && workKeys.has(p.workKey)
  );

  return { picks: alignedPicks.length ? alignedPicks : filtered, books };
}