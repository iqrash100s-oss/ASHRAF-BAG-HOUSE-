"use client";

/* ============================================================
 * Live search — debounced fetch against /api/search (Phase 2:
 * reads PostgreSQL). Enter or "View all results" opens the
 * full search page; picking a result opens Quick View.
 * ============================================================ */
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search, X, PackageSearch, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/types";
import { useSettings } from "@/context/SettingsProvider";
import { useUI } from "@/context/UIProvider";
import { Price } from "@/components/ui/Price";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  autoFocus?: boolean;
  /** Called after a result is chosen (e.g. close mobile overlay). */
  onDone?: () => void;
  className?: string;
}

export function SearchBar({ autoFocus, onDone, className }: SearchBarProps) {
  const { t, locale } = useSettings();
  const { openQuickView } = useUI();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const trimmed = query.trim();

  // Debounced server search.
  useEffect(() => {
    if (!trimmed) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        const data = (await res.json()) as { items?: Product[] };
        setResults(data.items ?? []);
      } catch {
        /* aborted or network error — keep previous results */
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);

  // Close dropdown on outside click.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  const goSearch = (q: string) => {
    if (!q.trim()) return;
    setOpen(false);
    onDone?.();
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  const select = (slug: string) => {
    const found = results.find((p) => p.slug === slug);
    if (found) openQuickView(found);
    setOpen(false);
    setQuery("");
    onDone?.();
  };

  const showPanel = open && trimmed.length > 0;

  return (
    <div ref={wrapRef} className={cn("relative", className)}>
      <div className="relative flex h-11 items-center rounded-full border border-line bg-surface transition focus-within:border-gold">
        <Search className="pointer-events-none absolute start-4 h-4 w-4 text-muted-2" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (results[0] && trimmed.length < 3) select(results[0].slug);
              else goSearch(trimmed);
            }
            if (e.key === "Escape") setOpen(false);
          }}
          placeholder={t.header.searchPlaceholder}
          aria-label={t.header.search}
          className="h-full w-full rounded-full bg-transparent px-4 ps-11 text-sm text-foreground placeholder:text-muted-2 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            aria-label={t.search.clear}
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="absolute end-3 flex h-7 w-7 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {showPanel && (
        <div className="absolute top-[calc(100%+0.5rem)] end-0 z-50 w-full min-w-80 overflow-hidden rounded-2xl border border-line bg-background shadow-2xl animate-fade-up">
          <p className="border-b border-line px-4 py-2.5 text-[11px] font-semibold tracking-wider text-muted-2 uppercase">
            {t.search.results}
          </p>
          {results.length === 0 ? (
            <div className="flex flex-col items-center gap-1.5 px-4 py-7 text-center">
              <PackageSearch className="h-6 w-6 text-muted-2" />
              <p className="text-sm font-medium text-foreground">
                {t.search.noResults.replace("{q}", trimmed)}
              </p>
              <p className="text-xs text-muted">{t.search.noResultsHint}</p>
            </div>
          ) : (
            <ul className="max-h-96 overflow-y-auto py-1.5">
              {results.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => select(p.slug)}
                    className="flex w-full items-center gap-3 px-3 py-2.5 text-start transition hover:bg-surface-2"
                  >
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                      <Image src={p.images[0]} alt="" fill sizes="48px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">
                        {locale === "ar" ? p.nameAr : p.name}
                      </span>
                      <span className="mt-0.5 block">
                        <Price price={p.price} discountPrice={p.discountPrice} size="sm" />
                      </span>
                    </span>
                  </button>
                </li>
              ))}
              <li className="border-t border-line">
                <button
                  type="button"
                  onClick={() => goSearch(trimmed)}
                  className="flex w-full items-center justify-center gap-1.5 px-4 py-3 text-[13px] font-semibold text-gold transition hover:bg-surface-2"
                >
                  {t.search.allResults}
                  <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                </button>
              </li>
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
