const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { Save } from "lucide-react";
import ImageField from "@/components/admin/ImageField";

export const Route = createFileRoute("/_authed/admin/settings")({
  head: () => ({ meta: [{ title: "Site settings | Pickwise admin" }, { name: "robots", content: "noindex" }] }),
  component: SettingsPage,
});

const input =
  "w-full rounded-md border border-border bg-card px-3 py-2 text-sm focus:border-primary/40 focus:outline-none";
const label = "font-display text-[10px] uppercase tracking-[0.16em] text-muted-foreground";

const FIELDS = [
  { key: "site_name", label: "Site name", placeholder: "Pickwise" },
  { key: "tagline", label: "Tagline", placeholder: "Curated buys for Indian shoppers" },
  { key: "contact_email", label: "Contact email", placeholder: "hello@pickwise.in" },
  { key: "analytics_id", label: "Analytics ID (GA4)", placeholder: "G-XXXXXXXXXX" },
  { key: "instagram_url", label: "Instagram URL", placeholder: "https://instagram.com/…" },
  { key: "youtube_url", label: "YouTube URL", placeholder: "https://youtube.com/@…" },
  { key: "x_url", label: "X (Twitter) URL", placeholder: "https://x.com/…" },
  { key: "facebook_url", label: "Facebook URL", placeholder: "https://facebook.com/…" },
];

function SettingsPage() {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    db.entities.SiteSettings.list({ limit: 1 }).then((page) => {
      setForm(
        (page.items || [])[0] || {
          site_name: "Pickwise",
          tagline: "",
          contact_email: "",
          disclosure_text: "",
          footer_text: "",
          logo_url: "",
          analytics_id: "",
        }
      );
    });
  }, []);

  const set = (patch) => setForm((current) => ({ ...current, ...patch }));

  const save = async () => {
    setSaving(true);
    setMessage("");
    const payload = { ...form };
    const existingId = payload.id;
    delete payload.id;
    delete payload.created_date;
    delete payload.updated_date;
    delete payload.created_by_id;
    try {
      if (existingId) await db.entities.SiteSettings.update(existingId, payload);
      else await db.entities.SiteSettings.create(payload);
      setMessage("Settings saved.");
    } catch (err) {
      setMessage("Could not save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <p className="text-sm text-muted-foreground">Loading settings…</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.02em]">Site settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            These values power the header, footer and every disclosure on the site.
          </p>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 font-display text-[10px] uppercase tracking-[0.14em] text-primary-foreground disabled:opacity-60"
        >
          <Save className="h-3.5 w-3.5" /> {saving ? "Saving…" : "Save settings"}
        </button>
      </div>

      {message && (
        <p className="rounded-md border border-border bg-secondary/60 px-4 py-3 text-sm">{message}</p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              {FIELDS.map((field) => (
                <label key={field.key} className="block">
                  <span className={label}>{field.label}</span>
                  <input
                    value={form[field.key] || ""}
                    onChange={(event) => set({ [field.key]: event.target.value })}
                    placeholder={field.placeholder}
                    className={`mt-1 ${input}`}
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5">
            <div className="grid gap-4">
              <label className="block">
                <span className={label}>Global disclosure text</span>
                <textarea
                  rows={3}
                  value={form.disclosure_text || ""}
                  onChange={(event) => set({ disclosure_text: event.target.value })}
                  className={`mt-1 ${input}`}
                  placeholder="As an Amazon Associate and affiliate partner, we earn from qualifying purchases."
                />
              </label>
              <label className="block">
                <span className={label}>Footer text</span>
                <textarea
                  rows={3}
                  value={form.footer_text || ""}
                  onChange={(event) => set({ footer_text: event.target.value })}
                  className={`mt-1 ${input}`}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <ImageField
            label="Site logo"
            value={form.logo_url}
            onChange={(url) => set({ logo_url: url })}
            hint="Optional. The wordmark is used when empty. Stored publicly."
          />
        </div>
      </div>
    </div>
  );
}