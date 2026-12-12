import { createFileRoute } from "@tanstack/react-router";
import { getStaticPage } from "@/lib/server-fns";
import StaticPage from "@/components/site/StaticPage";

export const Route = createFileRoute("/about")({
  loader: () => getStaticPage(),
  head: () => ({
    meta: [
      { title: "About Pickwise — how we choose what to recommend" },
      {
        name: "description",
        content:
          "Pickwise is a small editorial desk that researches products for Indian shoppers and explains the trade-offs before you buy.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { categories, settings } = Route.useLoaderData();

  return (
    <StaticPage
      categories={categories}
      settings={settings}
      eyebrow="About us"
      title="We write the shortlist so you don't have to read forty reviews."
      intro="Pickwise is a small editorial desk in India. We research the products people actually buy, verify the prices ourselves, and tell you which one to pick and why."
    >
      <h2>How we choose</h2>
      <p>
        Every category starts with a long list built from what is genuinely available in India: retail
        listings, brand specs and the questions readers send us. We narrow it down to three picks, each
        with a clear job: the safest buy, the upgrade, and the one that makes sense on a tight budget.
      </p>
      <p>
        We write down the trade-offs too. If a product has an average microphone or a lid that warps,
        it belongs in the article, not in the fine print.
      </p>

      <h2>How we handle prices</h2>
      <p>
        We do not scrape live prices. Every price on this site is entered by hand with the date we last
        checked it, so you always know how fresh it is. Prices in India move constantly, so treat our
        figure as a reference and confirm the final amount on the retailer's page.
      </p>

      <h2>How we make money</h2>
      <p>
        When you buy through a link on this site, we may earn a small commission. It costs you nothing
        extra and it never changes which product we recommend or where we rank it. Our{" "}
        <a href="/affiliate-disclosure">affiliate disclosure</a> explains this in detail.
      </p>

      <h2>Corrections</h2>
      <p>
        If something is out of date or simply wrong, tell us. Write to{" "}
        <a href={`mailto:${settings.contact_email || "hello@pickwise.in"}`}>
          {settings.contact_email || "hello@pickwise.in"}
        </a>{" "}
        and we will fix it and note the change.
      </p>
    </StaticPage>
  );
}