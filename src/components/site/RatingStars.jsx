import { Star } from "lucide-react";

export default function RatingStars({ rating = 0, size = "sm", showValue = true }) {
  const value = Number(rating) || 0;
  const dim = size === "lg" ? "h-4 w-4" : "h-3 w-3";

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((step) => (
          <Star
            key={step}
            className={`${dim} ${
              value >= step - 0.25 ? "fill-accent text-accent" : "text-border"
            }`}
          />
        ))}
      </div>
      {showValue && (
        <span className="font-display text-xs text-muted-foreground">{value.toFixed(1)}</span>
      )}
    </div>
  );
}