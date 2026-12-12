import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { getCategoryPage } from "@/lib/server-fns";
import SiteShell from "@/components/site/SiteShell";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import ProductGrid from "@/components/site/ProductGrid";
import CategoryFilters from "@/components/site/CategoryFilters";

const asText = (value) => (typeof value === "string" && value ? value : undefined);

export const Route = createFileRoute("/category/$slug")({
  validateSearch: (search) => ({
    sub: asText(search.sub),
    brand: asText(search.brand),
    program: asText(search.program),
    min: asText(search.min),
    max: asText(search.max),
    rating: asText(search.rating),
    sort: asText(search.sort),
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ params, deps }) => {
    const data = await getCategoryPage({
      data: {
        slug: params.slug,
        sub: deps.sub,
        brand: deps.brand,
        program: deps.program,
        min: deps.min ? Number(deps.min) : undefined,
        max: deps.max ? Number(deps.max) : undefined,
        rating: deps.rating ? Number(deps.rating) : undefined,
        sort: deps.sort,
      },
    });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    const category = loaderData?.category;
    const title = category ? `${category.name} — best picks in India | Pickwise` : "Category | Pickwise";
    const description =
      category?.description ||
      "Hand-checked product picks with prices compared across Amazon, Flipkart and more.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { categories, programs, settings, category, subcategories, products, brands } =
    Route.useLoaderData();
  const search = Route.useSearch();

  return (
    <SiteShell categories={categories} settings={settings}>
      <div className="mx-auto max-w-7xl px-5 py-10 md:px-8 lg:py-14">
        <Breadcrumbs items={[{ label: category.name }]} />

        <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-8">
          <div>
            <h1 className="font-heading text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              {category.name}
            </h1>
            <p className="mt-3 max-w-2xl font-editorial text-[16px] leading-relaxed text-muted-foreground">
              {category.description}
            </p>
          </div>
          <p className="font-display text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            {products.length} {products.length === 1 ? "pick" : "picks"}
          </p>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-28">
              <CategoryFilters
                slug={category.slug}
                subcategories={subcategories}
                brands={brands}
                programs={programs.map((item) => ({ slug: item.slug, name: item.name }))}
                search={search}
              />
            </div>
          </aside>

          <div className="lg:col-span-9">
            <ProductGrid
              products={products}
              emptyMessage={`No ${category.name.toLowerCase()} picks match those filters yet.`}
            />

            {subcategories.length > 0 && (
              <div className="mt-10 rounded-lg border border-border bg-secondary/40 p-6">
                <p className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  Explore subcategories
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {subcategories.map((item) => (
                    <Link
                      key={item.slug}
                      to="/category/$slug"
                      params={{ slug: category.slug }}
                      search={{ sub: item.slug }}
                      className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs text-muted-foreground transition hover:text-foreground"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </SiteShell>
  );
}