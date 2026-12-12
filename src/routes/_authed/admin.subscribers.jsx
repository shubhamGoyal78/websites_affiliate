const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { Download, Trash2 } from "lucide-react";
import { downloadFile, toCsv } from "@/lib/csv";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/subscribers")({
  head: () => ({ meta: [{ title: "Subscribers | Pickwise admin" }, { name: "robots", content: "noindex" }] }),
  component: SubscribersPage,
});

function SubscribersPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.entities.Subscriber.list({ sort: "-created_date", limit: 1000 }).then((page) => {
      setRows(page.items || []);
      setLoading(false);
    });
  }, []);

  const remove = async (row) => {
    await db.entities.Subscriber.delete(row.id);
    setRows((current) => current.filter((item) => item.id !== row.id));
  };

  const exportCsv = () => {
    downloadFile(
      `pickwise-subscribers-${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv(rows, [
        { key: "email", label: "email" },
        { key: "source", label: "source" },
        { key: "created_date", label: "subscribed_at" },
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.02em]">Subscribers</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {rows.length} people on the weekly edit.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-3 font-display text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
        >
          <Download className="h-3.5 w-3.5" /> Export CSV
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-secondary/50">
              {["Email", "Source", "Joined", ""].map((head) => (
                <th
                  key={head}
                  className="border-b border-border px-4 py-3 text-left font-display text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">{row.email}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{row.source || "home"}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(row.created_date)}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => remove(row)}
                    aria-label="Delete"
                    className="grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && !loading && (
          <p className="px-5 py-12 text-center text-sm text-muted-foreground">
            No subscribers yet. The signup form is live on the home page and blog posts.
          </p>
        )}
      </div>
    </div>
  );
}