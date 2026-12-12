import { createFileRoute, notFound } from "@tanstack/react-router";
import { getBlogPost } from "@/lib/server-fns";
import SiteShell from "@/components/site/SiteShell";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import DisclosureNote from "@/components/site/DisclosureNote";
import ShareButtons from "@/components/site/ShareButtons";
import JsonLd from "@/components/site/JsonLd";
import NewsletterForm from "@/components/site/NewsletterForm";
import PostCard, { TYPE_LABELS } from "@/components/blog/PostCard";
import RoundupBody from "@/components/blog/RoundupBody";
import ComparisonBody from "@/components/blog/ComparisonBody";
import ProductEmbed from "@/components/blog/ProductEmbed";
import FaqBlock from "@/components/blog/FaqBlock";
import { Image } from "@/components/ui/image";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const data = await getBlogPost({ data: { slug: params.slug } });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    const post = loaderData?.post;
    if (!post) return { meta: [{ title: "Guide | Pickwise" }] };
    const title = post.seo_title || `${post.title} | Pickwise`;
    const description = post.seo_description || post.excerpt || post.title;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        ...(post.cover_image ? [{ property: "og:image", content: post.cover_image }] : []),
      ],
    };
  },
  component: PostPage,
});

function PostPage() {
  const { categories, settings, post, products, relatedPosts } = Route.useLoaderData();
  const faq = (post.faq || []).filter((item) => item?.question && item?.answer);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt || post.seo_description || post.title,
    image: post.cover_image ? [post.cover_image] : [],
    datePublished: post.publish_date || undefined,
    author: { "@type": "Organization", name: settings.site_name || "Pickwise" },
  };

  const faqSchema = faq.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      }
    : null;

  return (
    <SiteShell categories={categories} settings={settings}>
      <JsonLd data={schema} />
      {faqSchema && <JsonLd data={faqSchema} />}

      <article className="mx-auto max-w-4xl px-5 py-10 md:px-8 lg:py-14">
        <Breadcrumbs items={[{ label: "Guides", href: "/blog" }, { label: post.title }]} />

        <p className="mt-6 font-display text-[10px] uppercase tracking-[0.24em] text-accent">
          {TYPE_LABELS[post.post_type] || "Guide"}
        </p>
        <h1 className="mt-3 text-balance font-heading text-3xl font-semibold leading-[1.1] tracking-[-0.03em] sm:text-4xl">
          {post.title}
        </h1>
        <p className="mt-4 font-editorial text-[17px] leading-relaxed text-muted-foreground">
          {post.excerpt}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
          <p className="text-[12px] text-muted-foreground">
            {post.author || "Editorial Desk"} · {formatDate(post.publish_date)}
          </p>
          <ShareButtons title={post.title} />
        </div>

        <div className="mt-5 rounded-lg border border-border bg-secondary/50 px-4 py-3">
          <DisclosureNote text={settings.disclosure_text} />
        </div>

        {post.cover_image && (
          <Image
            src={post.cover_image}
            alt={post.title}
            className="mt-8 aspect-[16/9] w-full rounded-lg object-cover"
          />
        )}

        <div className="mt-8">
          {post.intro && (
            <p className="mb-8 font-editorial text-[18px] leading-[1.7] text-foreground/90">
              {post.intro}
            </p>
          )}

          {post.post_type === "roundup" && (
            <RoundupBody items={post.roundup_items} products={products} />
          )}

          {post.post_type === "comparison" && (
            <ComparisonBody products={products} verdict={post.verdict} />
          )}

          {post.content && (
            <div className="editorial-prose" dangerouslySetInnerHTML={{ __html: post.content }} />
          )}

          {post.post_type === "roundup" && products.length > 0 && (
            <div className="mt-10 space-y-2">
              <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em]">
                Quick reference
              </h2>
              {products.map((product) => (
                <ProductEmbed key={product.slug} product={product} />
              ))}
            </div>
          )}

          {post.outro && (
            <p className="mt-8 font-editorial text-[17px] leading-relaxed text-foreground/85">
              {post.outro}
            </p>
          )}
        </div>

        <FaqBlock faq={faq} />

        <div className="mt-12 rounded-lg bg-foreground p-7 text-background">
          <p className="font-display text-[10px] uppercase tracking-[0.24em] text-background/60">
            The weekly edit
          </p>
          <h2 className="mt-2 font-heading text-2xl font-semibold tracking-[-0.02em]">
            Get next week's shortlist first
          </h2>
          <div className="mt-5">
            <NewsletterForm variant="dark" source={`post:${post.slug}`} />
          </div>
        </div>

        {relatedPosts.length > 0 && (
          <section className="mt-14 border-t border-border pt-10">
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em]">Keep reading</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {relatedPosts.map((item) => (
                <PostCard key={item.slug} post={item} />
              ))}
            </div>
          </section>
        )}
      </article>
    </SiteShell>
  );
}