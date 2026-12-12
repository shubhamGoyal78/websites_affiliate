import { createFileRoute } from "@tanstack/react-router";
import { slugify } from "@/lib/format";

const API_BASE = "http://localhost:3001";

export const Route = createFileRoute("/go/$productSlug/$program")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const productSlug = String(params.productSlug || "").slice(0, 140);
        const programSlug = String(params.program || "").slice(0, 60).toLowerCase();
        if (!productSlug) return new Response("Bad request", { status: 400 });

        let product;
        try {
          const res = await fetch(`${API_BASE}/api/products/${encodeURIComponent(productSlug)}`);
          if (!res.ok) return new Response("Product not found", { status: 404 });
          product = await res.json();
        } catch {
          return new Response("Failed to fetch product", { status: 502 });
        }

        const links = Array.isArray(product.affiliate_links)
          ? product.affiliate_links
          : (() => {
              try {
                return JSON.parse(product.affiliate_links || "[]");
              } catch {
                return [];
              }
            })();

        const link =
          links.find(
            (item) =>
              (item.program_slug || slugify(item.program_name || "")) === programSlug &&
              typeof item.url === "string" &&
              /^https?:\/\//i.test(item.url)
          ) ||
          links.find((item) => typeof item.url === "string" && /^https?:\/\//i.test(item.url));

        if (!link) return new Response("No affiliate link configured", { status: 404 });

        // Fire-and-forget: increment click count on the Express backend
        fetch(`${API_BASE}/api/products/${encodeURIComponent(product.id)}/click`, {
          method: "PATCH",
        }).catch(() => {});

        return new Response(null, {
          status: 302,
          headers: { Location: link.url, "Cache-Control": "no-store" },
        });
      },
    },
  },
});
