import { useState } from "react";

import { Image } from "@/components/ui/image";
import { Loader2, Upload } from "lucide-react";

const API_BASE = 'http://localhost:3001';

export default function ImageField({ label = "Image", value, onChange, hint }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch(`${API_BASE}/api/upload`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      const { file_url } = await response.json();
      onChange(file_url);
    } catch (err) {
      setError("Upload failed. Try a smaller image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <span className="font-display text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </span>
      <div className="mt-1 flex gap-3">
        <div className="w-24 shrink-0 overflow-hidden rounded-md border border-border bg-secondary">
          {value ? (
            <Image src={value} alt="" className="aspect-square w-full object-cover" />
          ) : (
            <div className="grid aspect-square place-items-center text-[10px] text-muted-foreground">
              No image
            </div>
          )}
        </div>
        <div className="flex-1 space-y-2">
          <input
            value={value || ""}
            onChange={(event) => onChange(event.target.value)}
            placeholder="https://… or upload"
            className="w-full rounded-md border border-border bg-card px-3 py-2 text-sm focus:border-primary/40 focus:outline-none"
          />
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border px-3 font-display text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition hover:text-foreground">
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {uploading ? "Uploading" : "Upload"}
            <input type="file" accept="image/*" className="hidden" onChange={upload} disabled={uploading} />
          </label>
          {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
          {error && <p className="text-[11px] text-destructive">{error}</p>}
        </div>
      </div>
    </div>
  );
}
