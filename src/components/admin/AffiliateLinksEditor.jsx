import { Plus, Star, Trash2 } from "lucide-react";
import { slugify } from "@/lib/format";

const FALLBACK = [
  { name: "Amazon", slug: "amazon" },
  { name: "Flipkart", slug: "flipkart" },
  { name: "Myntra", slug: "myntra" },
  { name: "Other", slug: "other" },
];

export default function AffiliateLinksEditor({ links = [], programs = [], onChange }) {
  const options = programs.length ? programs : FALLBACK;

  const update = (index, patch) => {
    const next = links.map((link, position) => (position === index ? { ...link, ...patch } : link));
    onChange(next);
  };

  const add = () => {
    const used = new Set(links.map((link) => link.program_slug));
    const next = options.find((option) => !used.has(option.slug)) || options[0];
    onChange([
      ...links,
      {
        program_name: next.name,
        program_slug: next.slug,
        url: "",
        button_label: `Check latest price on ${next.name}`,
        is_primary: links.length === 0,
      },
    ]);
  };

  const remove = (index) => {
    const next = links.filter((_, position) => position !== index);
    if (next.length && !next.some((link) => link.is_primary)) next[0].is_primary = true;
    onChange(next);
  };

  const setPrimary = (index) => {
    onChange(links.map((link, position) => ({ ...link, is_primary: position === index })));
  };

  return (
    <div className="space-y-2">
      {links.map((link, index) => (
        <div key={index} className="rounded-md border border-border bg-card p-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={link.program_slug || slugify(link.program_name || "")}
              onChange={(event) => {
                const chosen = options.find((option) => option.slug === event.target.value);
                update(index, {
                  program_name: chosen?.name || event.target.value,
                  program_slug: chosen?.slug || event.target.value,
                  button_label: `Check latest price on ${chosen?.name || event.target.value}`,
                });
              }}
              className="rounded-md border border-border bg-card px-2.5 py-1.5 text-xs focus:outline-none"
            >
              {options.map((option) => (
                <option key={option.slug} value={option.slug}>
                  {option.name}
                </option>
              ))}
            </select>
            <input
              value={link.button_label || ""}
              onChange={(event) => update(index, { button_label: event.target.value })}
              placeholder="Button label"
              className="min-w-40 flex-1 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setPrimary(index)}
              aria-label="Make primary"
              className={`grid h-8 w-8 place-items-center rounded-md border ${
                link.is_primary ? "border-primary text-primary" : "border-border text-muted-foreground"
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${link.is_primary ? "fill-primary" : ""}`} />
            </button>
            <button
              type="button"
              onClick={() => remove(index)}
              aria-label="Remove link"
              className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <input
            value={link.url || ""}
            onChange={(event) => update(index, { url: event.target.value })}
            placeholder="https://www.amazon.in/dp/…?tag=yourtag-21"
            className="mt-2 w-full rounded-md border border-border bg-card px-2.5 py-2 text-xs focus:border-primary/40 focus:outline-none"
          />
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-dashed border-border px-3 font-display text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition hover:text-foreground"
      >
        <Plus className="h-3.5 w-3.5" /> Add affiliate link
      </button>
    </div>
  );
}