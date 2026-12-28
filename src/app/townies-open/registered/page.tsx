import type { Metadata } from "next";
import Stripe from "stripe";
import { REGISTRATION_KIND, TOWNIES_COURSE, TOWNIES_PATH } from "@/lib/townies";

export const metadata: Metadata = {
  title: "You're in · Townies Open 5",
  robots: { index: false },
};

type Outcome =
  | { state: "paid"; p1: string; p2: string; email: string }
  | { state: "unpaid" }
  | { state: "unknown" };

/**
 * Asks Stripe whether the session in the URL was actually paid, so the page
 * never congratulates someone on the strength of a typed-in address.
 */
async function lookUp(sessionId: string | undefined): Promise<Outcome> {
  if (!sessionId || !process.env.STRIPE_SECRET_KEY) return { state: "unknown" };
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const m = session.metadata ?? {};
    if (m.kind !== REGISTRATION_KIND) return { state: "unknown" };
    if (session.payment_status !== "paid") return { state: "unpaid" };
    return {
      state: "paid",
      p1: m.p1_name ?? "",
      p2: m.p2_name ?? "",
      email: session.customer_details?.email ?? m.p1_email ?? "",
    };
  } catch (error) {
    console.error("Townies confirmation: could not look up the session:", error);
    return { state: "unknown" };
  }
}

export default async function RegisteredPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;
  const outcome = await lookUp(session_id);

  return (
    <main className="band confirm" style={{ borderTop: 0 }}>
      <div className="wrap">
        <div className="stack">
          <p className="tw-label">The official golf tournament of unofficial golf</p>
          {outcome.state === "paid" ? (
            <>
              <h1 className="tw-display tw-display-lg">You&apos;re in</h1>
              <p className="lead">
                {outcome.p1} and {outcome.p2} are registered for the Townies Open, April
                17–18, 2027 at {TOWNIES_COURSE}.
                {outcome.email && <> Stripe is sending a receipt to {outcome.email}.</>}
              </p>
              <p className="tw-muted">
                Tee times and the schedule will follow by email. Your merch will be
                waiting at check-in.
              </p>
            </>
          ) : outcome.state === "unpaid" ? (
            <>
              <h1 className="tw-display tw-display-lg">Not finished yet</h1>
              <p className="lead">
                This checkout hasn&apos;t been paid, so your team isn&apos;t registered.
                Nothing was charged. You can start again from the registration form.
              </p>
            </>
          ) : (
            <>
              <h1 className="tw-display tw-display-lg">Thanks for stopping by</h1>
              <p className="lead">
                We couldn&apos;t find a registration for this link. If you just paid,
                your Stripe receipt email is your confirmation.
              </p>
            </>
          )}
          <div className="actions">
            <a
              className="tw-btn tw-btn-primary"
              href={outcome.state === "paid" ? TOWNIES_PATH : `${TOWNIES_PATH}#register`}
            >
              {outcome.state === "paid" ? "Back to the Open" : "Register Now"}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
