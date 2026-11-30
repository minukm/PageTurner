"use client";

import { ChevronLeft } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { BookRecord, DiscoveryLens, MoodId } from "@/lib/types";
import type { CuratedPick } from "@/lib/types";
import { filterCuratedPicks } from "@/lib/curated";
import {
  applyHighlyRatedFilter,
  applyQuickReadsFilter,
} from "@/lib/discovery";
import { MOODS } from "@/data/moods";
import { getSupplementalWhyNote } from "@/lib/supplementalCatalog";
import {
  fetchMoods,
  fetchNewReleases,
  fetchSearch,
  fetchSurprise,
} from "@/lib/discoverClient";
import {
  loadShelf,
  saveShelf,
  toggleShelfBook,
  type ShelfEntry,
} from "@/lib/shelf";
import { TemplateHeader } from "./template/TemplateHeader";
import { TemplateFooter } from "./template/TemplateFooter";
import { SearchStrip } from "./SearchStrip";
import { SurpriseSection } from "./SurpriseSection";
import { MoodGrid } from "./MoodGrid";
import { FiltersSection } from "./FiltersSection";
import { BookGrid } from "./BookGrid";
import { BookDetailModal } from "./BookDetailModal";
import { MyShelfDrawer } from "./MyShelfDrawer";

interface DiscoverViewProps {
  curatedPicks: CuratedPick[];
}

type ViewMode = "curated" | "mood" | "search" | "surprise";

function applyClientToggles(
  books: BookRecord[],
  quickReads: boolean,
  highlyRated: boolean
): BookRecord[] {
  let result = books;
  if (quickReads) result = applyQuickReadsFilter(result);
  if (highlyRated) result = applyHighlyRatedFilter(result);
  return result;
}

function apiLens(lens: DiscoveryLens): DiscoveryLens {
  return lens === "newThisWeek" ? "all" : lens;
}

export function DiscoverView({ curatedPicks }: DiscoverViewProps) {

  const whyByWorkKey = useMemo(() => {
    const map: Record<string, string> = {};
    for (const pick of curatedPicks) {
      if (pick.workKey) map[pick.workKey] = pick.whyReadersLoveIt;
    }
    return map;
  }, [curatedPicks]);

  const [shelf, setShelf] = useState<ShelfEntry[]>([]);
  const [shelfOpen, setShelfOpen] = useState(false);
  const [detailBook, setDetailBook] = useState<BookRecord | null>(null);

  const [lens, setLens] = useState<DiscoveryLens>("all");
  const [quickReads, setQuickReads] = useState(false);
  const [highlyRated, setHighlyRated] = useState(false);

  const curatedForFilters = useMemo(
    () => filterCuratedPicks(curatedPicks, apiLens(lens), quickReads, highlyRated),
    [curatedPicks, lens, quickReads, highlyRated]
  );
  const curatedBooks = curatedForFilters.books;

  const [activeMoods, setActiveMoods] = useState<MoodId[]>([]);
  const activeMoodsKey = activeMoods.join(",");
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("curated");

  const [books, setBooks] = useState<BookRecord[]>(curatedBooks);
  const [loading, setLoading] = useState(false);
  const [surpriseLoading, setSurpriseLoading] = useState(false);
  const [surpriseNotice, setSurpriseNotice] = useState<string | null>(null);
  const [searchNotice, setSearchNotice] = useState<string | null>(null);
  const [searchWhyNotes, setSearchWhyNotes] = useState<Record<string, string>>(
    {}
  );
  /** Mobile only: false = page 1 (controls), true = page 2 (picks). */
  const [mobileShowPicks, setMobileShowPicks] = useState(false);

  const filterOpts = useMemo(
    () => ({ lens: apiLens(lens), quickReads, highlyRated }),
    [lens, quickReads, highlyRated]
  );

  useEffect(() => {
    setShelf(loadShelf());
  }, []);

  useEffect(() => {
    saveShelf(shelf);
  }, [shelf]);

  const shelfKeys = useMemo(
    () => new Set(shelf.map((e) => e.workKey)),
    [shelf]
  );

  const loadMoods = useCallback(
    async (moodIds: MoodId[]) => {
      if (moodIds.length === 0) return;
      setLoading(true);
      try {
        const result = await fetchMoods(moodIds, filterOpts);
        setBooks(result);
      } finally {
        setLoading(false);
      }
    },
    [filterOpts]
  );

  const loadSearch = useCallback(
    async (q: string) => {
      if (!q.trim()) {
        setBooks(curatedBooks);
        setViewMode("curated");
        setSearchNotice(null);
        setSearchWhyNotes({});
        return;
      }
      setLoading(true);
      try {
        const result = await fetchSearch(q, filterOpts);
        setBooks(result.books);
        const why: Record<string, string> = {};
        for (const book of result.books) {
          const note = getSupplementalWhyNote(book.workKey);
          if (note) why[book.workKey] = note;
        }
        setSearchWhyNotes(why);
        const parts: string[] = [];
        if (result.hint) parts.push(result.hint);
        if (result.sourcesUsed?.length) {
          parts.push(`Sources: ${result.sourcesUsed.join(", ")}.`);
        }
        if (result.filteredOut) {
          parts.push(
            "Your lens or toggles hid every match—we’re showing unfiltered results. Try All or Broaden filters."
          );
        } else if (
          result.resolvedQuery &&
          result.resolvedQuery.toLowerCase() !== q.trim().toLowerCase()
        ) {
          parts.push(`Showing results for “${result.resolvedQuery}”.`);
        }
        setSearchNotice(parts.length ? parts.join(" ") : null);
      } finally {
        setLoading(false);
      }
    },
    [curatedBooks, filterOpts]
  );

  const loadNewThisWeek = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchNewReleases(40);
      setBooks(applyClientToggles(list, quickReads, highlyRated));
    } finally {
      setLoading(false);
    }
  }, [quickReads, highlyRated]);

  useEffect(() => {
    if (viewMode === "mood" && activeMoods.length > 0) {
      loadMoods(activeMoods);
    } else if (viewMode === "search") {
      loadSearch(searchQuery);
    } else if (viewMode === "curated" && lens === "newThisWeek") {
      loadNewThisWeek();
    } else if (viewMode === "curated") {
      setBooks(curatedBooks);
    }
  }, [
    viewMode,
    activeMoodsKey,
    searchQuery,
    lens,
    filterOpts,
    loadMoods,
    loadSearch,
    loadNewThisWeek,
    curatedBooks,
  ]);

  const handleLensChange = (next: DiscoveryLens) => {
    setLens(next);
    if (next === "newThisWeek") {
      setViewMode("curated");
      setActiveMoods([]);
      setSearchInput("");
      setSearchQuery("");
      setSearchNotice(null);
    }
  };

  const returnToCuratedView = useCallback(() => {
    if (lens === "newThisWeek") {
      void loadNewThisWeek();
    } else {
      setBooks(curatedBooks);
    }
    setViewMode("curated");
  }, [lens, loadNewThisWeek, curatedBooks]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);
    if (!value.trim()) {
      setSearchQuery("");
      setViewMode("curated");
      return;
    }
    setSearchQuery(value.trim());
    setViewMode("search");
    setActiveMoods([]);
  }, []);

  const handleSearchSubmit = () => {
    if (searchInput.trim()) {
      setSearchQuery(searchInput.trim());
      setViewMode("search");
    }
  };

  const handleToggleMood = (id: MoodId) => {
    const next = activeMoods.includes(id)
      ? activeMoods.filter((m) => m !== id)
      : [...activeMoods, id];
    setActiveMoods(next);
    if (next.length === 0) {
      returnToCuratedView();
    } else {
      setViewMode("mood");
    }
    setSearchInput("");
    setSearchQuery("");
    setSearchNotice(null);
  };

  const handleClearMoods = () => {
    setActiveMoods([]);
    returnToCuratedView();
    setSearchNotice(null);
  };

  const scrollToId = (id: string) => {
    const isMobile =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 1023px)").matches;

    if (id === "top") {
      if (isMobile) setMobileShowPicks(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (id === "results") {
      if (isMobile) {
        setMobileShowPicks(true);
        requestAnimationFrame(() => {
          document
            .querySelector(".app-results-scroll")
            ?.scrollTo({ top: 0, behavior: "smooth" });
        });
        return;
      }
      document
        .querySelector(".app-results-scroll")
        ?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSurprise = async () => {
    setSurpriseLoading(true);
    setViewMode("surprise");
    setActiveMoods([]);
    setSearchNotice(null);
    setSurpriseNotice(null);
    try {
      const result = await fetchSurprise(filterOpts);
      setBooks(result);
      if (result.length === 0) {
        setSurpriseNotice(
          "No hidden gem matched your toggles—we’ll try again with looser rules when Open Library has sparse data. Turn off Quick Reads and Highly Rated, or tap Surprise again."
        );
      }
      scrollToId("results");
    } catch {
      setSurpriseNotice(
        "Could not fetch a surprise pick right now—check your connection and try again."
      );
      setBooks([]);
      scrollToId("results");
    } finally {
      setSurpriseLoading(false);
    }
  };

  const broadenFilters = () => {
    setLens("all");
    setQuickReads(false);
    setHighlyRated(false);
  };

  const handleToggleShelf = (book: BookRecord) => {
    setShelf((prev) => toggleShelfBook(book, prev));
  };

  const handleFindSimilar = (subjects: string[]) => {
    const q = subjects.slice(0, 3).join(" ");
    setSearchInput(q);
    setSearchQuery(q);
    setViewMode("search");
    setDetailBook(null);
  };

  const supplementalWhyForBooks = useMemo(() => {
    const map: Record<string, string> = {};
    for (const book of books) {
      const note = getSupplementalWhyNote(book.workKey);
      if (note) map[book.workKey] = note;
    }
    return map;
  }, [books]);

  const sectionTitle =
    viewMode === "curated" && lens === "newThisWeek"
      ? "New this week"
      : viewMode === "curated"
        ? "Community picks"
        : viewMode === "mood"
          ? activeMoods.length > 1
            ? `Mood mix (${activeMoods.length})`
            : activeMoods.length === 1
              ? (MOODS.find((m) => m.id === activeMoods[0])?.title ??
                "Mood matches")
              : "Mood matches"
          : viewMode === "surprise"
            ? "Surprise pick"
            : "Search results";

  const curatedLoading =
    viewMode === "curated" && lens === "newThisWeek" && loading;

  return (
    <div className="app-shell">
      <TemplateHeader
        shelfCount={shelf.length}
        onOpenShelf={() => setShelfOpen(true)}
        onScrollTo={scrollToId}
      />
      <main
        className={`app-main ${mobileShowPicks ? "app-main--mobile-picks" : ""}`}
      >
        <aside
          className={`app-sidebar ${mobileShowPicks ? "max-lg:hidden" : ""}`}
          aria-label="Discovery controls"
        >
          <div className="app-sidebar-panel app-mobile-controls">
            <div className="app-mobile-controls-scroll flex flex-col gap-2.5">
              <SearchStrip
                searchValue={searchInput}
                onSearchChange={handleSearchChange}
                onSearchSubmit={handleSearchSubmit}
              />
              <SurpriseSection
                onSurprise={handleSurprise}
                loading={surpriseLoading}
                notice={
                  viewMode === "surprise" && surpriseNotice
                    ? surpriseNotice
                    : null
                }
              />
              <MoodGrid
                activeMoodIds={activeMoods}
                onToggleMood={handleToggleMood}
                onClearMoods={handleClearMoods}
              />
              <FiltersSection
                lens={lens}
                onLensChange={handleLensChange}
                quickReads={quickReads}
                onQuickReadsChange={setQuickReads}
                highlyRated={highlyRated}
                onHighlyRatedChange={setHighlyRated}
              />
            </div>
            <div className="app-mobile-picks-bar lg:hidden">
              <button
                type="button"
                onClick={() => setMobileShowPicks(true)}
                className="tpl-button w-full text-sm"
              >
                View picks
              </button>
            </div>
          </div>
        </aside>

        <section
          id="results"
          className={`app-results ${mobileShowPicks ? "app-results--mobile-pane" : "max-lg:hidden"} lg:flex`}
        >
          <div className="app-card">
            <header className="mb-3 shrink-0 border-b border-app-border pb-2.5">
              <button
                type="button"
                onClick={() => setMobileShowPicks(false)}
                className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-app-accent lg:hidden"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden />
                Back to filters
              </button>
              <p className="app-section-label">Picks</p>
              <h3 className="app-heading mt-0.5">{sectionTitle}</h3>
            </header>
            <div className="app-results-scroll">
              {viewMode === "search" && searchNotice && (
                <p className="mb-2 rounded-lg border border-app-border bg-app-page px-2.5 py-2 text-xs text-app-text">
                  {searchNotice}
                </p>
              )}
              <BookGrid
                books={books}
                loading={
                  viewMode === "curated"
                    ? curatedLoading
                    : loading || surpriseLoading
                }
                whyNotes={{
                  ...whyByWorkKey,
                  ...searchWhyNotes,
                  ...supplementalWhyForBooks,
                }}
                shelfKeys={shelfKeys}
                onWhyRead={setDetailBook}
                onToggleShelf={handleToggleShelf}
                onBroadenFilters={
                  viewMode === "curated" ? undefined : broadenFilters
                }
                emptyMessage={
                  viewMode === "surprise"
                    ? "Nothing in the pool this round—turn off Quick Reads / Highly Rated or try again."
                    : viewMode === "search"
                      ? "No matches—check spelling or broaden filters."
                      : lens === "newThisWeek"
                        ? "No new releases matched your toggles—try turning off Quick Reads or Highly Rated."
                        : undefined
                }
              />
            </div>
          </div>
        </section>
      </main>
      <TemplateFooter
        className={mobileShowPicks ? "" : "max-lg:hidden"}
      />
      <BookDetailModal
        book={detailBook}
        whyNote={
          detailBook?.workKey
            ? whyByWorkKey[detailBook.workKey] ??
              searchWhyNotes[detailBook.workKey] ??
              supplementalWhyForBooks[detailBook.workKey]
            : undefined
        }
        onClose={() => setDetailBook(null)}
        onFindSimilar={handleFindSimilar}
        onToggleShelf={handleToggleShelf}
        onShelf={detailBook ? shelfKeys.has(detailBook.workKey) : false}
      />
      <MyShelfDrawer
        open={shelfOpen}
        onClose={() => setShelfOpen(false)}
        shelf={shelf}
        onShelfChange={setShelf}
      />
    </div>
  );
}