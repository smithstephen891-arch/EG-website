import { NextResponse } from "next/server";
import Stripe from "stripe";
import { Resend } from "resend";
import {
  REGISTRATION_KIND,
  TOWNIES_DEFAULT_TO_EMAIL,
  TOWNIES_FROM_EMAIL,
  escapeHtml,
} from "@/lib/townies";

/**
 * Stripe calls this when a Checkout session is paid. For a Townies Open
 * registration it emails the team's details to the organizers.
 *
 * Set up in Stripe: Developers -> Webhooks -> Add endpoint, URL
 * https://www.elizabethsgift.com/api/townies/stripe-webhook, event
 * "checkout.session.completed". Put the endpoint's signing secret in
 * STRIPE_WEBHOOK_SECRET.
 *
 * Stripe retries a delivery that does not get a 2xx, so a failed email send
 * answers 500 on purpose: the registration email is the organizers' only
 * push notification, and a retry is better than silence. The payment itself
 * is always in the Stripe dashboard either way.
 */
export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secretKey || !webhookSecret) {
    console.error("Townies webhook: STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET is not set.");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  // The signature covers the exact bytes Stripe sent, so read the raw text.
  const payload = await request.text();
  const stripe = new Stripe(secretKey);

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature ?? "", webhookSecret);
  } catch (error) {
    console.error("Townies webhook: signature check failed:", error);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true });
  }
  const session = event.data.object;
  const m = session.metadata ?? {};
  // Other checkouts on the same Stripe account are not ours to announce.
  if (m.kind !== REGISTRATION_KIND || session.payment_status !== "paid") {
    return NextResponse.json({ received: true });
  }

  const total = ((session.amount_total ?? 0) / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
  const donation = Number(m.donation_dollars ?? 0);
  const rows: [string, string][] = [
    ["Player 1", m.p1_name ?? ""],
    ["Email", m.p1_email ?? ""],
    ["Phone", m.p1_phone ?? ""],
    ["Shirt", m.p1_shirt ?? ""],
    ["Player 2", m.p2_name ?? ""],
    ["Email", m.p2_email ?? ""],
    ["Phone", m.p2_phone ?? ""],
    ["Shirt", m.p2_shirt ?? ""],
    ["1st round pairing request", m.day1_pairing || "(none)"],
    ["Donation", donation > 0 ? `$${donation}` : "(none)"],
    ["Total paid", total],
    ["Stripe session", session.id],
  ];

  if (!process.env.RESEND_API_KEY) {
    console.log("Townies registration paid (no email sent — RESEND_API_KEY not set):", rows);
    return NextResponse.json({ received: true });
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  // Resend reports failures in the response body rather than throwing.
  const { error: sendError } = await resend.emails.send({
    from: TOWNIES_FROM_EMAIL,
    to: process.env.TOWNIES_TO_EMAIL || TOWNIES_DEFAULT_TO_EMAIL,
    replyTo: m.p1_email || undefined,
    subject: `Townies Open registration: ${m.p1_name} and ${m.p2_name}`,
    text: rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #263326;">New Townies Open registration</h2>
        <table style="width: 100%; border-collapse: collapse;">
          ${rows
            .map(
              ([label, value]) => `<tr>
            <td style="padding: 8px 0; color: #666; width: 180px;"><strong>${escapeHtml(label)}</strong></td>
            <td style="padding: 8px 0; color: #263326;">${escapeHtml(value)}</td>
          </tr>`
            )
            .join("")}
        </table>
      </div>
    `,
  });

  if (sendError) {
    console.error("Townies webhook: Resend rejected the registration email:", sendError);
    return NextResponse.json({ error: "Email failed" }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
