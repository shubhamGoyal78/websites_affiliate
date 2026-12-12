import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { Check, X } from "lucide-react";
import BuyButtons from "@/components/site/BuyButtons";
import RatingStars from "@/components/site/RatingStars";
import { formatDate } from "@/lib/format";

export default function RoundupBody({ items = [], products = [] }) {
  const bySlug = Object.fromEntries(products.map((product) => [product.slug, product]));
  const ordered = [...items].sort((a, b) => (a.rank || 0) - (b.rank || 0));

  return (
    <div className="space-y-8">
      {ordered.map((item, index) => {
        const product = bySlug[item.product_slug];
        if (!product) return null;
        return (
          <article
            key={item.product_slug}
            className="overflow-hidden rounded-lg border border-border bg-card"
          >
            <div className="grid gap-0 sm:grid-cols-5">
              <div className="relative sm:col-span-2">
                <Image
                  src={product.main_image}
                  alt={product.title}
                  className="h-full min-h-56 w-full object-cover"
                />
                <span className="absolute left-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-background/95 font-display text-sm font-medium">
                  {item.rank || index + 1}
                </span>
              </div>
              <div className="p-5 sm:col-span-3 sm:p-6">
                <p className="font-display text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                  {product.brand}
                </p>
                <Link to="/product/$slug" params={{ slug: product.slug }}>
                  <h3 className="mt-1.5 font-heading text-xl font-semibold leading-snug tracking-[-0.02em]">
                    {product.title}
                  </h3>
                </Link>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <RatingStars rating={product.rating} />
                  <span className="text-border">·</span>
                  <span className="font-display text-sm">{product.price_display}</span>
                  <span className="text-[11px] text-muted-foreground">
                    verified {formatDate(product.price_last_updated)}
                  </span>
                </div>

                {item.note && (
                  <p className="mt-4 font-editorial text-[16px] leading-relaxed text-foreground/85">
                    {item.note}
                  </p>
                )}

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <ul className="space-y-1.5">
                    {(product.pros || []).slice(0, 3).map((pro) => (
                      <li key={pro} className="flex gap-2 text-[13px] leading-relaxed">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                  <ul className="space-y-1.5">
                    {(product.cons || []).slice(0, 2).map((con) => (
                      <li key={con} className="flex gap-2 text-[13px] leading-relaxed text-muted-foreground">
                        <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5">
                  <BuyButtons product={product} />
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}