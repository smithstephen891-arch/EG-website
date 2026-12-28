"use client";

import { useState, type FormEvent } from "react";

/** Sponsor inquiry: emails the organizers, who reply with the packages. */
export default function SponsorForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setError("");
    if (!form.reportValidity()) return;

    const fields = Object.fromEntries(new FormData(form));
    setStatus("sending");
    try {
      const res = await fetch("/api/townies/sponsor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setSentTo(String(fields.email ?? ""));
        setStatus("sent");
        form.reset();
        return;
      }
      setError(data.error || "That didn't send. Please try again in a minute.");
    } catch {
      setError("We couldn't reach the server. Check your connection and try again.");
    }
    setStatus("idle");
  }

  return (
    <form id="sponsor" onSubmit={onSubmit}>
      <fieldset>
        <legend>Sponsor the Open</legend>
        <p>
          Sponsorships send more of the weekend to Elizabeth&apos;s Gift. Tell us where
          to reach you and we&apos;ll send the details.
        </p>
        <div className="field-row">
          <div className="field">
            <label className="tw-label" htmlFor="sp-name">Your name</label>
            <input id="sp-name" name="name" type="text" autoComplete="name" maxLength={100} required />
          </div>
          <div className="field">
            <label className="tw-label" htmlFor="sp-company">
              Company <span className="opt">(optional)</span>
            </label>
            <input id="sp-company" name="company" type="text" autoComplete="organization" maxLength={100} />
          </div>
        </div>
        <div className="field">
          <label className="tw-label" htmlFor="sp-email">Email</label>
          <input id="sp-email" name="email" type="email" autoComplete="email" required />
        </div>
      </fieldset>

      <div className="hp" aria-hidden="true">
        <label htmlFor="sp-website">Website</label>
        <input id="sp-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="form-foot">
        <button className="tw-btn tw-btn-primary" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending" : "Send Me Details"}
        </button>
      </div>
      {status === "sent" && (
        <div className="notice" role="status">
          Got it. We&apos;ll send sponsorship details to {sentTo}.
        </div>
      )}
      {error && (
        <div className="notice notice-error" role="alert">
          {error}
        </div>
      )}
    </form>
  );
}
