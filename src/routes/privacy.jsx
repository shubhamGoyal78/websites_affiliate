import { createFileRoute } from "@tanstack/react-router";
import { getStaticPage } from "@/lib/server-fns";
import StaticPage from "@/components/site/StaticPage";

export const Route = createFileRoute("/privacy")({
  loader: () => getStaticPage(),
  head: () => ({
    meta: [
      { title: "Privacy policy | Pickwise" },
      {
        name: "description",
        content: "What data Pickwise collects, how cookies are used, and how to get your data removed.",
      },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  const { categories, settings } = Route.useLoaderData();

  return (
    <StaticPage
      categories={categories}
      settings={settings}
      eyebrow="Privacy"
      title="Privacy policy"
      intro="We collect as little as we can get away with, and we do not sell anything we collect."
    >
      <h2>What we collect</h2>
      <ul>
        <li>Your email address, if you subscribe to the newsletter.</li>
        <li>Your name, email and message, if you use the contact form.</li>
        <li>
          Anonymous click data when you use a buy button: the product, the partner, the page you came
          from and whether you were on mobile or desktop. No account, no email.
        </li>
        <li>Your saved items, stored in your own browser. We never see them.</li>
      </ul>

      <h2>Cookies and analytics</h2>
      <p>
        Essential cookies keep the site working. Analytics cookies only run if you press Accept on the
        cookie banner, and you can change your mind at any time using the Cookie settings link in the
        footer.
      </p>

      <h2>Affiliate links</h2>
      <p>
        Buy buttons send you through our own redirect, which records the click before forwarding you to
        the retailer. The retailer may then set its own cookies, which are governed by its policy, not
        ours.
      </p>

      <h2>Your rights</h2>
      <p>
        Write to{" "}
        <a href={`mailto:${settings.contact_email || "hello@pickwise.in"}`}>
          {settings.contact_email || "hello@pickwise.in"}
        </a>{" "}
        to see, correct or delete anything we hold about you. Newsletter subscribers can unsubscribe
        from any email.
      </p>
    </StaticPage>
  );
}