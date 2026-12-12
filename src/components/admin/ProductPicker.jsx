import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";

export default function ProductPicker({ products = [], selected = [], onAdd, onRemove }) {
  const [query, setQuery] = useState("");

  const matches = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    return products
      .filter((product) => product.title.toLowerCase().includes(term) || (product.brand || "").toLowerCase().includes(term))
      .filter((product) => !selected.includes(product.slug))
      .slice(0, 6);
  }, [products, query, selected]);

  const bySlug = Object.fromEntries(products.map((product) => [product.slug, product]));

  return (
    <div>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search products to embed…"
          className="w-full rounded-md border border-border bg-card py-2 pl-9 pr-3 text-sm focus:border-primary/40 focus:outline-none"
        />
      </div>

      {matches.length > 0 && (
        <div className="mt-1 overflow-hidden rounded-md border border-border bg-popover">
          {matches.map((product) => (
            <button
              key={product.slug}
              type="button"
              onClick={() => {
                onAdd(product.slug);
                setQuery("");
              }}
              className="block w-full border-b border-border px-3 py-2 text-left text-xs last:border-0 hover:bg-secondary"
            >
              <span className="font-medium">{product.title}</span>
              <span className="ml-2 text-muted-foreground">{product.brand}</span>
            </button>
          ))}
        </div>
      )}

      <div className="mt-2 space-y-1">
        {selected.map((slug, index) => (
          <div key={slug} className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2">
            <span className="font-display text-[10px] text-muted-foreground">{index + 1}</span>
            <span className="flex-1 truncate text-xs">{bySlug[slug]?.title || slug}</span>
            <button
              type="button"
              onClick={() => onRemove(slug)}
              aria-label="Remove"
              className="text-muted-foreground hover:text-destructive"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        {!selected.length && (
          <p className="text-[11px] text-muted-foreground">No products embedded yet.</p>
        )}
      </div>
    </div>
  );
}