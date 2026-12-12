import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import SiteSearch from "@/components/site/SiteSearch";
import { formatDate } from "@/lib/format";

export default function Hero({ categories = [], featured, stats = [] }) {
  const mains = categories.filter((category) => !category.parent_category);

  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-16 pt-12 md:px-8 lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-20">
        <div className="lg:col-span-7">
          <p className="font-display text-[10px] uppercase tracking-[0.28em] text-primary">
            Curated for India · prices checked by hand
          </p>
          <h1 className="mt-5 text-balance font-heading text-[38px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-5xl lg:text-6xl">
            Every purchase,
            <br />
            already researched.
          </h1>
          <p className="mt-6 max-w-xl font-editorial text-[17px] leading-relaxed text-muted-foreground sm:text-lg">
            Ten categories, one shortlist. We compare the options Indian shoppers actually buy, then
            point you to the best price at Amazon, Flipkart, Myntra and brand stores.
          </p>

          <div className="mt-8 max-w-xl">
            <SiteSearch size="lg" />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {mains.slice(0, 4).map((category) => (
              <Link
                key={category.slug}
                to="/category/$slug"
                params={{ slug: category.slug }}
                className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-primary/30 hover:text-foreground"
              >
                {category.name}
              </Link>
            ))}
            <a
              href="#categories"
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-primary transition hover:bg-secondary"
            >
              All categories →
            </a>
          </div>

          {stats.length > 0 && (
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-border pt-6">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="font-display text-2xl font-medium tracking-[-0.02em]">{stat.value}</dt>
                  <dd className="mt-1 text-xs text-muted-foreground">{stat.label}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {featured && (
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-lg bg-card ring-1 ring-border">
              <div className="relative">
                <Image
                  src={featured.main_image}
                  alt={featured.title}
                  className="aspect-[5/4] w-full object-cover"
                />
                <span className="absolute left-4 top-4 rounded-sm bg-background/95 px-2.5 py-1.5 font-display text-[9px] uppercase tracking-[0.2em] text-accent">
                  Current obsession
                </span>
              </div>
              <div className="p-5 sm:p-6">
                <p className="font-display text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                  {featured.brand}
                </p>
                <h2 className="mt-2 font-heading text-xl font-semibold leading-snug tracking-[-0.02em]">
                  {featured.title}
                </h2>
                <p className="mt-1.5 text-sm text-muted-foreground">{featured.best_for}</p>

                <div className="mt-5 flex items-end justify-between gap-4 border-t border-border pt-4">
                  <div>
                    <p className="font-display text-lg font-medium">{featured.price_display}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      Last verified {formatDate(featured.price_last_updated)}
                    </p>
                  </div>
                  <Link
                    to="/product/$slug"
                    params={{ slug: featured.slug }}
                    className="inline-flex h-11 items-center rounded-md bg-primary px-4 font-display text-[10px] uppercase tracking-[0.16em] text-primary-foreground transition hover:opacity-90"
                  >
                    Read the verdict
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}