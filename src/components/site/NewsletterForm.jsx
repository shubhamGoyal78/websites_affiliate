import { useState } from "react";

import { ArrowRight, Check } from "lucide-react";

const API_BASE = 'http://localhost:3001';

export default function NewsletterForm({ variant = "light", source = "home" }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  const dark = variant === "dark";

  const submit = async (event) => {
    event.preventDefault();
    const value = email.trim().toLowerCase();
    if (!value) return;
    setState("saving");
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/subscribers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: value, source }),
      });
      if (!response.ok && response.status !== 409) {
        throw new Error('Subscribe failed');
      }
      setState("done");
    } catch (err) {
      setState("idle");
      setError("That didn't save. Please try again.");
    }
  };

  if (state === "done") {
    return (
      <div
        className={`flex items-center gap-3 rounded-lg border px-5 py-4 ${
          dark ? "border-background/20 bg-background/10" : "border-border bg-secondary/60"
        }`}
      >
        <Check className="h-5 w-5 text-primary" />
        <p className="text-sm">You're on the list. Look out for Friday's edit.</p>
      </div>
    );
  }

  return (
    <div>
      <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@email.com"
          aria-label="Email address"
          className={`h-12 flex-1 rounded-md border px-4 text-sm focus:outline-none ${
            dark
              ? "border-background/20 bg-background/10 text-background placeholder:text-background/50 focus:border-background/50"
              : "border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-primary/40"
          }`}
        />
        <button
          type="submit"
          disabled={state === "saving"}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-5 font-display text-[10px] uppercase tracking-[0.16em] text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
        >
          {state === "saving" ? "Saving…" : "Get the edit"}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>
      {error && <p className="mt-2 text-[12px] text-destructive">{error}</p>}
      <p className={`mt-3 text-[11px] ${dark ? "text-background/50" : "text-muted-foreground"}`}>
        No spam. One email a week. Unsubscribe in one click.
      </p>
    </div>
  );
}
