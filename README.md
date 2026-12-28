This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Townies Open

The Townies Open tournament page lives on this site at `/townies-open`, with
its own look. `src/components/SiteChrome.tsx` leaves that route without the
Elizabeth's Gift header, footer and newsletter popup, and
`src/app/townies-open/layout.tsx` wraps it in `.townies`, which every rule in
`townies.css` is scoped to so nothing leaks onto the EG pages. Brand colors,
type and logos come from the Townies brand kit; the facts (dates, entry fee,
shirt sizes) are in `src/lib/townies.ts`.

**Registration** (`src/components/townies/RegisterForm.tsx`) posts to
`/api/townies/checkout`, which sends the visitor to Stripe Checkout. Once the
payment succeeds, Stripe calls `/api/townies/stripe-webhook`, which emails the
team's details to the organizers. Nothing is stored on this site: the Stripe
dashboard is the record of who has paid. The **sponsor form** emails the
organizers through Resend.

To switch it on, set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` (and
optionally `TOWNIES_TO_EMAIL`) in the Vercel project; `.env.example` says where
each comes from. Until the Stripe key is set, the form tells visitors that
online registration is not switched on yet.

**Domains.** `towniesopen.com` and `towniesgolf.com` redirect to the page from
`next.config.ts`. For that to take effect, both domains (and their `www.`
forms) have to be added to this Vercel project.
