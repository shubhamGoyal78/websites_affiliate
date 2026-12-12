import { useMemo, useState } from "react";
import ProductCard from "@/components/site/ProductCard";

export default function TopPicks({ categories = [], products = [] }) {
  const [active, setActive] = useState(categories[0]?.slug ?? "");

  const picks = useMemo(
    () => products.filter((product) => product.category === active).slice(0, 3),
    [products, active]
  );

  if (!categories.length) return null;

  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-display text-[10px] uppercase tracking-[0.26em] text-primary">
              Top picks
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              Our pick in every category
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Three picks per shelf, chosen after comparing what is actually available in India today.
          </p>
        </div>

        <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1">
          {categories.map((category) => (
            <button
              key={category.slug}
              type="button"
              onClick={() => setActive(category.slug)}
              className={`whitespace-nowrap rounded-full px-4 py-2 font-display text-[10px] uppercase tracking-[0.14em] transition ${
                active === category.slug
                  ? "bg-foreground text-background"
                  : "border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {picks.map((product) => (
            <ProductCard key={product.id || product.slug} product={product} />
          ))}
          {!picks.length && (
            <p className="col-span-full rounded-lg border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
              Picks for this category are being verified.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}