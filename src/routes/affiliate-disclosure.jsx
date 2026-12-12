import { createFileRoute } from "@tanstack/react-router";
import { getStaticPage } from "@/lib/server-fns";
import StaticPage from "@/components/site/StaticPage";

export const Route = createFileRoute("/affiliate-disclosure")({
  loader: () => getStaticPage(),
  head: () => ({
    meta: [
      { title: "Affiliate disclosure | Pickwise" },
      {
        name: "description",
        content:
          "How Pickwise earns money from affiliate links, and why it never changes our recommendations.",
      },
    ],
  }),
  component: DisclosurePage,
});

function DisclosurePage() {
  const { categories, settings } = Route.useLoaderData();

  return (
    <StaticPage
      categories={categories}
      settings={settings}
      eyebrow="Affiliate disclosure"
      title="How we make money"
      intro={settings.disclosure_text}
    >
      <h2>The short version</h2>
      <p>
        As an Amazon Associate and affiliate partner, we earn from qualifying purchases. When you click
        a buy button and complete a purchase, the retailer may pay us a small commission. You pay the
        same price either way.
      </p>

      <h2>Who we work with</h2>
      <p>
        Our buy buttons can point to Amazon, Flipkart, Myntra, brand stores and other affiliate
        networks. Each product page lists every partner we have a link for, with the primary option
        first.
      </p>

      <h2>What commission never buys</h2>
      <ul>
        <li>It never changes which product we recommend.</li>
        <li>It never changes the order of a roundup.</li>
        <li>It never hides a trade-off we found while testing.</li>
      </ul>
      <p>
        Where two products are genuinely close, we say so, and we tell you which one we would buy
        ourselves.
      </p>

      <h2>Prices</h2>
      <p>
        Prices are entered manually with the date we last verified them. Retailers change prices
        constantly, so the figure on a retailer's page is always the one that counts. If you spot an
        outdated price, please tell us.
      </p>

      <h2>Questions</h2>
      <p>
        Write to{" "}
        <a href={`mailto:${settings.contact_email || "hello@pickwise.in"}`}>
          {settings.contact_email || "hello@pickwise.in"}
        </a>{" "}
        if anything here is unclear.
      </p>
    </StaticPage>
  );
}