import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getWishlistProducts } from "@/lib/server-fns";
import SiteShell from "@/components/site/SiteShell";
import ProductGrid from "@/components/site/ProductGrid";
import useWishlist from "@/lib/useWishlist";

export const Route = createFileRoute("/wishlist")({
  ssr: false,
  head: () => ({
    meta: [{ title: "Saved items | Pickwise" }, { name: "robots", content: "noindex" }],
  }),
  component: WishlistPage,
});

function WishlistPage() {
  const { slugs } = useWishlist();
  const [data, setData] = useState({ categories: [], settings: {}, products: [] });
  const [loading, setLoading] = useState(true);
  const key = slugs.join(",");

  useEffect(() => {
    let active = true;
    setLoading(true);
    getWishlistProducts({ data: { slugs } })
      .then((result) => {
        if (active) {
          setData(result);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [key]);

  return (
    <SiteShell categories={data.categories} settings={data.settings}>
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-8 lg:py-16">
        <p className="font-display text-[10px] uppercase tracking-[0.26em] text-primary">
          Saved for later
        </p>
        <h1 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          Your shortlist
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Saved items live in this browser only. Clear your browser data and they disappear.
        </p>

        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div key={item} className="h-64 animate-pulse rounded-lg bg-secondary" />
              ))}
            </div>
          ) : data.products.length ? (
            <ProductGrid products={data.products} />
          ) : (
            <div className="rounded-lg border border-dashed border-border px-6 py-16 text-center">
              <p className="font-heading text-base font-semibold">Nothing saved yet.</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Tap the heart on any product to keep it here.
              </p>
              <Link
                to="/"
                className="mt-6 inline-flex h-11 items-center rounded-md bg-primary px-5 font-display text-[10px] uppercase tracking-[0.16em] text-primary-foreground"
              >
                Browse the picks
              </Link>
            </div>
          )}
        </div>
      </div>
    </SiteShell>
  );
}