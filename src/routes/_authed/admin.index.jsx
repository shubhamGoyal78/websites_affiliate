const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Package, Newspaper, MousePointerClick, TrendingUp } from "lucide-react";
import StatCard from "@/components/admin/StatCard";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/")({
  head: () => ({ meta: [{ title: "Dashboard | Pickwise admin" }, { name: "robots", content: "noindex" }] }),
  component: DashboardPage,
});

const DAY = 86400000;

function DashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const [productCount, postCount, clickCount, topProducts, recentClicks] = await Promise.all([
        db.entities.Product.count({}),
        db.entities.BlogPost.count({}),
        db.entities.ClickLog.count({}),
        db.entities.Product.list({ sort: "-click_count", limit: 10 }),
        db.entities.ClickLog.list({ sort: "-created_date", limit: 500 }),
      ]);

      const clicks = recentClicks.items || [];
      const now = Date.now();
      const within = (days) =>
        clicks.filter((click) => now - new Date(click.created_date).getTime() <= days * DAY).length;

      const perProgram = {};
      clicks.forEach((click) => {
        const key = click.program || "Other";
        perProgram[key] = (perProgram[key] || 0) + 1;
      });

      const days = [];
      for (let index = 13; index >= 0; index -= 1) {
        const start = new Date(now - index * DAY);
        const key = start.toISOString().slice(0, 10);
        days.push({
          key,
          label: start.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }),
          count: clicks.filter((click) => String(click.created_date).slice(0, 10) === key).length,
        });
      }

      if (!active) return;
      setData({
        productCount,
        postCount,
        clickCount,
        topProducts: topProducts.items || [],
        today: within(1),
        week: within(7),
        month: within(30),
        perProgram: Object.entries(perProgram).sort((a, b) => b[1] - a[1]),
        days,
      });
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  if (!data) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="h-28 animate-pulse rounded-lg bg-secondary" />
        ))}
      </div>
    );
  }

  const peak = Math.max(...data.days.map((day) => day.count), 1);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-[-0.02em]">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Everything you need to know about the site at a glance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Products" value={data.productCount} icon={Package} hint="All statuses" />
        <StatCard label="Content pieces" value={data.postCount} icon={Newspaper} hint="Posts and roundups" />
        <StatCard label="Total clicks" value={data.clickCount} icon={MousePointerClick} hint="All time" />
        <StatCard label="Clicks this week" value={data.week} icon={TrendingUp} hint={`${data.today} today`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <p className="font-display text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              Clicks, last 14 days
            </p>
            <p className="text-[11px] text-muted-foreground">{data.month} in 30 days</p>
          </div>
          <div className="mt-5 flex h-40 items-end gap-1.5">
            {data.days.map((day) => (
              <div key={day.key} className="group flex flex-1 flex-col items-center gap-1.5">
                <div
                  className="w-full rounded-t bg-primary/80 transition group-hover:bg-primary"
                  style={{ height: `${Math.max((day.count / peak) * 130, 2)}px` }}
                  title={`${day.count} clicks on ${day.label}`}
                />
                <span className="font-display text-[8px] text-muted-foreground">{day.label.split(" ")[0]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <p className="font-display text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            Clicks per program
          </p>
          <div className="mt-4 space-y-3">
            {data.perProgram.length ? (
              data.perProgram.map(([program, count]) => (
                <div key={program}>
                  <div className="flex items-center justify-between text-xs">
                    <span>{program}</span>
                    <span className="font-display text-muted-foreground">{count}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${(count / data.perProgram[0][1]) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">No clicks recorded yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border p-5">
          <p className="font-display text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            Top 10 clicked products
          </p>
          <Link to="/admin/products" className="text-[11px] text-primary">
            Manage products →
          </Link>
        </div>
        <div className="divide-y divide-border">
          {data.topProducts.map((product, index) => (
            <div key={product.id} className="flex items-center gap-3 px-5 py-3">
              <span className="font-display text-[10px] text-muted-foreground">{index + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{product.title}</p>
                <p className="text-[11px] text-muted-foreground">
                  {product.brand} · updated {formatDate(product.price_last_updated)}
                </p>
              </div>
              <span className="font-display text-sm">{product.click_count || 0}</span>
              <Link
                to="/admin/products/$id"
                params={{ id: product.id }}
                className="text-[11px] text-primary"
              >
                Edit
              </Link>
            </div>
          ))}
          {!data.topProducts.length && (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">
              No products yet. Add your first one.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}