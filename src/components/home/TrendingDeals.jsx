import ProductCard from "@/components/site/ProductCard";

export default function TrendingDeals({ products = [] }) {
  return (
    <section id="trending" className="border-b border-border bg-secondary/40">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-display text-[10px] uppercase tracking-[0.26em] text-accent">
              Trending deals
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              What India is buying this week
            </h2>
          </div>
          <a
            href="/search"
            className="font-display text-[10px] uppercase tracking-[0.18em] text-primary transition hover:opacity-70"
          >
            See all picks →
          </a>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}