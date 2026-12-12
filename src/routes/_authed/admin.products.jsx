const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Image } from "@/components/ui/image";
import { AlertTriangle, Copy, Download, Plus, RefreshCw, Search, Trash2, Upload } from "lucide-react";
import { csvRowToProduct, productsToCsv } from "@/lib/product-csv";
import { parseCsv, downloadFile } from "@/lib/csv";
import { daysSince, formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/products")({
  head: () => ({ meta: [{ title: "Products | Pickwise admin" }, { name: "robots", content: "noindex" }] }),
  component: ProductsPage,
});

const FILTERS = [
  { key: "all", label: "All" },
  { key: "published", label: "Published" },
  { key: "draft", label: "Drafts" },
  { key: "stale", label: "Price 60+ days old" },
  { key: "broken", label: "Link issues" },
];

function hasLinkIssue(product) {
  const links = product.affiliate_links || [];
  if (!links.length) return true;
  return links.some((link) => !link.url || !/^https?:\/\//i.test(link.url));
}

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const load = async () => {
    const page = await db.entities.Product.list({ sort: "-created_date", limit: 300 });
    setProducts(page.items || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const staleCount = products.filter((product) => (daysSince(product.price_last_updated) ?? 0) > 60).length;
  const brokenCount = products.filter(hasLinkIssue).length;

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return products.filter((product) => {
      if (term && !`${product.title} ${product.brand}`.toLowerCase().includes(term)) return false;
      if (filter === "published") return product.status === "published";
      if (filter === "draft") return product.status !== "published";
      if (filter === "stale") return (daysSince(product.price_last_updated) ?? 0) > 60;
      if (filter === "broken") return hasLinkIssue(product);
      return true;
    });
  }, [products, query, filter]);

  const patch = async (product, data) => {
    setProducts((current) =>
      current.map((item) => (item.id === product.id ? { ...item, ...data } : item))
    );
    await db.entities.Product.update(product.id, data);
  };

  const duplicate = async (product) => {
    const { id, created_date, updated_date, created_by_id, ...rest } = product;
    await db.entities.Product.create({
      ...rest,
      title: `${product.title} (copy)`,
      slug: `${product.slug}-copy-${Date.now().toString().slice(-4)}`,
      status: "draft",
      click_count: 0,
    });
    await load();
  };

  const remove = async (product) => {
    if (!window.confirm(`Delete “${product.title}”? This cannot be undone.`)) return;
    await db.entities.Product.delete(product.id);
    setProducts((current) => current.filter((item) => item.id !== product.id));
  };

  const exportCsv = () => {
    downloadFile(`pickwise-products-${new Date().toISOString().slice(0, 10)}.csv`, productsToCsv(products));
  };

  const importCsv = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setMessage("");
    try {
      const text = await file.text();
      const rows = parseCsv(text).map(csvRowToProduct).filter(Boolean);
      if (!rows.length) {
        setMessage("No valid rows found. Check the header row.");
        return;
      }
      await db.entities.Product.bulkCreate(rows);
      await load();
      setMessage(`Imported ${rows.length} products.`);
    } catch (err) {
      setMessage("Import failed. Check the CSV format and try again.");
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.02em]">Products</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {products.length} products · {staleCount} need a price check · {brokenCount} have link issues
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-3 font-display text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition hover:text-foreground"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-border px-3 font-display text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition hover:text-foreground">
            {busy ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            Import CSV
            <input type="file" accept=".csv" className="hidden" onChange={importCsv} disabled={busy} />
          </label>
          <Link
            to="/admin/products/$id"
            params={{ id: "new" }}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 font-display text-[10px] uppercase tracking-[0.14em] text-primary-foreground"
          >
            <Plus className="h-3.5 w-3.5" /> New product
          </Link>
        </div>
      </div>

      {message && (
        <p className="rounded-md border border-border bg-secondary/60 px-4 py-3 text-sm">{message}</p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products…"
            className="w-full rounded-md border border-border bg-card py-2 pl-9 pr-3 text-sm focus:border-primary/40 focus:outline-none"
          />
        </div>
        {FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={`rounded-full px-3 py-1.5 text-xs transition ${
              filter === item.key
                ? "bg-foreground text-background"
                : "border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-sm">
            <thead>
              <tr className="bg-secondary/50">
                {["Product", "Category", "Price", "Clicks", "Live", "Featured", ""].map((head) => (
                  <th
                    key={head}
                    className="border-b border-border px-4 py-3 text-left font-display text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((product) => {
                const stale = (daysSince(product.price_last_updated) ?? 0) > 60;
                const issue = hasLinkIssue(product);
                return (
                  <tr key={product.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-12 shrink-0 overflow-hidden rounded bg-secondary">
                          {product.main_image && (
                            <Image
                              src={product.main_image}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            to="/admin/products/$id"
                            params={{ id: product.id }}
                            className="line-clamp-1 font-medium hover:text-primary"
                          >
                            {product.title}
                          </Link>
                          <p className="text-[11px] text-muted-foreground">{product.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{product.category}</td>
                    <td className="px-4 py-3">
                      <p className="font-display text-xs">{product.price_display}</p>
                      <p className={`text-[11px] ${stale ? "text-accent" : "text-muted-foreground"}`}>
                        {stale ? "Needs update · " : ""}
                        {formatDate(product.price_last_updated)}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-display text-xs">{product.click_count || 0}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() =>
                          patch(product, {
                            status: product.status === "published" ? "draft" : "published",
                          })
                        }
                        className={`rounded-full px-2.5 py-1 font-display text-[9px] uppercase tracking-[0.12em] ${
                          product.status === "published"
                            ? "bg-primary/10 text-primary"
                            : "bg-secondary text-muted-foreground"
                        }`}
                      >
                        {product.status === "published" ? "Live" : "Draft"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => patch(product, { is_featured: !product.is_featured })}
                        className={`rounded-full px-2.5 py-1 font-display text-[9px] uppercase tracking-[0.12em] ${
                          product.is_featured ? "bg-accent/15 text-accent" : "bg-secondary text-muted-foreground"
                        }`}
                      >
                        {product.is_featured ? "Featured" : "No"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {issue && (
                          <span title="Missing or invalid affiliate link">
                            <AlertTriangle className="h-3.5 w-3.5 text-accent" />
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => duplicate(product)}
                          aria-label="Duplicate"
                          className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(product)}
                          aria-label="Delete"
                          className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {!visible.length && !loading && (
          <p className="px-5 py-12 text-center text-sm text-muted-foreground">
            No products match this view.
          </p>
        )}
        {loading && <p className="px-5 py-12 text-center text-sm text-muted-foreground">Loading…</p>}
      </div>
    </div>
  );
}