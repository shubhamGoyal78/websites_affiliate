import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { formatDate } from "@/lib/format";

export const TYPE_LABELS = {
  roundup: "Roundup",
  review: "Review",
  comparison: "Comparison",
  buying_guide: "Buying guide",
};

export default function PostCard({ post, featured = false }) {
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      className={`group flex flex-col overflow-hidden rounded-lg bg-card ring-1 ring-border transition hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.35)] ${
        featured ? "sm:flex-row" : ""
      }`}
    >
      <Image
        src={post.cover_image}
        alt={post.title}
        className={`w-full object-cover transition duration-500 group-hover:scale-[1.03] ${
          featured ? "aspect-[16/10] sm:w-1/2" : "aspect-[16/9]"
        }`}
      />
      <div className="flex flex-1 flex-col p-5">
        <p className="font-display text-[9px] uppercase tracking-[0.2em] text-accent">
          {TYPE_LABELS[post.post_type] || "Guide"}
        </p>
        <h3
          className={`mt-2 font-heading font-semibold leading-snug tracking-[-0.01em] ${
            featured ? "text-xl" : "text-[16px]"
          }`}
        >
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
          {post.excerpt}
        </p>
        <p className="mt-auto pt-4 text-[11px] text-muted-foreground">
          {post.author || "Editorial Desk"} · {formatDate(post.publish_date)}
        </p>
      </div>
    </Link>
  );
}