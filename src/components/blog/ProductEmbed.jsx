import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import BuyButtons from "@/components/site/BuyButtons";
import RatingStars from "@/components/site/RatingStars";

export default function ProductEmbed({ product }) {
  if (!product) return null;

  return (
    <div className="not-prose my-6 overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex flex-col gap-5 p-5 sm:flex-row">
        <Link
          to="/product/$slug"
          params={{ slug: product.slug }}
          className="shrink-0 overflow-hidden rounded-md bg-secondary sm:w-40"
        >
          <Image
            src={product.main_image}
            alt={product.title}
            className="aspect-[4/3] w-full object-cover sm:h-32"
          />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
            {product.brand}
          </p>
          <Link to="/product/$slug" params={{ slug: product.slug }}>
            <h4 className="mt-1 font-heading text-[17px] font-semibold leading-snug tracking-[-0.01em]">
              {product.title}
            </h4>
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <RatingStars rating={product.rating} />
            <span className="text-border">·</span>
            <span className="font-display text-sm">{product.price_display}</span>
          </div>
          <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
            {product.short_description}
          </p>
        </div>
      </div>
      <div className="border-t border-border bg-secondary/40 p-4">
        <BuyButtons product={product} />
      </div>
    </div>
  );
}