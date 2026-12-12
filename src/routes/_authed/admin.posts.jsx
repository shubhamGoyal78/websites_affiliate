const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Image } from "@/components/ui/image";
import { Plus, Trash2 } from "lucide-react";
import { formatDate } from "@/lib/format";

const TYPES = { roundup: "Roundup", review: "Review", comparison: "Comparison", buying_guide: "Buying guide" };

export const Route = createFileRoute("/_authed/admin/posts")({
  head: () => ({ meta: [{ title: "Content | Pickwise admin" }, { name: "robots", content: "noindex" }] }),
  component: PostsPage,
});

function PostsPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const page = await db.entities.BlogPost.list({ sort: "-created_date", limit: 200 });
    setPosts(page.items || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (post) => {
    const status = post.status === "published" ? "draft" : "published";
    setPosts((current) => current.map((item) => (item.id === post.id ? { ...item, status } : item)));
    await db.entities.BlogPost.update(post.id, { status });
  };

  const remove = async (post) => {
    if (!window.confirm(`Delete “${post.title}”?`)) return;
    await db.entities.BlogPost.delete(post.id);
    setPosts((current) => current.filter((item) => item.id !== post.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.02em]">Content</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Blog posts, roundups, comparisons and buying guides.
          </p>
        </div>
        <Link
          to="/admin/posts/$id"
          params={{ id: "new" }}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 font-display text-[10px] uppercase tracking-[0.14em] text-primary-foreground"
        >
          <Plus className="h-3.5 w-3.5" /> New content
        </Link>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="divide-y divide-border">
          {posts.map((post) => (
            <div key={post.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="h-12 w-16 shrink-0 overflow-hidden rounded bg-secondary">
                {post.cover_image && (
                  <Image src={post.cover_image} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  to="/admin/posts/$id"
                  params={{ id: post.id }}
                  className="line-clamp-1 font-medium hover:text-primary"
                >
                  {post.title}
                </Link>
                <p className="text-[11px] text-muted-foreground">
                  {TYPES[post.post_type] || "Guide"} · {formatDate(post.publish_date)} ·{" "}
                  {post.author || "Editorial Desk"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleStatus(post)}
                className={`rounded-full px-2.5 py-1 font-display text-[9px] uppercase tracking-[0.12em] ${
                  post.status === "published"
                    ? "bg-primary/10 text-primary"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {post.status === "published" ? "Live" : "Draft"}
              </button>
              <button
                type="button"
                onClick={() => remove(post)}
                aria-label="Delete"
                className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
        {!posts.length && !loading && (
          <p className="px-5 py-12 text-center text-sm text-muted-foreground">
            No content yet. Start with a roundup.
          </p>
        )}
        {loading && <p className="px-5 py-12 text-center text-sm text-muted-foreground">Loading…</p>}
      </div>
    </div>
  );
}