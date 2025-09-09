// components/SearchInput.tsx
import React, {
  useState,
  useEffect,
  useRef,
  type KeyboardEvent,
  useCallback,
} from "react";
import type { SearchResult } from "./debounce.type";
import { useDebounce } from "../hooks/Debounce";

interface SearchInputProps {
  placeholder?: string;
  onSelect: (item: SearchResult) => void;
  fetchResults: (query: string) => Promise<SearchResult[]>;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  placeholder = "Search...",
  onSelect,
  fetchResults,
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const lastQueryRef = useRef("");
  const abortControllerRef = useRef<AbortController | null>(null);
  const selectingRef = useRef(false);

  const debouncedSearch = useDebounce(
    useCallback(
      async (searchText: string) => {
        if (searchText.length < 2 || searchText === lastQueryRef.current) {
          setResults([]);
          return;
        }

        // Cancel previous request
        abortControllerRef.current?.abort();
        const controller = new AbortController();
        abortControllerRef.current = controller;

        setLoading(true);
        try {
          const data = await fetchResults(searchText);
          setResults(data);
          lastQueryRef.current = searchText;
        } catch (err) {
          console.error(err);
          setResults([]);
        } finally {
          setLoading(false);
        }
      },
      [fetchResults]
    ),
    500
  );

  useEffect(() => {
    if (query.trim() !== "" && !selectingRef.current) {
      debouncedSearch(query);
    } else if (!selectingRef.current) {
      setResults([]);
      lastQueryRef.current = "";
    }
  }, [query, debouncedSearch]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      setActiveIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      setActiveIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      handleSelect(results[activeIndex]);
    }
  };

  const handleSelect = (item: SearchResult) => {
    selectingRef.current = true;
    onSelect(item);
    setQuery(item.name);
    setResults([]);
    setActiveIndex(-1);
    lastQueryRef.current = item.name;

    // Reset selectingRef in next tick
    setTimeout(() => {
      selectingRef.current = false;
    }, 0);
  };

  return (
    <div className="relative w-full">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="w-full px-4 py-2 pr-10 rounded-2xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
      />
      {query && (
        <button
          type="button"
          onClick={() => {
            setQuery("");
            setResults([]);
            lastQueryRef.current = "";
          }}
          className="absolute right-10 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
        >
          ✕
        </button>
      )}

      {loading && <p className="mt-2 text-gray-500">Searching...</p>}
      {!loading && results.length > 0 && (
        <ul className="mt-2 w-full bg-white border border-gray-200 rounded-2xl shadow-lg max-h-60 overflow-y-auto">
          {results.map((item, idx) => (
            <li
              key={item.id}
              onClick={() => handleSelect(item)}
              className={`px-4 py-2 cursor-pointer hover:bg-blue-100 ${
                idx === activeIndex ? "bg-blue-200" : ""
              }`}
            >
              {item.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
