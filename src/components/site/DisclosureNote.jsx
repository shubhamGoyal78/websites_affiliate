export default function DisclosureNote({ text, className = "" }) {
  return (
    <p className={`text-[12px] leading-relaxed text-muted-foreground ${className}`}>
      <span className="font-display uppercase tracking-[0.18em] text-[10px] text-foreground/70">
        Affiliate disclosure ·{" "}
      </span>
      {text ||
        "As an Amazon Associate and affiliate partner, we earn from qualifying purchases."}
    </p>
  );
}