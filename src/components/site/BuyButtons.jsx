import { ShoppingBag, ExternalLink } from "lucide-react";

function programLabel(link) {
  if (link.button_label) return link.button_label;
  return `Check latest price on ${link.program_name || "store"}`;
}

export default function BuyButtons({ product }) {
  const links = (product.affiliate_links || []).filter((link) => link && link.url);
  if (!links.length) {
    return (
      <p className="rounded-md border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">
        Buying links for this product are being verified.
      </p>
    );
  }

  const primary = links.find((link) => link.is_primary) || links[0];
  const others = links.filter((link) => link !== primary);
  const programSlug = (link) =>
    link.program_slug ||
    (link.program_name || "store").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  return (
    <div className="space-y-2.5">
      <a
        href={`/go/${product.slug}/${programSlug(primary)}`}
        target="_blank"
        rel="nofollow sponsored noopener"
        className="flex h-12 w-full items-center justify-between gap-3 rounded-md bg-primary px-5 text-primary-foreground transition hover:opacity-90"
      >
        <span className="font-display text-[11px] uppercase tracking-[0.16em]">
          {programLabel(primary)}
        </span>
        <ShoppingBag className="h-4 w-4" />
      </a>

      {others.map((link) => (
        <a
          key={`${programSlug(link)}-${link.url}`}
          href={`/go/${product.slug}/${programSlug(link)}`}
          target="_blank"
          rel="nofollow sponsored noopener"
          className="flex h-12 w-full items-center justify-between gap-3 rounded-md border border-border bg-card px-5 text-foreground transition hover:border-primary/40"
        >
          <span className="font-display text-[11px] uppercase tracking-[0.16em]">
            {programLabel(link)}
          </span>
          <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
        </a>
      ))}
    </div>
  );
}