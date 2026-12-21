"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { Search, X } from "lucide-react";
import { searchEntities } from "@/lib/data/atlasData";
import { SOVEREIGNTY_LABELS } from "@/lib/format/entity";

type SearchBoxProps = { onSelect: (id: string) => void };

/**
 * Search by country or territory name (also alternative names and ISO codes).
 * Follows the ARIA combobox pattern: arrow keys move through the
 * suggestions, Enter selects, Escape clears.
 */
export function SearchBox({ onSelect }: SearchBoxProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const listId = useId();

  const results = searchEntities(query);
  const showList = open && query.trim() !== "";

  const choose = (id: string) => {
    onSelect(id);
    setQuery("");
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && results.length > 0) {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp" && results.length > 0) {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === "Enter" && showList && results[activeIndex]) {
      event.preventDefault();
      choose(results[activeIndex].id);
    } else if (event.key === "Escape" && query !== "") {
      // Clear the search without also clearing the map selection.
      event.stopPropagation();
      setQuery("");
      setOpen(false);
    }
  };

  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint"
        strokeWidth={1.5}
        aria-hidden="true"
      />
      <input
        type="text"
        role="combobox"
        aria-label="Search countries and territories"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && results[activeIndex] ? `${listId}-${results[activeIndex].id}` : undefined}
        placeholder="Search a country or territory"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        data-testid="search-input"
        className="w-full rounded-sm border border-line bg-ocean/60 py-2 pr-8 pl-8 text-sm text-ink placeholder:text-ink-faint focus:border-accent/60 focus:outline-none"
      />
      {query !== "" && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => setQuery("")}
          className="absolute top-1/2 right-2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-sm text-ink-faint hover:text-ink"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      )}

      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Search results"
          data-testid="search-results"
          className="absolute top-full right-0 left-0 z-20 mt-1 max-h-72 overflow-y-auto rounded-sm border border-line-strong bg-surface-raised py-1 shadow-lg shadow-black/40"
        >
          {results.length === 0 && (
            <li className="px-3 py-2 text-xs text-ink-faint">No matching country or territory</li>
          )}
          {results.map((entity, index) => (
            <li
              key={entity.id}
              id={`${listId}-${entity.id}`}
              role="option"
              aria-selected={index === activeIndex}
              // mousedown fires before the input's blur closes the list.
              onMouseDown={(event) => {
                event.preventDefault();
                choose(entity.id);
              }}
              onMouseEnter={() => setActiveIndex(index)}
              className={`flex cursor-pointer items-baseline justify-between gap-3 px-3 py-1.5 text-sm ${
                index === activeIndex ? "bg-surface text-ink" : "text-ink-muted"
              }`}
            >
              <span className="truncate">{entity.name}</span>
              <span className="shrink-0 text-[10px] text-ink-faint">{SOVEREIGNTY_LABELS[entity.sovereignty]}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
