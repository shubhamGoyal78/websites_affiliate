import { createFileRoute } from "@tanstack/react-router";
import { getStaticPage } from "@/lib/server-fns";
import StaticPage from "@/components/site/StaticPage";

export const Route = createFileRoute("/terms")({
  loader: () => getStaticPage(),
  head: () => ({
    meta: [
      { title: "Terms of use | Pickwise" },
      {
        name: "description",
        content: "The terms that apply when you use Pickwise to research products and prices.",
      },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  const { categories, settings } = Route.useLoaderData();

  return (
    <StaticPage
      categories={categories}
      settings={settings}
      eyebrow="Terms"
      title="Terms of use"
      intro="Plain terms, because nobody should need a lawyer to read a shopping site."
    >
      <h2>Using this site</h2>
      <p>
        Pickwise is free to use. You may read, share and link to our pages. You may not copy our
        editorial content wholesale or present it as your own.
      </p>

      <h2>Prices and availability</h2>
      <p>
        Prices shown are manually recorded and verified on the date listed. They are indicative, not
        binding. Retailers can change prices, stock and offers at any time, so always confirm on the
        retailer's page before you buy.
      </p>

      <h2>External links</h2>
      <p>
        Buy buttons take you to third-party retailers. Their terms, returns policies and warranties
        apply to your purchase, not ours. We are not the seller and cannot process refunds.
      </p>

      <h2>Recommendations</h2>
      <p>
        Our recommendations are opinions based on research and, where noted, hands-on use. They are not
        a guarantee that a product will suit you.
      </p>

      <h2>Changes</h2>
      <p>
        We may update these terms as the site grows. The current version always lives on this page. For
        anything unclear, write to{" "}
        <a href={`mailto:${settings.contact_email || "hello@pickwise.in"}`}>
          {settings.contact_email || "hello@pickwise.in"}
        </a>
        .
      </p>
    </StaticPage>
  );
}