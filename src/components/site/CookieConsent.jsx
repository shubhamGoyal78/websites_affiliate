import { useEffect, useState } from "react";
import { readConsent, saveConsent, pushConsent, onConsentOpen } from "@/lib/consent";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const saved = readConsent();
    if (saved) pushConsent(saved);
    else setVisible(true);

    return onConsentOpen(() => setVisible(true));
  }, []);

  const choose = (state) => {
    saveConsent(state);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[9999] px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 rounded-lg border border-border bg-card p-5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.45)] sm:flex-row sm:items-center">
        <div className="flex-1">
          <p className="font-display text-[10px] uppercase tracking-[0.2em] text-primary">
            Cookies & privacy
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            We use cookies to understand which picks people actually open. You choose what we may
            measure. Read our{" "}
            <a href="/privacy" className="text-primary underline underline-offset-4">
              privacy policy
            </a>
            .
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => choose("denied")}
            className="h-11 flex-1 rounded-md border border-border px-4 font-display text-[10px] uppercase tracking-[0.14em] text-foreground transition hover:bg-secondary sm:flex-none"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => choose("granted")}
            className="h-11 flex-1 rounded-md bg-primary px-4 font-display text-[10px] uppercase tracking-[0.14em] text-primary-foreground transition hover:opacity-90 sm:flex-none"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}