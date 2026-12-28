import { NextResponse } from "next/server";
import Stripe from "stripe";
import {
  REGISTRATION_KIND,
  TEAM_ENTRY_DOLLARS,
  TOWNIES_COURSE,
  TOWNIES_DATES_DISPLAY,
  TOWNIES_EDITION,
  TOWNIES_PATH,
  parseRegistration,
} from "@/lib/townies";

/**
 * Starts a Townies Open team registration: checks the form, then creates a
 * Stripe Checkout session and returns its URL for the browser to go to.
 *
 * Nothing is stored here. The registration details ride along as metadata on
 * the Stripe session, and the stripe-webhook route emails them to the
 * organizers once the payment has actually succeeded. A team that abandons
 * checkout therefore never shows up as registered.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "That request couldn't be read." }, { status: 400 });
  }

  // Honeypot: a filled "website" field means a bot. Answer as if it worked.
  if (typeof (body as { website?: unknown })?.website === "string" && (body as { website: string }).website) {
    return NextResponse.json({ url: TOWNIES_PATH });
  }

  const parsed = parseRegistration(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const reg = parsed.value;

  if (!process.env.STRIPE_SECRET_KEY) {
    console.log("Townies registration (no checkout started — STRIPE_SECRET_KEY not set):", reg);
    return NextResponse.json(
      {
        error:
          "Online registration isn't switched on yet. Nothing was charged. Please check back soon.",
      },
      { status: 503 }
    );
  }

  const origin = new URL(request.url).origin;
  const metadata: Record<string, string> = {
    kind: REGISTRATION_KIND,
    edition: String(TOWNIES_EDITION),
    p1_name: reg.p1Name,
    p1_email: reg.p1Email,
    p1_phone: reg.p1Phone,
    p1_shirt: reg.p1Shirt,
    p2_name: reg.p2Name,
    p2_email: reg.p2Email,
    p2_phone: reg.p2Phone,
    p2_shirt: reg.p2Shirt,
    day1_pairing: reg.pairing,
    donation_dollars: String(reg.donation),
  };

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [
    {
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: TEAM_ENTRY_DOLLARS * 100,
        product_data: {
          name: `Townies Open ${TOWNIES_EDITION} team entry`,
          description: `${reg.p1Name} and ${reg.p2Name} · ${TOWNIES_DATES_DISPLAY} · ${TOWNIES_COURSE}`,
        },
      },
    },
  ];
  if (reg.donation > 0) {
    lineItems.push({
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: reg.donation * 100,
        product_data: { name: "Donation to Elizabeth's Gift" },
      },
    });
  }

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: reg.p1Email,
      line_items: lineItems,
      metadata,
      // Copied onto the payment too, so the details show beside the charge in
      // the Stripe dashboard and in exports.
      payment_intent_data: {
        description: `Townies Open ${TOWNIES_EDITION}: ${reg.p1Name} and ${reg.p2Name}`,
        metadata,
      },
      success_url: `${origin}${TOWNIES_PATH}/registered?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${TOWNIES_PATH}#register`,
    });

    if (!session.url) throw new Error("Stripe returned a session without a URL");
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Townies checkout: could not create the Stripe session:", error);
    return NextResponse.json(
      { error: "We couldn't start checkout. Nothing was charged. Please try again in a minute." },
      { status: 502 }
    );
  }
}
