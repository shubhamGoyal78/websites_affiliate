import { createFileRoute, notFound } from "@tanstack/react-router";
import { getProductPage } from "@/lib/server-fns";
import SiteShell from "@/components/site/SiteShell";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import RatingStars from "@/components/site/RatingStars";
import BuyButtons from "@/components/site/BuyButtons";
import DisclosureNote from "@/components/site/DisclosureNote";
import ShareButtons from "@/components/site/ShareButtons";
import JsonLd from "@/components/site/JsonLd";
import ProductGrid from "@/components/site/ProductGrid";
import ProductGallery from "@/components/product/ProductGallery";
import ProsCons from "@/components/product/ProsCons";
import WishlistButton from "@/components/product/WishlistButton";
import { daysSince, formatDate } from "@/lib/format";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ params }) => {
    const data = await getProductPage({ data: { slug: params.slug } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    const product = loaderData?.product;
    if (!product) return { meta: [{ title: "Product | Pickwise" }] };
    const title = product.seo_title || `${product.title} review & best price in India | Pickwise`;
    const description =
      product.seo_description || product.short_description || `${product.title} — verified price and buying options.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        ...(product.main_image ? [{ property: "og:image", content: product.main_image }] : []),
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { categories, settings, product, category, related } = Route.useLoaderData();
  const stale = (daysSince(product.price_last_updated) ?? 0) > 60;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.short_description || product.seo_description || product.title,
    image: [product.main_image, ...(product.gallery_images || [])].filter(Boolean),
    brand: { "@type": "Brand", name: product.brand || "Unbranded" },
  };

  return (
    <SiteShell categories={categories} settings={settings}>
      <JsonLd data={schema} />
      <div className="mx-auto max-w-7xl px-5 py-8 md:px-8 lg:py-12">
        <Breadcrumbs
          items={[
            ...(category ? [{ label: category.name, href: `/category/${category.slug}` }] : []),
            { label: product.title },
          ]}
        />

        <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <ProductGallery product={product} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                {product.brand}
              </p>
              {product.is_top_pick && (
                <span className="rounded-sm bg-primary/10 px-2 py-1 font-display text-[9px] uppercase tracking-[0.18em] text-primary">
                  Editor's pick
                </span>
              )}
            </div>

            <h1 className="mt-2 font-heading text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl">
              {product.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <RatingStars rating={product.rating} size="lg" />
              {product.best_for && (
                <>
                  <span className="text-border">·</span>
                  <span className="text-sm text-muted-foreground">{product.best_for}</span>
                </>
              )}
            </div>

            <p className="mt-5 font-editorial text-[17px] leading-relaxed text-muted-foreground">
              {product.short_description}
            </p>

            <div className="mt-6 rounded-lg border border-border bg-card p-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="font-display text-3xl font-medium tracking-[-0.02em]">
                    {product.price_display}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Price last verified {formatDate(product.price_last_updated)}
                  </p>
                </div>
                {stale && (
                  <span className="rounded-sm bg-accent/15 px-2 py-1 font-display text-[9px] uppercase tracking-[0.16em] text-accent">
                    Price being re-checked
                  </span>
                )}
              </div>

              <div className="mt-5">
                <BuyButtons product={product} />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <WishlistButton slug={product.slug} />
                <ShareButtons title={product.title} />
              </div>

              <DisclosureNote className="mt-5" text={settings.disclosure_text} />
            </div>

            <div className="mt-8">
              <ProsCons pros={product.pros} cons={product.cons} />
            </div>

            {product.full_description && (
              <div
                className="editorial-prose mt-10"
                dangerouslySetInnerHTML={{ __html: product.full_description }}
              />
            )}
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-16 border-t border-border pt-12">
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em]">
              You may also like
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Other picks from {category?.name || "this category"}.
            </p>
            <div className="mt-6">
              <ProductGrid products={related} />
            </div>
          </section>
        )}
      </div>
    </SiteShell>
  );
}