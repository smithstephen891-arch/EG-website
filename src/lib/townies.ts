/**
 * Townies Open: the facts the page, the checkout route and the emails share.
 * Change a price, a size or a date here and every one of them follows.
 */

export const TOWNIES_EDITION = 5;
export const TOWNIES_DATES_DISPLAY = "April 17–18, 2027";
export const TOWNIES_COURSE = "Ted Rhodes Golf Course";

/** Where the page lives on the Elizabeth's Gift site. */
export const TOWNIES_PATH = "/townies-open";

/** Entry fee for one two-person team, in whole dollars. */
export const TEAM_ENTRY_DOLLARS = 500;

export const SHIRT_SIZES = ["S", "M", "L", "XL", "2XL"] as const;
export type ShirtSize = (typeof SHIRT_SIZES)[number];

/** Preset add-on donation amounts offered at registration, in whole dollars. */
export const DONATION_PRESETS = [50, 100, 250] as const;
/** A ceiling on a typed donation, so a slip of the finger cannot charge $50,000. */
export const MAX_DONATION_DOLLARS = 10000;

export const TOWNIES_INSTAGRAM_URL = "https://instagram.com/towniesgolf";

/**
 * Where registrations and sponsor inquiries are emailed. Override with
 * TOWNIES_TO_EMAIL in the environment.
 */
export const TOWNIES_DEFAULT_TO_EMAIL = "towniesopen@gmail.com";
export const TOWNIES_FROM_EMAIL = "Townies Open <noreply@elizabethsgift.com>";

/** Marks a Stripe Checkout session as a tournament registration. */
export const REGISTRATION_KIND = "townies-open-registration";

export type RegistrationInput = {
  p1Name: string;
  p1Email: string;
  p1Phone: string;
  p1Shirt: ShirtSize;
  p2Name: string;
  p2Email: string;
  p2Phone: string;
  p2Shirt: ShirtSize;
  pairing: string;
  donation: number;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function isEmail(value: string): boolean {
  return value.length <= 254 && EMAIL_RE.test(value);
}

function isPhone(value: string): boolean {
  return value.replace(/\D/g, "").length >= 10;
}

function isShirt(value: string): value is ShirtSize {
  return (SHIRT_SIZES as readonly string[]).includes(value);
}

/**
 * Checks a registration as it arrives from the browser. Returns the cleaned
 * values, or a sentence the form can show the visitor.
 */
export function parseRegistration(
  body: unknown
): { ok: true; value: RegistrationInput } | { ok: false; error: string } {
  const b = (body ?? {}) as Record<string, unknown>;
  const p1Name = text(b.p1Name, 100);
  const p1Email = text(b.p1Email, 254);
  const p1Phone = text(b.p1Phone, 40);
  const p1Shirt = text(b.p1Shirt, 5);
  const p2Name = text(b.p2Name, 100);
  const p2Email = text(b.p2Email, 254);
  const p2Phone = text(b.p2Phone, 40);
  const p2Shirt = text(b.p2Shirt, 5);
  const pairing = text(b.pairing, 200);
  const donation = Number(b.donation ?? 0);

  if (!p1Name || !p2Name) return { ok: false, error: "Enter both players' names." };
  if (!isEmail(p1Email)) return { ok: false, error: "Enter a valid email for player 1." };
  if (!isEmail(p2Email)) return { ok: false, error: "Enter a valid email for player 2." };
  if (!isPhone(p1Phone) || !isPhone(p2Phone))
    return { ok: false, error: "Enter a mobile phone number with area code for both players." };
  if (!isShirt(p1Shirt) || !isShirt(p2Shirt))
    return { ok: false, error: "Choose a shirt size for both players." };
  if (!Number.isInteger(donation) || donation < 0 || donation > MAX_DONATION_DOLLARS)
    return {
      ok: false,
      error: `Donations here can be any whole dollar amount up to $${MAX_DONATION_DOLLARS.toLocaleString("en-US")}.`,
    };

  return {
    ok: true,
    value: {
      p1Name, p1Email, p1Phone, p1Shirt,
      p2Name, p2Email, p2Phone, p2Shirt,
      pairing, donation,
    },
  };
}

/** For putting visitor-typed text into an HTML email. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
