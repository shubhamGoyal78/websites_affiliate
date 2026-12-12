import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { Heart } from "lucide-react";
import RatingStars from "./RatingStars";
import { formatDate } from "@/lib/format";
import useWishlist from "@/lib/useWishlist";

export default function ProductCard({ product }) {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(product.slug);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-lg bg-card p-2.5 ring-1 ring-border transition duration-300 hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)] hover:ring-primary/25">
      <Link to="/product/$slug" params={{ slug: product.slug }} className="block">
        <div className="relative overflow-hidden rounded-md bg-secondary">
          <Image
            src={product.main_image}
            alt={product.title}
            className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
          {product.is_top_pick && (
            <span className="absolute left-2 top-2 rounded-sm bg-background/95 px-2 py-1 font-display text-[9px] uppercase tracking-[0.18em] text-primary">
              Editor's pick
            </span>
          )}
        </div>
      </Link>

      <button
        type="button"
        onClick={() => toggle(product.slug)}
        aria-label={saved ? "Remove from saved" : "Save for later"}
        className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-background/90 text-muted-foreground shadow-sm transition hover:text-foreground"
      >
        <Heart className={`h-4 w-4 ${saved ? "fill-accent text-accent" : ""}`} />
      </button>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        <p className="font-display text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
          {product.brand}
        </p>
        <Link to="/product/$slug" params={{ slug: product.slug }}>
          <h3 className="mt-1.5 line-clamp-2 font-heading text-[15px] font-semibold leading-snug tracking-[-0.01em]">
            {product.title}
          </h3>
        </Link>
        <p className="mt-1.5 line-clamp-1 text-xs text-muted-foreground">{product.best_for}</p>

        <div className="mt-2 flex items-center gap-1.5">
          <RatingStars rating={product.rating} />
          <span className="text-border">·</span>
          <span className="text-[11px] text-muted-foreground">
            {formatDate(product.price_last_updated)}
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-border pt-3">
          <p className="font-display text-[15px] font-medium tracking-[-0.01em]">
            {product.price_display}
          </p>
          <Link
            to="/product/$slug"
            params={{ slug: product.slug }}
            className="whitespace-nowrap font-display text-[9px] uppercase tracking-[0.16em] text-primary"
          >
            Check price →
          </Link>
        </div>
      </div>
    </div>
  );
}