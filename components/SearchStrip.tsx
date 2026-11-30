"use client";

import { Search } from "lucide-react";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { SectionShell } from "./SectionShell";

export interface SearchStripHandle {
  focus: () => void;
}

interface SearchStripProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
}

export const SearchStrip = forwardRef<SearchStripHandle, SearchStripProps>(
  function SearchStrip(
    { searchValue, onSearchChange, onSearchSubmit },
    ref
  ) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [local, setLocal] = useState(searchValue);

    useImperativeHandle(ref, () => ({
      focus: () => inputRef.current?.focus(),
    }));

    useEffect(() => {
      setLocal(searchValue);
    }, [searchValue]);

    useEffect(() => {
      const timer = setTimeout(() => onSearchChange(local), 400);
      return () => clearTimeout(timer);
    }, [local, onSearchChange]);

    return (
      <SectionShell
        id="top"
        label="Search"
        title="Find books"
        hint="Federated catalog search."
      >
        <div id="discover" className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-app-muted"
            aria-hidden
          />
          <input
            ref={inputRef}
            type="search"
            value={local}
            onChange={(e) => setLocal(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onSearchSubmit()}
            placeholder='Title or author…'
            className="w-full rounded-lg border border-app-border bg-app-page py-2.5 pl-9 pr-3 text-sm text-app-text outline-none placeholder:text-app-muted focus:border-[#303a4d] focus:ring-1 focus:ring-[#303a4d]/20 dark:bg-app-bg"
            aria-label="Search books"
          />
        </div>
      </SectionShell>
    );
  }
);