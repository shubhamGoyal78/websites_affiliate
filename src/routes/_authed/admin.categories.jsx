const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import { slugify } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/categories")({
  head: () => ({ meta: [{ title: "Categories | Pickwise admin" }, { name: "robots", content: "noindex" }] }),
  component: CategoriesPage,
});

const input =
  "w-full rounded-md border border-border bg-card px-2.5 py-1.5 text-sm focus:border-primary/40 focus:outline-none";

function CategoriesPage() {
  const [rows, setRows] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    db.entities.Category.list({ sort: "display_order", limit: 200 }).then((page) => {
      setRows(page.items || []);
    });
  }, []);

  const update = (id, patch) =>
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const mains = rows.filter((row) => !row.parent_category);
  const subs = rows.filter((row) => row.parent_category);

  const move = (row, direction) => {
    const siblings = rows
      .filter((item) => item.parent_category === row.parent_category)
      .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
    const index = siblings.findIndex((item) => item.id === row.id);
    const target = siblings[index + direction];
    if (!target) return;
    const currentOrder = row.display_order || 0;
    update(row.id, { display_order: target.display_order || 0 });
    update(target.id, { display_order: currentOrder });
  };

  const add = async (parent = "") => {
    const created = await db.entities.Category.create({
      name: parent ? "New subcategory" : "New category",
      slug: `new-category-${Date.now().toString().slice(-5)}`,
      description: "",
      parent_category: parent,
      display_order: rows.length,
      is_active: true,
    });
    setRows((current) => [...current, created]);
  };

  const remove = async (row) => {
    if (!window.confirm(`Delete “${row.name}”? Products keep their category slug until you reassign them.`)) return;
    await db.entities.Category.delete(row.id);
    setRows((current) => current.filter((item) => item.id !== row.id));
  };

  const saveAll = async () => {
    setSaving(true);
    setMessage("");
    try {
      await db.entities.Category.bulkUpdate(
        rows.map((row) => ({
          id: row.id,
          name: row.name,
          slug: row.slug,
          description: row.description || "",
          image: row.image || "",
          parent_category: row.parent_category || "",
          display_order: Number(row.display_order) || 0,
          is_active: row.is_active !== false,
        }))
      );
      setMessage("Categories saved.");
    } catch (err) {
      setMessage("Could not save. Check for duplicate slugs.");
    } finally {
      setSaving(false);
    }
  };

  const renderRow = (row) => (
    <div key={row.id} className="rounded-lg border border-border bg-card p-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={row.name}
          onChange={(event) => update(row.id, { name: event.target.value })}
          onBlur={() => !row.slug && update(row.id, { slug: slugify(row.name) })}
          className={`${input} min-w-40 flex-1`}
        />
        <input
          value={row.slug}
          onChange={(event) => update(row.id, { slug: event.target.value })}
          className={`${input} w-44`}
          placeholder="slug"
        />
        <select
          value={row.parent_category || ""}
          onChange={(event) => update(row.id, { parent_category: event.target.value })}
          className={`${input} w-44`}
        >
          <option value="">Top level</option>
          {mains
            .filter((main) => main.id !== row.id)
            .map((main) => (
              <option key={main.id} value={main.slug}>
                {main.name}
              </option>
            ))}
        </select>
        <input
          type="number"
          value={row.display_order ?? 0}
          onChange={(event) => update(row.id, { display_order: event.target.value })}
          className={`${input} w-20`}
        />
        <button
          type="button"
          onClick={() => move(row, -1)}
          aria-label="Move up"
          className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted-foreground"
        >
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => move(row, 1)}
          aria-label="Move down"
          className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted-foreground"
        >
          <ArrowDown className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => remove(row)}
          aria-label="Delete"
          className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <input
          value={row.description || ""}
          onChange={(event) => update(row.id, { description: event.target.value })}
          className={input}
          placeholder="Short description shown on the category page"
        />
        <input
          value={row.image || ""}
          onChange={(event) => update(row.id, { image: event.target.value })}
          className={input}
          placeholder="Image URL"
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.02em]">Categories</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mains.length} top-level categories and {subs.length} subcategories. Order controls the
            site navigation.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => add("")}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-3 font-display text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
          >
            <Plus className="h-3.5 w-3.5" /> Category
          </button>
          <button
            type="button"
            onClick={() => add(mains[0]?.slug || "")}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-3 font-display text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
          >
            <Plus className="h-3.5 w-3.5" /> Subcategory
          </button>
          <button
            type="button"
            onClick={saveAll}
            disabled={saving}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 font-display text-[10px] uppercase tracking-[0.14em] text-primary-foreground disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" /> {saving ? "Saving…" : "Save all"}
          </button>
        </div>
      </div>

      {message && (
        <p className="rounded-md border border-border bg-secondary/60 px-4 py-3 text-sm">{message}</p>
      )}

      <div className="space-y-2">
        {mains
          .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
          .map((main) => (
            <div key={main.id} className="space-y-2">
              {renderRow(main)}
              <div className="ml-6 space-y-2 border-l border-border pl-4">
                {subs
                  .filter((sub) => sub.parent_category === main.slug)
                  .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
                  .map(renderRow)}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}