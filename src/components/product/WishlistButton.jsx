import { Heart } from "lucide-react";
import useWishlist from "@/lib/useWishlist";

export default function WishlistButton({ slug, className = "" }) {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(slug);

  return (
    <button
      type="button"
      onClick={() => toggle(slug)}
      className={`inline-flex h-12 items-center gap-2 rounded-md border border-border px-4 font-display text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition hover:border-primary/40 hover:text-foreground ${className}`}
    >
      <Heart className={`h-4 w-4 ${saved ? "fill-accent text-accent" : ""}`} />
      {saved ? "Saved" : "Save for later"}
    </button>
  );
}