import { useEffect, useState } from "react";
import { Check, Link2, Mail, MessageCircle, Twitter } from "lucide-react";

export default function ShareButtons({ title = "", url = "" }) {
  const [href, setHref] = useState(url);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!url) setHref(window.location.href);
  }, [url]);

  const share = (target) => {
    const encoded = encodeURIComponent(href);
    const text = encodeURIComponent(title);
    if (target === "x") return `https://x.com/intent/tweet?text=${text}&url=${encoded}`;
    if (target === "whatsapp") return `https://wa.me/?text=${text}%20${encoded}`;
    return `mailto:?subject=${text}&body=${encoded}`;
  };

  const copy = async () => {
    await navigator.clipboard.writeText(href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const base =
    "grid h-10 w-10 place-items-center rounded-md border border-border text-muted-foreground transition hover:border-primary/40 hover:text-foreground";

  return (
    <div className="flex items-center gap-2">
      <span className="font-display text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
        Share
      </span>
      <a href={share("x")} target="_blank" rel="noopener noreferrer" aria-label="Share on X" className={base}>
        <Twitter className="h-4 w-4" />
      </a>
      <a
        href={share("whatsapp")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
        className={base}
      >
        <MessageCircle className="h-4 w-4" />
      </a>
      <a href={share("mail")} aria-label="Share by email" className={base}>
        <Mail className="h-4 w-4" />
      </a>
      <button type="button" onClick={copy} aria-label="Copy link" className={base}>
        {copied ? <Check className="h-4 w-4 text-primary" /> : <Link2 className="h-4 w-4" />}
      </button>
    </div>
  );
}