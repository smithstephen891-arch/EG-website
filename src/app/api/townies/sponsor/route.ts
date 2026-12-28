import { NextResponse } from "next/server";
import { Resend } from "resend";
import {
  TOWNIES_DEFAULT_TO_EMAIL,
  TOWNIES_FROM_EMAIL,
  escapeHtml,
  isEmail,
} from "@/lib/townies";

/** Emails a sponsor inquiry from the Townies Open page to the organizers. */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "That request couldn't be read." }, { status: 400 });
  }

  // Honeypot: a filled "website" field means a bot. Answer as if it worked.
  if (typeof body.website === "string" && body.website) {
    return NextResponse.json({ message: "Received" });
  }

  const field = (value: unknown, max: number) =>
    typeof value === "string" ? value.trim().slice(0, max) : "";
  const name = field(body.name, 100);
  const company = field(body.company, 100);
  const email = field(body.email, 254);

  if (!name) return NextResponse.json({ error: "Enter your name." }, { status: 400 });
  if (!isEmail(email))
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });

  if (!process.env.RESEND_API_KEY) {
    console.log("Townies sponsor inquiry (no email sent — RESEND_API_KEY not set):", {
      name,
      company,
      email,
    });
    // Locally, pretend it sent so the form can be exercised. On a real deploy
    // a missing key must not swallow a sponsor's inquiry in silence.
    if (process.env.NODE_ENV !== "production") {
      return NextResponse.json({ message: "Received" });
    }
    return NextResponse.json(
      { error: "That didn't send. Please try again later." },
      { status: 503 }
    );
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  // Resend reports failures in the response body rather than throwing.
  const { error: sendError } = await resend.emails.send({
    from: TOWNIES_FROM_EMAIL,
    to: process.env.TOWNIES_TO_EMAIL || TOWNIES_DEFAULT_TO_EMAIL,
    replyTo: email,
    subject: `Townies Open sponsor inquiry: ${company || name}`,
    text: `Name: ${name}\nCompany: ${company || "(not given)"}\nEmail: ${email}\n\nSent from the Sponsor the Open form on the Townies Open page.`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #263326;">Townies Open sponsor inquiry</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Company:</strong> ${escapeHtml(company || "(not given)")}</p>
        <p><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
        <p style="color: #999; font-size: 12px;">Sent from the Sponsor the Open form on the Townies Open page.</p>
      </div>
    `,
  });

  if (sendError) {
    console.error("Townies sponsor form: Resend rejected the message:", sendError);
    return NextResponse.json(
      { error: "That didn't send. Please try again in a minute." },
      { status: 500 }
    );
  }
  return NextResponse.json({ message: "Received" });
}
