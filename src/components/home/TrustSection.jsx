import { BadgeCheck, IndianRupee, Layers, ShieldCheck } from "lucide-react";

const POINTS = [
  {
    icon: IndianRupee,
    title: "Prices checked by hand",
    body: "No scraped feeds. Every price carries the date we last verified it, so you know how fresh it is.",
  },
  {
    icon: Layers,
    title: "A shortlist, not a catalogue",
    body: "Three picks per category, each with a clear reason to exist and the trade-offs spelled out.",
  },
  {
    icon: BadgeCheck,
    title: "Every partner compared",
    body: "Amazon, Flipkart, Myntra and brand stores sit side by side. You choose the best offer.",
  },
  {
    icon: ShieldCheck,
    title: "Disclosure up front",
    body: "We earn a commission on some links. It never changes what gets recommended.",
  },
];

export default function TrustSection() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 lg:py-20">
        <p className="font-display text-[10px] uppercase tracking-[0.26em] text-primary">Why trust us</p>
        <h2 className="mt-3 max-w-2xl text-balance font-heading text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          Recommendations that survive the return window.
        </h2>

        <div className="mt-10 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {POINTS.map((point) => (
            <div key={point.title} className="bg-background p-6">
              <point.icon className="h-5 w-5 text-primary" strokeWidth={1.6} />
              <h3 className="mt-4 font-heading text-base font-semibold tracking-[-0.01em]">
                {point.title}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{point.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}