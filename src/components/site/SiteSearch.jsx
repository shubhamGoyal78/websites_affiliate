import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { getSearchResults } from "@/lib/server-fns";

export default function SiteSearch({ size = "md", initialValue = "" }) {
  const navigate = useNavigate();
  const [q, setQ] = useState(initialValue);
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const blurTimer = useRef(null);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const data = await getSearchResults({ data: { q: term } });
        setSuggestions((data.products || []).slice(0, 5));
      } catch {
        setSuggestions([]);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [q]);

  const submit = (event) => {
    event.preventDefault();
    setOpen(false);
    navigate({ to: "/search", search: { q: q.trim() } });
  };

  const showList = open && suggestions.length > 0;

  return (
    <form onSubmit={submit} className="relative w-full">
      <Search
        className={cn(
          "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground",
          size === "lg" ? "h-5 w-5" : "h-4 w-4"
        )}
      />
      <input
        type="search"
        value={q}
        onChange={(event) => {
          setQ(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          blurTimer.current = setTimeout(() => setOpen(false), 150);
        }}
        placeholder="Search earbuds, air fryers, hosting…"
        aria-label="Search products and guides"
        autoComplete="off"
        className={cn(
          "w-full rounded-lg border border-border bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] placeholder:text-muted-foreground focus:border-primary/40 focus:outline-none",
          size === "lg" ? "h-14 pl-12 pr-28 text-base" : "h-11 pl-10 pr-24 text-sm"
        )}
      />
      <button
        type="submit"
        className={cn(
          "absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md bg-primary font-display uppercase tracking-[0.14em] text-primary-foreground transition hover:opacity-90",
          size === "lg" ? "h-11 px-5 text-[11px]" : "h-8 px-3 text-[10px]"
        )}
      >
        Search
      </button>

      {showList && (
        <div
          className="absolute inset-x-0 top-full z-50 mt-1.5 overflow-hidden rounded-lg border border-border bg-popover shadow-[0_24px_50px_-24px_rgba(0,0,0,0.35)]"
          onMouseDown={() => clearTimeout(blurTimer.current)}
        >
          {suggestions.map((product) => (
            <Link
              key={product.slug}
              to="/product/$slug"
              params={{ slug: product.slug }}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 border-b border-border px-3 py-2.5 last:border-0 hover:bg-secondary"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{product.title}</span>
                <span className="block text-[11px] text-muted-foreground">
                  {product.brand} · {product.price_display}
                </span>
              </span>
            </Link>
          ))}
          <button
            type="submit"
            className="block w-full bg-secondary/50 px-3 py-2.5 text-left font-display text-[10px] uppercase tracking-[0.14em] text-primary"
          >
            See all results for “{q.trim()}”
          </button>
        </div>
      )}
    </form>
  );
}