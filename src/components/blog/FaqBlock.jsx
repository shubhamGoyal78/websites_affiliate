export default function FaqBlock({ faq = [] }) {
  const items = faq.filter((item) => item?.question && item?.answer);
  if (!items.length) return null;

  return (
    <section className="mt-12 border-t border-border pt-10">
      <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em]">Questions we get asked</h2>
      <div className="mt-6 divide-y divide-border rounded-lg border border-border bg-card">
        {items.map((item) => (
          <details key={item.question} className="group p-5">
            <summary className="flex cursor-pointer items-center justify-between gap-4 font-heading text-[15px] font-semibold">
              {item.question}
              <span className="font-display text-lg text-muted-foreground transition group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 font-editorial text-[16px] leading-relaxed text-muted-foreground">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}