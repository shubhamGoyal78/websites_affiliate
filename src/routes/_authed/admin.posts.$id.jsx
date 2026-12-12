const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";

import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import ImageField from "@/components/admin/ImageField";
import RichTextEditor from "@/components/admin/RichTextEditor";
import ProductPicker from "@/components/admin/ProductPicker";
import { slugify } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/posts/$id")({
  head: () => ({ meta: [{ title: "Content editor | Pickwise admin" }, { name: "robots", content: "noindex" }] }),
  component: PostEditor,
});

const EMPTY = {
  title: "",
  slug: "",
  post_type: "roundup",
  cover_image: "",
  excerpt: "",
  content: "",
  category: "",
  author: "Editorial Desk",
  status: "draft",
  publish_date: new Date().toISOString().slice(0, 10),
  intro: "",
  outro: "",
  verdict: "",
  roundup_items: [],
  comparison_products: [],
  faq: [],
  seo_title: "",
  seo_description: "",
};

const TYPES = [
  ["roundup", "Roundup"],
  ["review", "Review"],
  ["comparison", "Comparison"],
  ["buying_guide", "Buying guide"],
];

const input =
  "w-full rounded-md border border-border bg-card px-3 py-2 text-sm focus:border-primary/40 focus:outline-none";
const label = "font-display text-[10px] uppercase tracking-[0.16em] text-muted-foreground";

function PostEditor() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const isNew = id === "new";

  const [form, setForm] = useState(isNew ? EMPTY : null);
  const [products, setProducts] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const productPage = await db.entities.Product.list({ sort: "title", limit: 300 });
      setProducts(productPage.items || []);
      if (!isNew) {
        const record = await db.entities.BlogPost.get(id);
        setForm({ ...EMPTY, ...record });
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
    const payload = { ...form, slug: (form.slug || slugify(form.title)).trim() };
    delete payload.id;
    delete payload.created_date;
    delete payload.updated_date;
    delete payload.created_by_id;
    try {
      if (isNew) {
        const created = await db.entities.BlogPost.create(payload);
        navigate({ to: "/admin/posts/$id", params: { id: created.id } });
      } else {
        await db.entities.BlogPost.update(id, payload);
        navigate({ to: "/admin/posts" });
      }
    } catch (err) {
      setError("Could not save. Try again.");
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <p className="text-sm text-muted-foreground">Loading…</p>;

  const roundup = form.roundup_items || [];
  const comparison = form.comparison_products || [];
  const faq = form.faq || [];

  const addRoundup = (slug) =>
    set({ roundup_items: [...roundup, { product_slug: slug, note: "", rank: roundup.length + 1 }] });
  const removeRoundup = (slug) =>
    set({ roundup_items: roundup.filter((item) => item.product_slug !== slug).map((item, index) => ({ ...item, rank: index + 1 })) });
  const setNote = (slug, note) =>
    set({ roundup_items: roundup.map((item) => (item.product_slug === slug ? { ...item, note } : item)) });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/posts"
            className="grid h-9 w-9 place-items-center rounded-md border border-border text-muted-foreground"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="font-heading text-xl font-semibold tracking-[-0.02em]">
              {isNew ? "New content" : form.title}
            </h1>
            <p className="text-[11px] text-muted-foreground">
              {isNew ? "Pick a format, then add products." : `Slug: /blog/${form.slug}`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 font-display text-[10px] uppercase tracking-[0.14em] text-primary-foreground disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" /> {saving ? "Saving…" : "Save"}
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
                />
              </label>
              <label className="block">
                <span className={label}>Slug</span>
                <input
                  value={form.slug}
                  onChange={(event) => set({ slug: event.target.value })}
                  onBlur={() => !form.slug && set({ slug: slugify(form.title) })}
                  className={`mt-1 ${input}`}
                />
              </label>
              <label className="block">
                <span className={label}>Format</span>
                <select
                  value={form.post_type}
                  onChange={(event) => set({ post_type: event.target.value })}
                  className={`mt-1 ${input}`}
                >
                  {TYPES.map(([value, text]) => (
                    <option key={value} value={value}>
                      {text}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className={label}>Excerpt</span>
                <textarea
                  rows={2}
                  value={form.excerpt}
                  onChange={(event) => set({ excerpt: event.target.value })}
                  className={`mt-1 ${input}`}
                />
              </label>
              <label className="block sm:col-span-2">
                <span className={label}>Intro</span>
                <textarea
                  rows={3}
                  value={form.intro}
                  onChange={(event) => set({ intro: event.target.value })}
                  className={`mt-1 ${input}`}
                />
              </label>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5">
            <p className={label}>Body</p>
            <div className="mt-2">
              <RichTextEditor value={form.content} onChange={(value) => set({ content: value })} />
            </div>
          </div>

          {form.post_type === "roundup" && (
            <div className="rounded-lg border border-border bg-card p-5">
              <p className={label}>Numbered product list</p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Add products in order. Rank is set by position.
              </p>
              <div className="mt-3">
                <ProductPicker
                  products={products}
                  selected={roundup.map((item) => item.product_slug)}
                  onAdd={addRoundup}
                  onRemove={removeRoundup}
                />
              </div>
              <div className="mt-4 space-y-3">
                {roundup.map((item) => {
                  const product = products.find((entry) => entry.slug === item.product_slug);
                  return (
                    <div key={item.product_slug}>
                      <p className="text-[11px] font-medium">
                        {item.rank}. {product?.title || item.product_slug}
                      </p>
                      <textarea
                        rows={2}
                        value={item.note}
                        onChange={(event) => setNote(item.product_slug, event.target.value)}
                        placeholder="Why this one made the list…"
                        className={`mt-1 ${input}`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {form.post_type === "comparison" && (
            <div className="rounded-lg border border-border bg-card p-5">
              <p className={label}>Products being compared (max 3)</p>
              <div className="mt-3">
                <ProductPicker
                  products={products}
                  selected={comparison}
                  onAdd={(slug) => comparison.length < 3 && set({ comparison_products: [...comparison, slug] })}
                  onRemove={(slug) =>
                    set({ comparison_products: comparison.filter((item) => item !== slug) })
                  }
                />
              </div>
              <label className="mt-4 block">
                <span className={label}>Verdict</span>
                <textarea
                  rows={3}
                  value={form.verdict}
                  onChange={(event) => set({ verdict: event.target.value })}
                  className={`mt-1 ${input}`}
                />
              </label>
            </div>
          )}

          <div className="rounded-lg border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <p className={label}>FAQ</p>
              <button
                type="button"
                onClick={() => set({ faq: [...faq, { question: "", answer: "" }] })}
                className="inline-flex items-center gap-1.5 font-display text-[10px] uppercase tracking-[0.14em] text-primary"
              >
                <Plus className="h-3 w-3" /> Add
              </button>
            </div>
            <div className="mt-3 space-y-3">
              {faq.map((item, index) => (
                <div key={index} className="rounded-md border border-border p-3">
                  <div className="flex items-center gap-2">
                    <input
                      value={item.question}
                      onChange={(event) =>
                        set({
                          faq: faq.map((entry, position) =>
                            position === index ? { ...entry, question: event.target.value } : entry
                          ),
                        })
                      }
                      placeholder="Question"
                      className={input}
                    />
                    <button
                      type="button"
                      onClick={() => set({ faq: faq.filter((_, position) => position !== index) })}
                      aria-label="Remove"
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={item.answer}
                    onChange={(event) =>
                      set({
                        faq: faq.map((entry, position) =>
                          position === index ? { ...entry, answer: event.target.value } : entry
                        ),
                      })
                    }
                    placeholder="Answer"
                    className={`mt-2 ${input}`}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5">
            <label className="block">
              <span className={label}>Outro</span>
              <textarea
                rows={3}
                value={form.outro}
                onChange={(event) => set({ outro: event.target.value })}
                className={`mt-1 ${input}`}
              />
            </label>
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
            <label className="mt-4 block">
              <span className={label}>Publish date</span>
              <input
                type="date"
                value={(form.publish_date || "").slice(0, 10)}
                onChange={(event) => set({ publish_date: event.target.value })}
                className={`mt-1 ${input}`}
              />
            </label>
            <label className="mt-3 block">
              <span className={label}>Author</span>
              <input
                value={form.author}
                onChange={(event) => set({ author: event.target.value })}
                className={`mt-1 ${input}`}
              />
            </label>
          </div>

          <div className="rounded-lg border border-border bg-card p-5">
            <ImageField
              label="Cover image"
              value={form.cover_image}
              onChange={(url) => set({ cover_image: url })}
              hint="Stored publicly — anyone with the link can open it."
            />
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