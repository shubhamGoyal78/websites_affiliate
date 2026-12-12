const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { Plus, Save, Trash2 } from "lucide-react";
import { slugify } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/programs")({
  head: () => ({ meta: [{ title: "Affiliate programs | Pickwise admin" }, { name: "robots", content: "noindex" }] }),
  component: ProgramsPage,
});

const input =
  "w-full rounded-md border border-border bg-card px-2.5 py-1.5 text-sm focus:border-primary/40 focus:outline-none";

function ProgramsPage() {
  const [rows, setRows] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    db.entities.AffiliateProgram.list({ sort: "display_order", limit: 50 }).then((page) => {
      setRows(page.items || []);
    });
  }, []);

  const update = (id, patch) =>
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const add = async () => {
    const created = await db.entities.AffiliateProgram.create({
      name: "New program",
      slug: `program-${Date.now().toString().slice(-5)}`,
      logo_url: "",
      disclosure_text: "",
      is_active: true,
      display_order: rows.length,
    });
    setRows((current) => [...current, created]);
  };

  const remove = async (row) => {
    if (!window.confirm(`Delete ${row.name}?`)) return;
    await db.entities.AffiliateProgram.delete(row.id);
    setRows((current) => current.filter((item) => item.id !== row.id));
  };

  const saveAll = async () => {
    setSaving(true);
    setMessage("");
    try {
      await db.entities.AffiliateProgram.bulkUpdate(
        rows.map((row) => ({
          id: row.id,
          name: row.name,
          slug: row.slug,
          logo_url: row.logo_url || "",
          disclosure_text: row.disclosure_text || "",
          is_active: row.is_active !== false,
          display_order: Number(row.display_order) || 0,
        }))
      );
      setMessage("Programs saved.");
    } catch (err) {
      setMessage("Could not save. Check for duplicate slugs.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.02em]">Affiliate programs</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every buy button is tagged with one of these programs, and click reports group by them.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={add}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-3 font-display text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
          >
            <Plus className="h-3.5 w-3.5" /> Add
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
        {rows.map((row) => (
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
                className={`${input} w-40`}
                placeholder="amazon"
              />
              <input
                type="number"
                value={row.display_order ?? 0}
                onChange={(event) => update(row.id, { display_order: event.target.value })}
                className={`${input} w-20`}
              />
              <button
                type="button"
                onClick={() => update(row.id, { is_active: row.is_active === false })}
                className={`rounded-full px-2.5 py-1 font-display text-[9px] uppercase tracking-[0.12em] ${
                  row.is_active !== false ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
                }`}
              >
                {row.is_active !== false ? "Active" : "Paused"}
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
                value={row.logo_url || ""}
                onChange={(event) => update(row.id, { logo_url: event.target.value })}
                className={input}
                placeholder="Logo URL"
              />
              <input
                value={row.disclosure_text || ""}
                onChange={(event) => update(row.id, { disclosure_text: event.target.value })}
                className={input}
                placeholder="Program-specific disclosure"
              />
            </div>
          </div>
        ))}
        {!rows.length && (
          <p className="rounded-lg border border-dashed border-border px-5 py-10 text-center text-sm text-muted-foreground">
            No programs yet. Add Amazon and Flipkart to start.
          </p>
        )}
      </div>
    </div>
  );
}