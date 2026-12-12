import { useState } from "react";

import { Send } from "lucide-react";

const API_BASE = 'http://localhost:3001';

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setState("saving");
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        }),
      });
      if (!response.ok) {
        throw new Error('Send failed');
      }
      setState("done");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setState("idle");
      setError("That didn't send. Please try again.");
    }
  };

  if (state === "done") {
    return (
      <div className="rounded-lg border border-primary/25 bg-primary/5 p-6">
        <p className="font-heading text-lg font-semibold">Message received.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Thanks for writing in. We read every message and reply to the ones that need a fix.
        </p>
        <button
          type="button"
          onClick={() => setState("idle")}
          className="mt-4 font-display text-[10px] uppercase tracking-[0.16em] text-primary"
        >
          Send another
        </button>
      </div>
    );
  }

  const field =
    "mt-1 w-full rounded-md border border-border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/40 focus:outline-none";

  return (
    <form onSubmit={submit} className="rounded-lg border border-border bg-card p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-display text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            Your name
          </span>
          <input required value={form.name} onChange={update("name")} className={field} placeholder="Riya Sharma" />
        </label>
        <label className="block text-sm">
          <span className="font-display text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            Email
          </span>
          <input
            required
            type="email"
            value={form.email}
            onChange={update("email")}
            className={field}
            placeholder="you@email.com"
          />
        </label>
      </div>
      <label className="mt-4 block text-sm">
        <span className="font-display text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Subject
        </span>
        <input value={form.subject} onChange={update("subject")} className={field} placeholder="Price is out of date" />
      </label>
      <label className="mt-4 block text-sm">
        <span className="font-display text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Message
        </span>
        <textarea
          required
          rows={5}
          value={form.message}
          onChange={update("message")}
          className={field}
          placeholder="Tell us what you need."
        />
      </label>
      {error && <p className="mt-3 text-[12px] text-destructive">{error}</p>}
      <button
        type="submit"
        disabled={state === "saving"}
        className="mt-5 inline-flex h-12 items-center gap-2 rounded-md bg-primary px-6 font-display text-[10px] uppercase tracking-[0.16em] text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
      >
        {state === "saving" ? "Sending…" : "Send message"}
        <Send className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}
