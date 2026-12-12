import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";

export default function CategoryGrid({ categories = [], counts = {} }) {
  const mains = categories.filter((category) => !category.parent_category);

  return (
    <section id="categories" className="border-b border-border">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-display text-[10px] uppercase tracking-[0.26em] text-primary">
              The archive
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              Browse by category
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            {mains.length} shelves, each with a short hand-picked list instead of an endless grid.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {mains.map((category) => (
            <Link
              key={category.slug}
              to="/category/$slug"
              params={{ slug: category.slug }}
              className="group relative overflow-hidden rounded-lg bg-secondary"
            >
              <Image
                src={category.image}
                alt={category.name}
                className="aspect-[4/5] w-full object-cover opacity-90 transition duration-500 group-hover:scale-[1.05] group-hover:opacity-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3.5">
                <p className="font-heading text-sm font-semibold leading-tight text-white">
                  {category.name}
                </p>
                <p className="mt-1 line-clamp-1 text-[11px] text-white/70">{category.description}</p>
                <p className="mt-2 font-display text-[9px] uppercase tracking-[0.18em] text-white/90">
                  {counts[category.slug] || 0} picks
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}