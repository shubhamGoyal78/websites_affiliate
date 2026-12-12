import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const API_BASE = 'http://localhost:3001';

const DEFAULT_SETTINGS = {
  site_name: "Pickwise",
  logo_url: "",
  tagline: "Curated buys for Indian shoppers",
  disclosure_text:
    "As an Amazon Associate and affiliate partner, we earn from qualifying purchases.",
  contact_email: "hello@pickwise.in",
  footer_text: "",
  instagram_url: "",
  youtube_url: "",
  x_url: "",
  facebook_url: "",
  analytics_id: "",
};

async function fetchAPI(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}

async function chrome() {
  const [categories, settings, programs] = await Promise.all([
    fetchAPI('/api/categories'),
    fetchAPI('/api/site-settings'),
    fetchAPI('/api/affiliate-programs'),
  ]);
  return {
    categories: categories.filter((item) => item.is_active !== false),
    settings: { ...DEFAULT_SETTINGS, ...settings },
    programs: programs.filter((item) => item.is_active !== false),
  };
}

const SORTS = {
  popular: "-click_count",
  newest: "-created_date",
  rating: "-rating",
  price_low: "price_value",
  price_high: "-price_value",
  featured: "-is_top_pick",
};

export const getHome = createServerFn({ method: "GET" }).handler(async () => {
  const [site, products, posts] = await Promise.all([
    chrome(),
    fetchAPI('/api/products?status=published&sort=-created_date&limit=200'),
    fetchAPI('/api/blog-posts?status=published&sort=-publish_date&limit=4'),
  ]);
  return { ...site, products, posts };
});

export const getCategoryPage = createServerFn({ method: "GET" })
  .validator(
    z.object({
      slug: z.string().max(140),
      sub: z.string().max(140).optional(),
      brand: z.string().max(90).optional(),
      program: z.string().max(60).optional(),
      min: z.number().optional(),
      max: z.number().optional(),
      rating: z.number().optional(),
      sort: z.string().max(20).optional(),
    })
  )
  .handler(async ({ data }) => {
    const site = await chrome();
    const category = site.categories.find(
      (item) => item.slug === data.slug && !item.parent_category
    );
    if (!category) return null;

    const subcategories = site.categories.filter((item) => item.parent_category === data.slug);

    // Build query params
    const params = new URLSearchParams();
    params.append('status', 'published');
    params.append('category', data.slug);
    if (data.sub) params.append('subcategory', data.sub);
    if (data.brand) params.append('brand', data.brand);
    if (data.program) params.append('program_slugs', data.program);
    if (data.rating) params.append('rating', data.rating);
    if (data.min != null) params.append('min', data.min);
    if (data.max != null) params.append('max', data.max);
    params.append('sort', SORTS[data.sort] || SORTS.featured);
    params.append('limit', '60');

    const [products, allProducts] = await Promise.all([
      fetchAPI(`/api/products?${params.toString()}`),
      fetchAPI('/api/products?status=published&limit=200'),
    ]);

    // Get unique brands
    const brands = [...new Set(allProducts.map(p => p.brand).filter(Boolean))].sort();

    return {
      ...site,
      category,
      subcategories,
      products,
      brands,
    };
  });

export const getProductPage = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().max(140) }))
  .handler(async ({ data }) => {
    const site = await chrome();
    const product = await fetchAPI(`/api/products/${data.slug}`);
    if (!product) return null;

    const category = site.categories.find((item) => item.slug === product.category) || null;

    const related = await fetchAPI(
      `/api/products?status=published&category=${product.category}&limit=3&sort=-rating`
    ).then(products => products.filter(p => p.slug !== product.slug));

    return { ...site, product, category, related };
  });

export const getBlogList = createServerFn({ method: "GET" }).handler(async () => {
  const [site, posts] = await Promise.all([
    chrome(),
    fetchAPI('/api/blog-posts?status=published&sort=-publish_date&limit=50'),
  ]);
  return { ...site, posts };
});

export const getBlogPost = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().max(140) }))
  .handler(async ({ data }) => {
    const site = await chrome();
    const post = await fetchAPI(`/api/blog-posts/${data.slug}`);
    if (!post) return null;

    const slugs = Array.from(
      new Set([
        ...(post.roundup_items || []).map((item) => item.product_slug),
        ...(post.comparison_products || []),
        ...(post.related_products || []),
      ])
    ).filter(Boolean);

    const [products, relatedPosts] = await Promise.all([
      slugs.length
        ? fetchAPI(`/api/products?status=published&limit=60`).then(products =>
            products.filter(p => slugs.includes(p.slug))
          )
        : Promise.resolve([]),
      fetchAPI('/api/blog-posts?status=published&sort=-publish_date&limit=3').then(posts =>
        posts.filter(p => p.slug !== post.slug)
      ),
    ]);

    return {
      ...site,
      post,
      products,
      relatedPosts,
    };
  });

export const getSearchResults = createServerFn({ method: "GET" })
  .validator(z.object({ q: z.string().max(120) }))
  .handler(async ({ data }) => {
    const site = await chrome();
    const term = data.q.trim();
    if (!term) return { ...site, products: [], term: "" };

    const products = await fetchAPI(`/api/search?q=${encodeURIComponent(term)}`);

    return { ...site, products, term: data.q };
  });

export const getWishlistProducts = createServerFn({ method: "POST" })
  .validator(z.object({ slugs: z.array(z.string().max(140)).max(60) }))
  .handler(async ({ data }) => {
    const site = await chrome();
    if (!data.slugs.length) return { ...site, products: [] };

    const allProducts = await fetchAPI('/api/products?status=published&limit=200');
    const products = allProducts.filter(p => data.slugs.includes(p.slug));

    return { ...site, products };
  });

export const getStaticPage = createServerFn({ method: "GET" }).handler(async () => {
  return chrome();
});
