import { createFileRoute } from "@tanstack/react-router";
import { getBlogList } from "@/lib/server-fns";
import SiteShell from "@/components/site/SiteShell";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import PostCard, { TYPE_LABELS } from "@/components/blog/PostCard";

const asText = (value) => (typeof value === "string" && value ? value : undefined);

export const Route = createFileRoute("/blog/")({
  validateSearch: (search) => ({ type: asText(search.type) }),
  loaderDeps: ({ search }) => search,
  loader: () => getBlogList(),
  head: () => ({
    meta: [
      { title: "Buying guides, roundups & comparisons | Pickwise" },
      {
        name: "description",
        content:
          "In-depth roundups, single-product reviews and head-to-head comparisons for shoppers in India, with prices verified by hand.",
      },
    ],
  }),
  component: BlogPage,
});

function BlogPage() {
  const { categories, settings, posts } = Route.useLoaderData();
  const { type } = Route.useSearch();
  const visible = type ? posts.filter((post) => post.post_type === type) : posts;
  const [lead, ...rest] = visible;

  return (
    <SiteShell categories={categories} settings={settings}>
      <div className="mx-auto max-w-7xl px-5 py-10 md:px-8 lg:py-14">
        <Breadcrumbs items={[{ label: "Guides" }]} />

        <div className="mt-5 border-b border-border pb-8">
          <h1 className="font-heading text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
            The journal
          </h1>
          <p className="mt-3 max-w-2xl font-editorial text-[16px] leading-relaxed text-muted-foreground">
            Roundups, reviews and head-to-head comparisons. Every recommendation is based on what is
            actually available in India, with the trade-offs written down.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {[{ label: "Everything", value: "" }, ...Object.entries(TYPE_LABELS).map(([value, label]) => ({ label, value }))].map(
            (option) => (
              <a
                key={option.label}
                href={option.value ? `/blog?type=${option.value}` : "/blog"}
                className={`rounded-full px-3.5 py-1.5 text-xs transition ${
                  (type || "") === option.value
                    ? "bg-foreground text-background"
                    : "border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                {option.label}
              </a>
            )
          )}
        </div>

        {lead && (
          <div className="mt-8">
            <PostCard post={lead} featured />
          </div>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>

        {!visible.length && (
          <p className="mt-10 rounded-lg border border-dashed border-border px-6 py-16 text-center text-sm text-muted-foreground">
            Nothing published in this format yet.
          </p>
        )}
      </div>
    </SiteShell>
  );
}