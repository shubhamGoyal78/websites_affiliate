import SiteShell from "./SiteShell";

export default function StaticPage({ categories = [], settings = {}, eyebrow, title, intro, children }) {
  return (
    <SiteShell categories={categories} settings={settings}>
      <div className="mx-auto max-w-3xl px-5 py-12 md:px-8 lg:py-16">
        <p className="font-display text-[10px] uppercase tracking-[0.26em] text-primary">{eyebrow}</p>
        <h1 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          {title}
        </h1>
        {intro && (
          <p className="mt-4 font-editorial text-[17px] leading-relaxed text-muted-foreground">
            {intro}
          </p>
        )}
        <div className="editorial-prose mt-8">{children}</div>
      </div>
    </SiteShell>
  );
}