import { createFileRoute } from "@tanstack/react-router";
import { getSearchResults } from "@/lib/server-fns";
import SiteShell from "@/components/site/SiteShell";
import SiteSearch from "@/components/site/SiteSearch";
import ProductGrid from "@/components/site/ProductGrid";

export const Route = createFileRoute("/search")({
  validateSearch: (search) => ({ q: typeof search.q === "string" ? search.q : "" }),
  loaderDeps: ({ search }) => ({ q: search.q }),
  loader: ({ deps }) => getSearchResults({ data: { q: deps.q || "" } }),
  head: () => ({
    meta: [{ title: "Search | Pickwise" }, { name: "robots", content: "noindex" }],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { categories, settings, products, term } = Route.useLoaderData();
  const { q } = Route.useSearch();

  return (
    <SiteShell categories={categories} settings={settings}>
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-8 lg:py-16">
        <p className="font-display text-[10px] uppercase tracking-[0.26em] text-primary">Search</p>
        <h1 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          {term ? `Results for “${term}”` : "Find a product"}
        </h1>

        <div className="mt-6 max-w-xl">
          <SiteSearch initialValue={q} />
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          {term
            ? `${products.length} matching ${products.length === 1 ? "pick" : "picks"}`
            : "Start typing to search across every category."}
        </p>

        <div className="mt-8">
          <ProductGrid
            products={products}
            emptyMessage="Nothing matched that search."
          />
        </div>
      </div>
    </SiteShell>
  );
}