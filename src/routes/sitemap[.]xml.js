import { createFileRoute } from "@tanstack/react-router";

const API_BASE = "http://localhost:3001";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;

        let products = [];
        let categories = [];
        let posts = [];

        try {
          const [productsRes, categoriesRes, postsRes] = await Promise.all([
            fetch(`${API_BASE}/api/products?status=published&limit=500`),
            fetch(`${API_BASE}/api/categories`),
            fetch(`${API_BASE}/api/blog-posts?status=published&limit=500`),
          ]);
          if (productsRes.ok) products = await productsRes.json();
          if (categoriesRes.ok) categories = await categoriesRes.json();
          if (postsRes.ok) posts = await postsRes.json();
        } catch {
          // Fall through with empty arrays — still return a valid sitemap
        }

        const urls = [
          { loc: `${origin}/`, priority: "1.0" },
          { loc: `${origin}/blog`, priority: "0.8" },
          { loc: `${origin}/about`, priority: "0.4" },
          { loc: `${origin}/contact`, priority: "0.4" },
          { loc: `${origin}/affiliate-disclosure`, priority: "0.3" },
          { loc: `${origin}/privacy`, priority: "0.3" },
          { loc: `${origin}/terms`, priority: "0.3" },
          ...(Array.isArray(categories) ? categories : [])
            .filter((category) => !category.parent_category)
            .map((category) => ({ loc: `${origin}/category/${category.slug}`, priority: "0.8" })),
          ...(Array.isArray(products) ? products : []).map((product) => ({
            loc: `${origin}/product/${product.slug}`,
            priority: "0.7",
            lastmod: product.updated_at || undefined,
          })),
          ...(Array.isArray(posts) ? posts : []).map((post) => ({
            loc: `${origin}/blog/${post.slug}`,
            priority: "0.6",
            lastmod: post.publish_date || undefined,
          })),
        ];

        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (entry) =>
      `  <url><loc>${entry.loc}</loc>${entry.lastmod ? `<lastmod>${String(entry.lastmod).slice(0, 10)}</lastmod>` : ""}<priority>${entry.priority}</priority></url>`
  )
  .join("\n")}
</urlset>`;

        return new Response(body, {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
