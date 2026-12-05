"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ToolDefinition } from "@/types/tool";

export interface UseGlobalSearchProps {
  tools: ToolDefinition[];
  debounceMs?: number;
}

export interface UseGlobalSearchReturn {
  query: string;
  setQuery: (q: string) => void;
  results: ToolDefinition[];
  isLoading: boolean;
  clearQuery: () => void;
}

export function useGlobalSearch({
  tools,
  debounceMs = 150,
}: UseGlobalSearchProps): UseGlobalSearchReturn {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ToolDefinition[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback(
    (q: string) => {
      if (!q || q.trim().length === 0) {
        setResults([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      const searchTerm = q.toLowerCase().trim();

      timerRef.current = setTimeout(() => {
        const filtered = tools.filter((tool) => {
          if (tool.status !== "published") return false;
          return (
            tool.name.toLowerCase().includes(searchTerm) ||
            tool.description.toLowerCase().includes(searchTerm) ||
            tool.keywords.some((k) => k.toLowerCase().includes(searchTerm))
          );
        });

        setResults(filtered);
        setIsLoading(false);
      }, debounceMs);
    },
    [tools, debounceMs]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleQueryChange = useCallback((next: string) => {
    setQuery(next);
    search(next);
  }, [search]);

  const clearQuery = useCallback(() => {
    setQuery("");
    setResults([]);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  return {
    query,
    setQuery: handleQueryChange,
    results,
    isLoading,
    clearQuery,
  };
}
