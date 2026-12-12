import { toCsv } from "./csv";
import { slugify } from "./format";

export const PRODUCT_COLUMNS = [
  { key: "title", label: "title" },
  { key: "slug", label: "slug" },
  { key: "brand", label: "brand" },
  { key: "category", label: "category" },
  { key: "subcategory", label: "subcategory" },
  { key: "short_description", label: "short_description" },
  { key: "price_display", label: "price_display" },
  { key: "price_value", label: "price_value" },
  { key: "price_last_updated", label: "price_last_updated" },
  { key: "rating", label: "rating" },
  { key: "best_for", label: "best_for" },
  { key: "main_image", label: "main_image" },
  { key: "pros", label: "pros" },
  { key: "cons", label: "cons" },
  { key: "status", label: "status" },
  { key: "amazon_url", label: "amazon_url" },
  { key: "flipkart_url", label: "flipkart_url" },
  { key: "myntra_url", label: "myntra_url" },
  { key: "other_url", label: "other_url" },
];

export function productsToCsv(products) {
  const rows = products.map((product) => {
    const links = product.affiliate_links || [];
    const find = (slug) => links.find((link) => link.program_slug === slug)?.url || "";
    return {
      title: product.title,
      slug: product.slug,
      brand: product.brand,
      category: product.category,
      subcategory: product.subcategory,
      short_description: product.short_description,
      price_display: product.price_display,
      price_value: product.price_value,
      price_last_updated: product.price_last_updated,
      rating: product.rating,
      best_for: product.best_for,
      main_image: product.main_image,
      pros: (product.pros || []).join(" | "),
      cons: (product.cons || []).join(" | "),
      status: product.status,
      amazon_url: find("amazon"),
      flipkart_url: find("flipkart"),
      myntra_url: find("myntra"),
      other_url: find("other"),
    };
  });
  return toCsv(rows, PRODUCT_COLUMNS);
}

const PROGRAMS = [
  { key: "amazon_url", name: "Amazon", slug: "amazon" },
  { key: "flipkart_url", name: "Flipkart", slug: "flipkart" },
  { key: "myntra_url", name: "Myntra", slug: "myntra" },
  { key: "other_url", name: "Other", slug: "other" },
];

export function csvRowToProduct(row) {
  const title = (row.title || "").trim();
  if (!title) return null;

  const links = PROGRAMS.filter((program) => row[program.key])
    .map((program, index) => ({
      program_name: program.name,
      program_slug: program.slug,
      url: row[program.key],
      button_label: `Check latest price on ${program.name}`,
      is_primary: index === 0,
    }));

  return {
    title,
    slug: (row.slug || slugify(title)).trim(),
    brand: row.brand || "",
    category: row.category || "",
    subcategory: row.subcategory || "",
    short_description: row.short_description || "",
    full_description: row.short_description ? `<p>${row.short_description}</p>` : "",
    price_display: row.price_display || "",
    price_value: row.price_value ? Number(row.price_value) : undefined,
    price_last_updated: row.price_last_updated || undefined,
    rating: row.rating ? Number(row.rating) : 4,
    best_for: row.best_for || "",
    main_image: row.main_image || "",
    gallery_images: [],
    pros: row.pros ? row.pros.split("|").map((item) => item.trim()).filter(Boolean) : [],
    cons: row.cons ? row.cons.split("|").map((item) => item.trim()).filter(Boolean) : [],
    tags: [],
    is_featured: false,
    is_top_pick: false,
    is_trending: false,
    status: row.status === "published" ? "published" : "draft",
    affiliate_links: links,
    program_slugs: links.map((link) => link.program_slug),
    click_count: 0,
  };
}