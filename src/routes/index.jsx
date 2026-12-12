import { createFileRoute } from "@tanstack/react-router";
import { getHome } from "@/lib/server-fns";
import SiteShell from "@/components/site/SiteShell";
import Hero from "@/components/home/Hero";
import CategoryGrid from "@/components/home/CategoryGrid";
import TrendingDeals from "@/components/home/TrendingDeals";
import TopPicks from "@/components/home/TopPicks";
import LatestPosts from "@/components/home/LatestPosts";
import TrustSection from "@/components/home/TrustSection";
import NewsletterSignup from "@/components/home/NewsletterSignup";

export const Route = createFileRoute("/")({
  loader: () => getHome(),
  head: () => ({
    meta: [
      { title: "Pickwise — Curated buys & honest picks for Indian shoppers" },
      {
        name: "description",
        content:
          "Hand-checked product picks across tech, kitchen, home, beauty, fashion, fitness and more. Compare prices at Amazon, Flipkart and Myntra.",
      },
      { property: "og:title", content: "Pickwise — Curated buys for Indian shoppers" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { categories, settings, products, posts } = Route.useLoaderData();
  const mains = categories.filter((category) => !category.parent_category);
  const featured = products.find((product) => product.is_featured) || products[0];
  const trending = products.filter((product) => product.is_trending).slice(0, 4);

  const counts = {};
  products.forEach((product) => {
    counts[product.category] = (counts[product.category] || 0) + 1;
  });

  const stats = [
    { value: String(mains.length), label: "Categories" },
    { value: String(products.length), label: "Products compared" },
    { value: "4", label: "Affiliate partners" },
  ];

  return (
    <SiteShell categories={categories} settings={settings}>
      <Hero categories={categories} featured={featured} stats={stats} />
      <CategoryGrid categories={categories} counts={counts} />
      <TrendingDeals products={trending.length ? trending : products.slice(0, 4)} />
      <TopPicks categories={mains} products={products} />
      <LatestPosts posts={posts} />
      <TrustSection />
      <NewsletterSignup />
    </SiteShell>
  );
}