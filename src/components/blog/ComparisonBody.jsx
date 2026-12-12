import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import BuyButtons from "@/components/site/BuyButtons";
import RatingStars from "@/components/site/RatingStars";
import { formatDate } from "@/lib/format";

export default function ComparisonBody({ products = [], verdict }) {
  if (!products.length) return null;

  const rows = [
    { label: "Price", render: (product) => <span className="font-display">{product.price_display}</span> },
    { label: "Last verified", render: (product) => formatDate(product.price_last_updated) },
    { label: "Rating", render: (product) => <RatingStars rating={product.rating} /> },
    { label: "Best for", render: (product) => product.best_for },
    { label: "Brand", render: (product) => product.brand },
    {
      label: "Standout",
      render: (product) => (product.pros || [])[0] || "—",
    },
    {
      label: "Trade-off",
      render: (product) => (product.cons || [])[0] || "—",
    },
  ];

  return (
    <div className="space-y-10">
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="bg-secondary/60">
              <th className="w-32 border-b border-border p-4 text-left font-display text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Compare
              </th>
              {products.map((product) => (
                <th key={product.slug} className="border-b border-border p-4 text-left">
                  <Link to="/product/$slug" params={{ slug: product.slug }} className="block">
                    <Image
                      src={product.main_image}
                      alt={product.title}
                      className="mb-3 aspect-[4/3] w-full rounded-md object-cover"
                    />
                    <span className="font-heading text-[15px] font-semibold leading-snug">
                      {product.title}
                    </span>
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-border last:border-0">
                <th className="p-4 text-left align-top font-display text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  {row.label}
                </th>
                {products.map((product) => (
                  <td key={`${row.label}-${product.slug}`} className="p-4 align-top text-[13px]">
                    {row.render(product)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {verdict && (
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-6">
          <p className="font-display text-[10px] uppercase tracking-[0.2em] text-primary">The verdict</p>
          <p className="mt-3 font-editorial text-[17px] leading-relaxed">{verdict}</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {products.map((product) => (
          <div key={product.slug} className="rounded-lg border border-border bg-card p-5">
            <p className="font-display text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
              {product.brand}
            </p>
            <h3 className="mt-1 font-heading text-base font-semibold leading-snug">{product.title}</h3>
            <p className="mt-1 font-display text-sm">{product.price_display}</p>
            <div className="mt-4">
              <BuyButtons product={product} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}