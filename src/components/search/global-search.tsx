"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useGlobalSearch } from "@/core/search/search-engine";
import { toolRepository } from "@/core/repositories/tool-repository";
import type { ToolDefinition } from "@/types/tool";

export function GlobalSearch() {
  const [allTools, setAllTools] = useState<ToolDefinition[]>([]);
  const { query, setQuery, results, isLoading, clearQuery } = useGlobalSearch({
    tools: allTools,
  });

  useEffect(() => {
    toolRepository.getAll({ limit: 200 }).then((response) => {
      setAllTools(response.results);
    });
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <input
          type="search"
          placeholder="Search tools…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") clearQuery();
          }}
          className="w-full rounded-lg border border-solid border-border bg-background px-4 py-3 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          autoFocus
        />
        {query && results.length > 0 && (
          <div className="absolute z-50 mt-1 w-full rounded-lg border border-solid border-border bg-background shadow-lg max-h-64 overflow-y-auto">
            {results.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="block px-4 py-2 text-sm text-foreground hover:bg-surface-hover"
                onClick={() => clearQuery()}
              >
                {tool.name}
                <span className="text-xs text-muted block mt-1">{tool.description}</span>
              </Link>
            ))}
          </div>
        )}
        {isLoading && (
          <div className="absolute right-3 top-3 h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
        )}
      </div>
    </div>
  );
}
