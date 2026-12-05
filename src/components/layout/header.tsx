"use client";

import Link from "next/link";
import { useState } from "react";
import { useGlobalSearch } from "@/core/search/search-engine";
import type { ToolDefinition } from "@/types/tool";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/tools", label: "All Tools" },
  { href: "/categories", label: "Categories" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { query, setQuery, results, isLoading, clearQuery } = useGlobalSearch({
    tools: [],
  });

  const handleNavClick = () => {
    setOpen(false);
    if (searchOpen) {
      setSearchOpen(false);
      clearQuery();
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-solid border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="flex h-16 items-center justify-between px-4">
        <Link
          href="/"
          className="flex items-center gap-2"
          aria-label="AI Tool Hub home"
          onClick={handleNavClick}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white text-sm font-bold shadow-sm">
            AI
          </span>
          <span className="text-base font-bold text-foreground tracking-tight">
            AI Tool Hub
          </span>
        </Link>

        <nav className="hidden md:flex md:items-center md:gap-8 text-sm font-medium">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-foreground/80 hover:text-accent transition-colors"
              onClick={handleNavClick}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            className="md:hidden flex h-10 w-10 items-center justify-center rounded-md border border-border text-foreground hover:bg-surface"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => {
              setOpen((prev) => !prev);
              if (searchOpen) setSearchOpen(false);
            }}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              {open ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>

          <button
            className="hidden md:flex h-10 w-10 items-center justify-center rounded-md border border-border text-foreground hover:bg-surface"
            aria-label="Search"
            onClick={() => setSearchOpen((prev) => !prev)}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="md:hidden border-t border-border bg-background p-4">
          <GlobalSearchInput
            query={query}
            setQuery={setQuery}
            results={results}
            isLoading={isLoading}
            clearQuery={clearQuery}
          />
        </div>
      )}

      {open && (
        <div className="md:hidden border-t border-border bg-background">
          <div className="px-4 py-4 space-y-2">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block px-3 py-2 rounded-md text-sm font-medium text-foreground/90 hover:bg-surface-hover hover:text-accent"
                onClick={handleNavClick}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

function GlobalSearchInput({
  query,
  setQuery,
  results,
  isLoading,
  clearQuery,
}: {
  query: string;
  setQuery: (q: string) => void;
  results: ToolDefinition[];
  isLoading: boolean;
  clearQuery: () => void;
}) {
  return (
    <div className="relative">
      <input
        type="search"
        placeholder="Search tools…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") clearQuery();
        }}
        className="w-full rounded-lg border border-solid border-border bg-background px-4 py-2.5 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        autoFocus
      />
      {query && results.length > 0 && (
        <div className="absolute z-50 mt-1 w-full rounded-lg border border-solid border-border bg-background shadow-lg">
          {results.map((tool) => (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              className="block px-4 py-2 text-sm text-foreground hover:bg-surface-hover"
              onClick={() => clearQuery()}
            >
              {tool.name}
            </Link>
          ))}
        </div>
      )}
      {isLoading && (
        <div className="absolute right-3 top-3 h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      )}
    </div>
  );
}
