import NewsletterForm from "@/components/site/NewsletterForm";

export default function NewsletterSignup() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 lg:py-20">
        <div className="grid items-center gap-10 rounded-lg bg-foreground p-8 text-background md:grid-cols-2 md:p-12">
          <div>
            <p className="font-display text-[10px] uppercase tracking-[0.26em] text-background/60">
              The weekly edit
            </p>
            <h2 className="mt-3 text-balance font-heading text-3xl font-semibold tracking-[-0.03em]">
              One shortlist in your inbox. Every Friday.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-background/70">
              New picks, price drops we verified ourselves, and the deals that are genuinely worth
              waiting for.
            </p>
          </div>
          <NewsletterForm variant="dark" source="home" />
        </div>
      </div>
    </section>
  );
}