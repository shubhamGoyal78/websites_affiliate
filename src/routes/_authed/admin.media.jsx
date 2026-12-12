const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { Image } from "@/components/ui/image";
import { Copy, Loader2, Trash2, Upload } from "lucide-react";

export const Route = createFileRoute("/_authed/admin/media")({
  head: () => ({ meta: [{ title: "Media library | Pickwise admin" }, { name: "robots", content: "noindex" }] }),
  component: MediaPage,
});

function MediaPage() {
  const [assets, setAssets] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const load = async () => {
    const page = await db.entities.MediaAsset.list({ sort: "-created_date", limit: 200 });
    setAssets(page.items || []);
  };

  useEffect(() => {
    load();
  }, []);

  const upload = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setMessage("");
    try {
      for (const file of files) {
        const { file_url } = await db.integrations.Core.UploadPublicFile({ file });
        await db.entities.MediaAsset.create({
          name: file.name,
          url: file_url,
          size_label: `${Math.round(file.size / 1024)} KB`,
        });
      }
      await load();
      setMessage(`Uploaded ${files.length} image${files.length > 1 ? "s" : ""}.`);
    } catch (err) {
      setMessage("Upload failed. Try a smaller image.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const remove = async (asset) => {
    if (!window.confirm("Remove this image from the library?")) return;
    await db.entities.MediaAsset.delete(asset.id);
    setAssets((current) => current.filter((item) => item.id !== asset.id));
  };

  const copy = async (url) => {
    await navigator.clipboard.writeText(url);
    setMessage("Image URL copied.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.02em]">Media library</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Product and cover images. Files are stored publicly, so anyone with the link can open them.
          </p>
        </div>
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md bg-primary px-4 font-display text-[10px] uppercase tracking-[0.14em] text-primary-foreground">
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          {uploading ? "Uploading…" : "Upload images"}
          <input type="file" accept="image/*" multiple className="hidden" onChange={upload} disabled={uploading} />
        </label>
      </div>

      {message && (
        <p className="rounded-md border border-border bg-secondary/60 px-4 py-3 text-sm">{message}</p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {assets.map((asset) => (
          <div key={asset.id} className="overflow-hidden rounded-lg border border-border bg-card">
            <Image src={asset.url} alt={asset.name} className="aspect-square w-full object-cover" />
            <div className="p-2.5">
              <p className="truncate text-[11px] font-medium">{asset.name}</p>
              <p className="text-[10px] text-muted-foreground">{asset.size_label}</p>
              <div className="mt-2 flex gap-1">
                <button
                  type="button"
                  onClick={() => copy(asset.url)}
                  aria-label="Copy URL"
                  className="grid h-7 w-7 place-items-center rounded border border-border text-muted-foreground hover:text-foreground"
                >
                  <Copy className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(asset)}
                  aria-label="Delete"
                  className="grid h-7 w-7 place-items-center rounded border border-border text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {!assets.length && (
        <p className="rounded-lg border border-dashed border-border px-5 py-12 text-center text-sm text-muted-foreground">
          No images yet. Upload product shots here, then paste the URL into a product.
        </p>
      )}
    </div>
  );
}