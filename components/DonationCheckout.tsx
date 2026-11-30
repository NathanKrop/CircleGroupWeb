"use client";

import { FormEvent, useState } from "react";

export default function DonationCheckout({
  mode,
}: {
  mode: "sandbox" | "live" | null;
}) {
  const [amount, setAmount] = useState(1000);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/donations/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, name, email }),
      });
      const result = await response.json();
      if (!response.ok || typeof result.checkoutUrl !== "string") {
        setError(result.error || "Could not start checkout. Please try again.");
        setSubmitting(false);
        return;
      }
      window.location.assign(result.checkoutUrl);
    } catch {
      setError("Could not connect to checkout. Please try again.");
      setSubmitting(false);
    }
  }

  const inputClass = "mt-2 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-ink placeholder:text-ink/40";

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor="donation-amount" className="text-sm font-semibold text-ink">Amount (KES)</label>
        <input
          required
          id="donation-amount"
          type="number"
          min="1"
          max="1000000"
          step="1"
          inputMode="numeric"
          value={amount}
          onChange={(event) => setAmount(Number(event.target.value))}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="donor-name" className="text-sm font-semibold text-ink">Full name</label>
        <input required id="donor-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className={inputClass} placeholder="Your name" />
      </div>
      <div>
        <label htmlFor="donor-email" className="text-sm font-semibold text-ink">Email address</label>
        <input required type="email" id="donor-email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className={inputClass} placeholder="you@example.com" />
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-forest px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-leaf disabled:cursor-wait disabled:opacity-60"
      >
        {submitting ? "Connecting to secure checkout…" : "Continue to secure checkout"}
      </button>
      <p className="text-xs leading-relaxed text-ink/55">
        {mode === "sandbox"
          ? "Pesapal sandbox mode. No real payment will be collected."
          : mode === "live"
            ? "You will complete your payment securely on Pesapal."
            : "Checkout is currently unavailable."}
      </p>
    </form>
  );
}
