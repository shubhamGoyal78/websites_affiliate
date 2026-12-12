import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";

const SORTS = [
  { value: "featured", label: "Editor's order" },
  { value: "popular", label: "Most popular" },
  { value: "newest", label: "Newest" },
  { value: "rating", label: "Highest rated" },
  { value: "price_low", label: "Price: low to high" },
  { value: "price_high", label: "Price: high to low" },
];

const PRICE_BANDS = [
  { label: "Under ₹1,000", min: "", max: "1000" },
  { label: "₹1,000 – ₹3,000", min: "1000", max: "3000" },
  { label: "₹3,000 – ₹10,000", min: "3000", max: "10000" },
  { label: "Above ₹10,000", min: "10000", max: "" },
];

const RATINGS = ["4.5", "4", "3.5"];

export default function CategoryFilters({ slug, subcategories = [], brands = [], programs = [], search }) {
  const { sub, brand, program, min, max, rating, sort } = search;

  const build = (patch) => {
    const next = { sub, brand, program, min, max, rating, sort, ...patch };
    const clean = {};
    Object.entries(next).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") clean[key] = value;
    });
    return clean;
  };

  const activeCount = [sub, brand, program, min, max, rating].filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div>
        <p className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Sort</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {SORTS.map((option) => (
            <Link
              key={option.value}
              to="/category/$slug"
              params={{ slug }}
              search={build({ sort: option.value })}
              className={`rounded-full px-3 py-1.5 text-xs transition ${
                (sort || "featured") === option.value
                  ? "bg-foreground text-background"
                  : "border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {option.label}
            </Link>
          ))}
        </div>
      </div>

      {subcategories.length > 0 && (
        <div>
          <p className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Subcategory
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Link
              to="/category/$slug"
              params={{ slug }}
              search={build({ sub: "" })}
              className={`rounded-full px-3 py-1.5 text-xs transition ${
                !sub ? "bg-foreground text-background" : "border border-border text-muted-foreground"
              }`}
            >
              All
            </Link>
            {subcategories.map((item) => (
              <Link
                key={item.slug}
                to="/category/$slug"
                params={{ slug }}
                search={build({ sub: item.slug })}
                className={`rounded-full px-3 py-1.5 text-xs transition ${
                  sub === item.slug
                    ? "bg-foreground text-background"
                    : "border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Price</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {PRICE_BANDS.map((band) => {
            const active = (min || "") === band.min && (max || "") === band.max;
            return (
              <Link
                key={band.label}
                to="/category/$slug"
                params={{ slug }}
                search={build({ min: band.min, max: band.max })}
                className={`rounded-full px-3 py-1.5 text-xs transition ${
                  active
                    ? "bg-foreground text-background"
                    : "border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {band.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div>
        <p className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Rating
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {RATINGS.map((value) => (
            <Link
              key={value}
              to="/category/$slug"
              params={{ slug }}
              search={build({ rating: rating === value ? "" : value })}
              className={`rounded-full px-3 py-1.5 text-xs transition ${
                rating === value
                  ? "bg-foreground text-background"
                  : "border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {value}+ stars
            </Link>
          ))}
        </div>
      </div>

      {brands.length > 0 && (
        <div>
          <p className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Brand
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {brands.slice(0, 12).map((name) => (
              <Link
                key={name}
                to="/category/$slug"
                params={{ slug }}
                search={build({ brand: brand === name ? "" : name })}
                className={`rounded-full px-3 py-1.5 text-xs transition ${
                  brand === name
                    ? "bg-foreground text-background"
                    : "border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {programs.length > 0 && (
        <div>
          <p className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Buy on
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {programs.map((item) => (
              <Link
                key={item.slug}
                to="/category/$slug"
                params={{ slug }}
                search={build({ program: program === item.slug ? "" : item.slug })}
                className={`rounded-full px-3 py-1.5 text-xs transition ${
                  program === item.slug
                    ? "bg-foreground text-background"
                    : "border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {activeCount > 0 && (
        <Link
          to="/category/$slug"
          params={{ slug }}
          search={{}}
          className="inline-flex items-center gap-1.5 text-xs text-primary"
        >
          <X className="h-3 w-3" /> Clear {activeCount} filter{activeCount > 1 ? "s" : ""}
        </Link>
      )}
    </div>
  );
}