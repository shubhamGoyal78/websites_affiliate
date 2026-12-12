import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, Heart, Menu, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import SiteSearch from "./SiteSearch";

const NAV = [
  { label: "Trending", to: "/" },
  { label: "Guides", to: "/blog" },
  { label: "About", to: "/about" },
];

export default function SiteHeader({ categories = [], siteName = "Pickwise" }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="hidden bg-foreground text-background md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-2 font-display text-[10px] uppercase tracking-[0.22em]">
          <span>Affiliate disclosure · we may earn a commission on purchases</span>
          <span>India · ₹ INR</span>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-3.5 md:px-8">
        <Link to="/" className="flex shrink-0 items-baseline gap-1.5">
          <span className="font-heading text-[22px] font-bold tracking-[-0.03em]">
            {siteName.toLowerCase()}
          </span>
          <span className="font-display text-[9px] uppercase tracking-[0.22em] text-primary">india</span>
        </Link>

        <nav className="ml-6 hidden items-center gap-6 text-sm font-medium lg:flex">
          <div className="group relative">
            <button
              type="button"
              className="flex items-center gap-1 py-2 text-muted-foreground transition hover:text-foreground"
            >
              Categories
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            <div className="invisible absolute left-0 top-full w-64 translate-y-1 rounded-lg border border-border bg-popover p-2 opacity-0 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.25)] transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              {categories
                .filter((category) => !category.parent_category)
                .map((category) => (
                  <Link
                    key={category.slug}
                    to="/category/$slug"
                    params={{ slug: category.slug }}
                    className="block rounded-md px-3 py-2 text-sm text-muted-foreground transition hover:bg-secondary hover:text-foreground"
                  >
                    {category.name}
                  </Link>
                ))}
            </div>
          </div>
          {NAV.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="py-2 text-muted-foreground transition hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden w-64 xl:block">
          <SiteSearch />
        </div>

        <div className="ml-auto flex items-center gap-0.5 xl:ml-2">
          <Link
            to="/wishlist"
            aria-label="Saved items"
            className="grid h-10 w-10 place-items-center rounded-md text-muted-foreground transition hover:bg-secondary hover:text-foreground"
          >
            <Heart className="h-4 w-4" />
          </Link>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label="Toggle menu"
            className="grid h-10 w-10 place-items-center rounded-md text-muted-foreground transition hover:bg-secondary hover:text-foreground lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background px-5 pb-6 pt-4 lg:hidden">
          <SiteSearch />
          <div className="mt-4 grid grid-cols-2 gap-1">
            {categories
              .filter((category) => !category.parent_category)
              .map((category) => (
                <Link
                  key={category.slug}
                  to="/category/$slug"
                  params={{ slug: category.slug }}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-2 py-2 text-sm text-muted-foreground transition hover:bg-secondary hover:text-foreground"
                >
                  {category.name}
                </Link>
              ))}
          </div>
          <div className="mt-3 flex gap-4 border-t border-border pt-3 text-sm">
            {NAV.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setOpen(false)}
                className="text-muted-foreground"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}