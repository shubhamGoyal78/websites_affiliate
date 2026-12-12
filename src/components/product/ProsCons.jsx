import { Check, X } from "lucide-react";

export default function ProsCons({ pros = [], cons = [] }) {
  if (!pros.length && !cons.length) return null;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-lg border border-border bg-card p-5">
        <p className="font-display text-[10px] uppercase tracking-[0.2em] text-primary">What works</p>
        <ul className="mt-3 space-y-2.5">
          {pros.map((item) => (
            <li key={item} className="flex gap-2.5 text-sm leading-relaxed">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.2} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-lg border border-border bg-card p-5">
        <p className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          What to know
        </p>
        <ul className="mt-3 space-y-2.5">
          {cons.map((item) => (
            <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground">
              <X className="mt-0.5 h-4 w-4 shrink-0 text-accent" strokeWidth={2.2} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}