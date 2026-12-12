const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";

import { ArrowLeft, Save } from "lucide-react";
import ImageField from "@/components/admin/ImageField";
import RichTextEditor from "@/components/admin/RichTextEditor";
import AffiliateLinksEditor from "@/components/admin/AffiliateLinksEditor";
import { slugify } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/products/$id")({
  head: () => ({ meta: [{ title: "Product editor | Pickwise admin" }, { name: "robots", content: "noindex" }] }),
  component: ProductEditor,
});

const EMPTY = {
  title: "",
  slug: "",
  brand: "",
  category: "",
  subcategory: "",
  short_description: "",
  full_description: "",
  main_image: "",
  gallery_images: [],
  rating: 4,
  best_for: "",
  price_display: "",
  price_value: "",
  price_last_updated: new Date().toISOString().slice(0, 10),
  pros: [],
  cons: [],
  tags: [],
  is_featured: false,
  is_top_pick: false,
  is_trending: false,
  status: "draft",
  affiliate_links: [],
  seo_title: "",
  seo_description: "",
};

const input =
  "w-full rounded-md border border-border bg-card px-3 py-2 text-sm focus:border-primary/40 focus:outline-none";
const label = "font-display text-[10px] uppercase tracking-[0.16em] text-muted-foreground";

function ProductEditor() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const isNew = id === "new";

  const [form, setForm] = useState(isNew ? EMPTY : null);
  const [categories, setCategories] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const [categoryPage, programPage] = await Promise.all([
        db.entities.Category.list({ sort: "display_order", limit: 200 }),
        db.entities.AffiliateProgram.list({ sort: "display_order", limit: 50 }),
      ]);
      setCategories(categoryPage.items || []);
      setPrograms(programPage.items || []);
      if (!isNew) {
        const record = await db.entities.Product.get(id);
        setForm({ ...EMPTY, ...record, price_value: record.price_value ?? "" });
      }
    };
    load();
  }, [id, isNew]);

  const set = (patch) => setForm((current) => ({ ...current, ...patch }));

  const save = async () => {
    if (!form.title.trim()) {
      setError("A title is required.");
      return;
    }
    setSaving(true);
    setError("");

    const links = (form.affiliate_links || []).filter((link) => link.url || link.program_slug);
    const payload = {
      ...form,
      slug: (form.slug || slugify(form.title)).trim(),
      rating: Number(form.rating) || 0,
      price_value: form.price_value === "" ? undefined : Number(form.price_value),
      affiliate_links: links,
      program_slugs: links.map((link) => link.program_slug),
    };
    delete payload.id;
    delete payload.created_date;
    delete payload.updated_date;
    delete payload.created_by_id;

    try {
      if (isNew) {
        const created = await db.entities.Product.create(payload);
        navigate({ to: "/admin/products/$id", params: { id: created.id } });
      } else {
        await db.entities.Product.update(id, payload);
        navigate({ to: "/admin/products" });
      }
    } catch (err) {
      setError("Could not save. Check the fields and try again.");
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <p className="text-sm text-muted-foreground">Loading product…</p>;

  const mains = categories.filter((category) => !category.parent_category);
  const subs = categories.filter((category) => category.parent_category === form.category);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/products"
            className="grid h-9 w-9 place-items-center rounded-md border border-border text-muted-foreground"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="font-heading text-xl font-semibold tracking-[-0.02em]">
              {isNew ? "New product" : form.title}
            </h1>
            <p className="text-[11px] text-muted-foreground">
              {isNew ? "Fill in the details and save as draft." : `Slug: /product/${form.slug}`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 font-display text-[10px] uppercase tracking-[0.14em] text-primary-foreground disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" /> {saving ? "Saving…" : "Save product"}
        </button>
      </div>

      {error && (
        <p className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className={label}>Title</span>
                <input
                  value={form.title}
                  onChange={(event) => set({ title: event.target.value })}
                  className={`mt-1 ${input}`}
                  placeholder="boAt Airdopes 141 TWS Earbuds"
                />
              </label>
              <label className="block">
                <span className={label}>Slug</span>
                <input
                  value={form.slug}
                  onChange={(event) => set({ slug: event.target.value })}
                  onBlur={() => !form.slug && set({ slug: slugify(form.title) })}
                  className={`mt-1 ${input}`}
                  placeholder="boat-airdopes-141"
                />
              </label>
              <label className="block">
                <span className={label}>Brand</span>
                <input
                  value={form.brand}
                  onChange={(event) => set({ brand: event.target.value })}
                  className={`mt-1 ${input}`}
                  placeholder="boAt"
                />
              </label>
              <label className="block">
                <span className={label}>Category</span>
                <select
                  value={form.category}
                  onChange={(event) => set({ category: event.target.value, subcategory: "" })}
                  className={`mt-1 ${input}`}
                >
                  <option value="">Choose a category</option>
                  {mains.map((category) => (
                    <option key={category.slug} value={category.slug}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={label}>Subcategory</span>
                <select
                  value={form.subcategory || ""}
                  onChange={(event) => set({ subcategory: event.target.value })}
                  className={`mt-1 ${input}`}
                  disabled={!subs.length}
                >
                  <option value="">None</option>
                  {subs.map((category) => (
                    <option key={category.slug} value={category.slug}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className={label}>Short description</span>
                <textarea
                  rows={2}
                  value={form.short_description}
                  onChange={(event) => set({ short_description: event.target.value })}
                  className={`mt-1 ${input}`}
                />
              </label>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5">
            <p className="font-display text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              Full description
            </p>
            <div className="mt-2">
              <RichTextEditor
                value={form.full_description}
                onChange={(value) => set({ full_description: value })}
                placeholder="Write the verdict, who it suits, and how it holds up…"
              />
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5">
            <p className="font-display text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              Affiliate links
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              The starred link becomes the main buy button. Every link is logged through /go.
            </p>
            <div className="mt-3">
              <AffiliateLinksEditor
                links={form.affiliate_links || []}
                programs={programs}
                onChange={(links) => set({ affiliate_links: links })}
              />
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={label}>Pros (one per line)</span>
                <textarea
                  rows={4}
                  value={(form.pros || []).join("\n")}
                  onChange={(event) =>
                    set({ pros: event.target.value.split("\n").map((line) => line.trim()).filter(Boolean) })
                  }
                  className={`mt-1 ${input}`}
                />
              </label>
              <label className="block">
                <span className={label}>Cons (one per line)</span>
                <textarea
                  rows={4}
                  value={(form.cons || []).join("\n")}
                  onChange={(event) =>
                    set({ cons: event.target.value.split("\n").map((line) => line.trim()).filter(Boolean) })
                  }
                  className={`mt-1 ${input}`}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-5">
            <span className={label}>Status</span>
            <div className="mt-2 flex gap-2">
              {["draft", "published"].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => set({ status: value })}
                  className={`flex-1 rounded-md px-3 py-2 font-display text-[10px] uppercase tracking-[0.14em] ${
                    form.status === value
                      ? "bg-foreground text-background"
                      : "border border-border text-muted-foreground"
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-2">
              {[
                ["is_featured", "Featured on home"],
                ["is_top_pick", "Editor's pick"],
                ["is_trending", "Trending deals"],
              ].map(([key, text]) => (
                <label key={key} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(form[key])}
                    onChange={(event) => set({ [key]: event.target.checked })}
                    className="h-4 w-4 accent-[hsl(var(--primary))]"
                  />
                  {text}
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5">
            <ImageField
              label="Main image"
              value={form.main_image}
              onChange={(url) => set({ main_image: url })}
              hint="Stored publicly — anyone with the link can open it."
            />
          </div>

          <div className="rounded-lg border border-border bg-card p-5">
            <div className="grid gap-4">
              <label className="block">
                <span className={label}>Price (shown)</span>
                <input
                  value={form.price_display}
                  onChange={(event) => set({ price_display: event.target.value })}
                  className={`mt-1 ${input}`}
                  placeholder="Around ₹1,299"
                />
              </label>
              <label className="block">
                <span className={label}>Price (number, for filters)</span>
                <input
                  type="number"
                  value={form.price_value}
                  onChange={(event) => set({ price_value: event.target.value })}
                  className={`mt-1 ${input}`}
                  placeholder="1299"
                />
              </label>
              <label className="block">
                <span className={label}>Price last updated</span>
                <input
                  type="date"
                  value={(form.price_last_updated || "").slice(0, 10)}
                  onChange={(event) => set({ price_last_updated: event.target.value })}
                  className={`mt-1 ${input}`}
                />
              </label>
              <label className="block">
                <span className={label}>Rating (1–5)</span>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  value={form.rating}
                  onChange={(event) => set({ rating: event.target.value })}
                  className={`mt-1 ${input}`}
                />
              </label>
              <label className="block">
                <span className={label}>Best for</span>
                <input
                  value={form.best_for}
                  onChange={(event) => set({ best_for: event.target.value })}
                  className={`mt-1 ${input}`}
                  placeholder="Best under ₹1,500"
                />
              </label>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5">
            <div className="grid gap-4">
              <label className="block">
                <span className={label}>SEO title</span>
                <input
                  value={form.seo_title}
                  onChange={(event) => set({ seo_title: event.target.value })}
                  className={`mt-1 ${input}`}
                />
              </label>
              <label className="block">
                <span className={label}>SEO description</span>
                <textarea
                  rows={3}
                  value={form.seo_description}
                  onChange={(event) => set({ seo_description: event.target.value })}
                  className={`mt-1 ${input}`}
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}