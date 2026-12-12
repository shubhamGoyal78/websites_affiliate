import { useState } from "react";
import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  Link2,
  Mail,
  Menu,
  Newspaper,
  Package,
  Settings,
  ExternalLink,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/admin")({
  component: AdminLayout,
});

const NAV = [
  { label: "Dashboard", to: "/admin", icon: LayoutDashboard },
  { label: "Products", to: "/admin/products", icon: Package },
  { label: "Content", to: "/admin/posts", icon: Newspaper },
  { label: "Categories", to: "/admin/categories", icon: FolderTree },
  { label: "Affiliate programs", to: "/admin/programs", icon: Link2 },
  { label: "Subscribers", to: "/admin/subscribers", icon: Mail },
  { label: "Media", to: "/admin/media", icon: ImageIcon },
  { label: "Site settings", to: "/admin/settings", icon: Settings },
];

function AdminLayout() {
  const { user } = Route.useRouteContext();
  const { logout } = useAuth();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [open, setOpen] = useState(false);

  if (!user) return null;

  if (user.role !== "admin") {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-6">
        <div className="max-w-md rounded-lg border border-border bg-card p-8 text-center">
          <BarChart3 className="mx-auto h-8 w-8 text-muted-foreground" />
          <h1 className="mt-4 font-heading text-xl font-semibold">Admin access only</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You are signed in as {user.email}, which is not an admin account. Ask the site owner to
            grant admin access.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Link
              to="/"
              className="inline-flex h-11 items-center rounded-md border border-border px-4 font-display text-[10px] uppercase tracking-[0.14em]"
            >
              Back to site
            </Link>
            <button
              type="button"
              onClick={() => logout("/")}
              className="inline-flex h-11 items-center rounded-md bg-primary px-4 font-display text-[10px] uppercase tracking-[0.14em] text-primary-foreground"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-border bg-card transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <Link to="/admin" className="flex items-baseline gap-1.5">
            <span className="font-heading text-base font-bold tracking-[-0.03em]">pickwise</span>
            <span className="font-display text-[9px] uppercase tracking-[0.2em] text-primary">admin</span>
          </Link>
          <button type="button" className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
            <Menu className="h-4 w-4" />
          </button>
        </div>

        <nav className="p-3">
          {NAV.map((item) => {
            const active = item.to === "/admin" ? pathname === "/admin" : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={`mb-0.5 flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm transition ${
                  active
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute inset-x-0 bottom-0 border-t border-border p-3">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-secondary hover:text-foreground"
          >
            <ExternalLink className="h-4 w-4" /> View site
          </Link>
          <button
            type="button"
            onClick={() => logout("/")}
            className="flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-secondary hover:text-foreground"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      {open && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
        />
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/90 px-5 backdrop-blur">
          <button
            type="button"
            className="lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="text-sm text-muted-foreground">
            Signed in as <span className="text-foreground">{user.email}</span>
          </p>
        </header>
        <main className="p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}