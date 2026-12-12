import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { formatDate } from "@/lib/format";

const LABELS = {
  roundup: "Roundup",
  review: "Review",
  comparison: "Comparison",
  buying_guide: "Buying guide",
};

export default function LatestPosts({ posts = [] }) {
  if (!posts.length) return null;

  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-display text-[10px] uppercase tracking-[0.26em] text-primary">
              The journal
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              Latest research
            </h2>
          </div>
          <Link
            to="/blog"
            className="font-display text-[10px] uppercase tracking-[0.18em] text-primary transition hover:opacity-70"
          >
            All guides →
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {posts.map((post) => (
            <Link
              key={post.slug}
              to="/blog/$slug"
              params={{ slug: post.slug }}
              className="group flex flex-col overflow-hidden rounded-lg bg-card ring-1 ring-border transition hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)]"
            >
              <Image
                src={post.cover_image}
                alt={post.title}
                className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
              />
              <div className="flex flex-1 flex-col p-4">
                <p className="font-display text-[9px] uppercase tracking-[0.2em] text-accent">
                  {LABELS[post.post_type] || "Guide"}
                </p>
                <h3 className="mt-2 line-clamp-3 font-heading text-[15px] font-semibold leading-snug tracking-[-0.01em]">
                  {post.title}
                </h3>
                <p className="mt-auto pt-3 text-[11px] text-muted-foreground">
                  {formatDate(post.publish_date)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}