"use client";

import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  className?: string;
};

export function SearchInput({ value, onChange, placeholder, label, className }: SearchInputProps) {
  return (
    <div className={cn("relative flex h-9 items-center", className)}>
      <Search className="pointer-events-none absolute left-3 size-4 text-ink-subtle" aria-hidden="true" />
      <input
        type="search"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-full w-full rounded-[10px] border border-line bg-surface pl-9 pr-8 text-sm text-ink shadow-card outline-none transition-[border-color,box-shadow] placeholder:text-ink-subtle focus:border-accent/60 focus:ring-4 focus:ring-accent/10 [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute right-1.5 grid size-6 place-items-center rounded-md text-ink-subtle hover:bg-ink/5 hover:text-ink"
          aria-label="Clear search"
        >
          <X className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}
