"use client";

import { useState, type FormEvent } from "react";
import {
  DONATION_PRESETS,
  MAX_DONATION_DOLLARS,
  SHIRT_SIZES,
  TEAM_ENTRY_DOLLARS,
} from "@/lib/townies";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

/**
 * Team registration. Collects both players, then hands off to Stripe Checkout
 * for payment; nothing is registered until Stripe says the card went through.
 */
export default function RegisterForm() {
  // "0", a preset amount, or "other" (then customDonation holds the number).
  const [donationChoice, setDonationChoice] = useState("0");
  const [customDonation, setCustomDonation] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const typed = Math.floor(Number(customDonation));
  const donation =
    donationChoice === "other" ? (typed > 0 ? typed : 0) : Number(donationChoice);
  const total = TEAM_ENTRY_DOLLARS + donation;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setError("");
    if (!form.reportValidity()) return;

    const fields = Object.fromEntries(new FormData(form));
    setSending(true);
    try {
      const res = await fetch("/api/townies/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, donation }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && typeof data.url === "string") {
        // Leave `sending` on: the browser is on its way to Stripe.
        window.location.assign(data.url);
        return;
      }
      setError(
        data.error ||
          "We couldn't start checkout. Nothing was charged. Please try again in a minute."
      );
    } catch {
      setError(
        "We couldn't reach the server. Nothing was charged. Check your connection and try again."
      );
    }
    setSending(false);
  }

  return (
    <form id="register-form" onSubmit={onSubmit}>
      <fieldset>
        <legend>Player 1</legend>
        <div className="field">
          <label className="tw-label" htmlFor="p1-name">Full name</label>
          <input id="p1-name" name="p1Name" type="text" autoComplete="name" maxLength={100} required />
        </div>
        <div className="field-row">
          <div className="field">
            <label className="tw-label" htmlFor="p1-email">Email</label>
            <input id="p1-email" name="p1Email" type="email" autoComplete="email" required />
          </div>
          <div className="field">
            <label className="tw-label" htmlFor="p1-phone">Mobile phone</label>
            <input id="p1-phone" name="p1Phone" type="tel" autoComplete="tel" maxLength={40} required />
          </div>
        </div>
        <div className="field">
          <label className="tw-label" htmlFor="p1-shirt">Shirt size</label>
          <select id="p1-shirt" name="p1Shirt" defaultValue="" required>
            <option value="" disabled>Choose a size</option>
            {SHIRT_SIZES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </fieldset>

      <fieldset>
        <legend>Player 2</legend>
        <div className="field-row">
          <div className="field">
            <label className="tw-label" htmlFor="p2-name">Teammate&apos;s full name</label>
            <input id="p2-name" name="p2Name" type="text" autoComplete="off" maxLength={100} required />
          </div>
          <div className="field">
            <label className="tw-label" htmlFor="p2-shirt">Teammate&apos;s shirt size</label>
            <select id="p2-shirt" name="p2Shirt" defaultValue="" required>
              <option value="" disabled>Choose a size</option>
              {SHIRT_SIZES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label className="tw-label" htmlFor="p2-email">Teammate&apos;s email</label>
            <input id="p2-email" name="p2Email" type="email" autoComplete="off" required />
          </div>
          <div className="field">
            <label className="tw-label" htmlFor="p2-phone">Teammate&apos;s mobile phone</label>
            <input id="p2-phone" name="p2Phone" type="tel" autoComplete="off" maxLength={40} required />
          </div>
        </div>
        <p className="help">So tee times and updates reach both of you.</p>
      </fieldset>

      <fieldset>
        <legend>1st round pairing</legend>
        <div className="field">
          <label className="tw-label" htmlFor="pairing">
            Team you&apos;d like to play with <span className="opt">(optional)</span>
          </label>
          <input id="pairing" name="pairing" type="text" autoComplete="off" maxLength={200} placeholder="Their names" />
          <p className="help">
            While we cannot guarantee it, we will try to put you with another team of
            your choosing for the 1st round. 2nd round pairings will be based on flight.
          </p>
        </div>
      </fieldset>

      <fieldset>
        <legend>Add a donation</legend>
        <p className="help">Optional. Every dollar here goes to Elizabeth&apos;s Gift.</p>
        <div className="chips" role="radiogroup" aria-label="Donation amount">
          {["0", ...DONATION_PRESETS.map(String), "other"].map((value) => (
            <label key={value}>
              <input
                type="radio"
                name="donationChoice"
                value={value}
                checked={donationChoice === value}
                onChange={() => setDonationChoice(value)}
              />
              {value === "0" ? "None" : value === "other" ? "Other" : usd.format(Number(value))}
            </label>
          ))}
        </div>
        {donationChoice === "other" && (
          <div className="field">
            <label className="tw-label" htmlFor="don-custom">Donation amount, in dollars</label>
            <input
              id="don-custom"
              type="number"
              min={1}
              max={MAX_DONATION_DOLLARS}
              step={1}
              inputMode="numeric"
              value={customDonation}
              onChange={(e) => setCustomDonation(e.target.value)}
              required
            />
          </div>
        )}
      </fieldset>

      {/* Bots fill every field they find; people never see this one. */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <dl className="summary" aria-live="polite">
        <div>
          <dt>Team entry</dt>
          <dd>{usd.format(TEAM_ENTRY_DOLLARS)}</dd>
        </div>
        <div>
          <dt>Donation to Elizabeth&apos;s Gift</dt>
          <dd>{usd.format(donation)}</dd>
        </div>
        <div className="total">
          <dt className="tw-label">Total</dt>
          <dd>{usd.format(total)}</dd>
        </div>
      </dl>

      <div className="form-foot">
        <button className="tw-btn tw-btn-primary" type="submit" disabled={sending}>
          {sending ? "Opening Checkout" : "Continue to Payment"}
        </button>
        <p>You&apos;ll pay by card on the next step, handled by Stripe.</p>
      </div>
      {error && (
        <div className="notice notice-error" role="alert">
          {error}
        </div>
      )}
    </form>
  );
}
