import { createFileRoute } from "@tanstack/react-router";
import { getStaticPage } from "@/lib/server-fns";
import SiteShell from "@/components/site/SiteShell";
import ContactForm from "@/components/site/ContactForm";

export const Route = createFileRoute("/contact")({
  loader: () => getStaticPage(),
  head: () => ({
    meta: [
      { title: "Contact Pickwise" },
      {
        name: "description",
        content: "Report a wrong price, suggest a product, or ask about a partnership.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { categories, settings } = Route.useLoaderData();

  return (
    <SiteShell categories={categories} settings={settings}>
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-12 md:px-8 lg:grid-cols-2 lg:py-16">
        <div>
          <p className="font-display text-[10px] uppercase tracking-[0.26em] text-primary">Contact</p>
          <h1 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
            Tell us what's wrong, or what's missing.
          </h1>
          <p className="mt-4 font-editorial text-[17px] leading-relaxed text-muted-foreground">
            Wrong price, dead link, a product we should look at, or a brand that wants to be considered:
            this form reaches the editorial desk directly.
          </p>

          <dl className="mt-8 space-y-5 border-t border-border pt-6 text-sm">
            <div>
              <dt className="font-display text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                Email
              </dt>
              <dd className="mt-1">
                <a
                  href={`mailto:${settings.contact_email || "hello@pickwise.in"}`}
                  className="text-primary underline underline-offset-4"
                >
                  {settings.contact_email || "hello@pickwise.in"}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-display text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                Response time
              </dt>
              <dd className="mt-1 text-muted-foreground">Usually within two working days.</dd>
            </div>
            <div>
              <dt className="font-display text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                Partnerships
              </dt>
              <dd className="mt-1 text-muted-foreground">
                We accept affiliate partnerships, never paid rankings.
              </dd>
            </div>
          </dl>
        </div>

        <ContactForm />
      </div>
    </SiteShell>
  );
}