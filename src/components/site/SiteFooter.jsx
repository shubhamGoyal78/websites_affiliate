import { Link } from "@tanstack/react-router";
import { Instagram, Youtube, Mail, Twitter } from "lucide-react";
import { openConsentBanner } from "@/lib/consent";

const COMPANY = [
  { label: "About us", to: "/about" },
  { label: "Contact", to: "/contact" },
  { label: "Affiliate disclosure", to: "/affiliate-disclosure" },
  { label: "Privacy policy", to: "/privacy" },
  { label: "Terms of use", to: "/terms" },
];

export default function SiteFooter({ categories = [], settings = {} }) {
  const socials = [
    { href: settings.instagram_url, label: "Instagram", Icon: Instagram },
    { href: settings.youtube_url, label: "YouTube", Icon: Youtube },
    { href: settings.x_url, label: "X", Icon: Twitter },
  ].filter((item) => item.href);

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-5 py-14 md:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-baseline gap-1.5">
              <span className="font-heading text-xl font-bold tracking-[-0.03em]">
                {(settings.site_name || "Pickwise").toLowerCase()}
              </span>
              <span className="font-display text-[9px] uppercase tracking-[0.22em] text-primary">india</span>
            </div>
            <p className="mt-4 max-w-sm font-editorial text-[15px] leading-relaxed text-muted-foreground">
              {settings.footer_text ||
                "A shortlist, not a catalogue. We research what Indian shoppers actually buy, verify prices by hand, and send you to the best offer."}
            </p>
            <div className="mt-6 flex gap-2">
              {socials.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="grid h-10 w-10 place-items-center rounded-md border border-border text-muted-foreground transition hover:text-foreground"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
              <a
                href={`mailto:${settings.contact_email || "hello@pickwise.in"}`}
                aria-label="Email"
                className="grid h-10 w-10 place-items-center rounded-md border border-border text-muted-foreground transition hover:text-foreground"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="md:col-span-4">
            <p className="font-display text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Categories
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {categories
                .filter((category) => !category.parent_category)
                .map((category) => (
                  <li key={category.slug}>
                    <Link
                      to="/category/$slug"
                      params={{ slug: category.slug }}
                      className="text-muted-foreground transition hover:text-foreground"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="font-display text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Company
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              {COMPANY.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-muted-foreground transition hover:text-foreground">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={openConsentBanner}
                  className="text-left text-muted-foreground transition hover:text-foreground"
                >
                  Cookie settings
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 rounded-lg border border-border bg-secondary/60 p-5">
          <p className="font-display text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            Affiliate disclosure
          </p>
          <p className="mt-2 max-w-4xl text-[13px] leading-relaxed text-muted-foreground">
            {settings.disclosure_text ||
              "As an Amazon Associate and affiliate partner, we earn from qualifying purchases."}{" "}
            When you buy through links on this site we may receive a small commission at no extra cost
            to you. Prices shown are manually recorded and verified on the date listed; always confirm
            the final price on the retailer's page before buying.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {settings.site_name || "Pickwise"}. Made for Indian shoppers.</p>
          <p className="font-display uppercase tracking-[0.18em]">Prices in ₹ · Updated weekly</p>
        </div>
      </div>
    </footer>
  );
}