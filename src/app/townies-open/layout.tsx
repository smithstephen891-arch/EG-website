import type { Metadata } from "next";
import { Archivo, Passion_One } from "next/font/google";
import "./townies.css";
import { TOWNIES_PATH } from "@/lib/townies";

// The Townies Open is branded as its own site. SiteChrome (in the root layout)
// leaves this route without the Elizabeth's Gift header and footer, and this
// layout wraps it in .townies, which every rule in townies.css is scoped to.

// The brand faces. The label face, Archivo Expanded, is Archivo's widest
// width, so Archivo is loaded with its width axis.
const passionOne = Passion_One({
  variable: "--font-passion",
  subsets: ["latin"],
  weight: ["400", "700"],
});
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

const siteTitle = "Townies Open 5 · April 17–18, 2027";
const siteDescription =
  "The official golf tournament of unofficial golf. A two-day, two-person scramble at Ted Rhodes Golf Course in Nashville, benefiting Elizabeth's Gift. Register your team.";

export const metadata: Metadata = {
  title: siteTitle,
  description: siteDescription,
  alternates: { canonical: TOWNIES_PATH },
  icons: {
    icon: [{ url: "/townies/icon.svg", type: "image/svg+xml" }],
  },
  // No preview image yet: these replace the Elizabeth's Gift defaults so a
  // shared link does not show the EG logo under a Townies title.
  openGraph: {
    type: "website",
    url: TOWNIES_PATH,
    siteName: "Townies Open",
    title: siteTitle,
    description: siteDescription,
  },
  twitter: {
    card: "summary",
    title: siteTitle,
    description: siteDescription,
  },
};

export default function TowniesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={`townies ${passionOne.variable} ${archivo.variable}`} data-theme="green">
      {children}
      {/* Redraws the mascot art (yellow on green) as one ink on a clear
          ground, the way the brand kit sets him on the range-ball disc:
          townies-green wherever the art is yellow, nothing elsewhere. */}
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <filter id="townies-ink" colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.247  0 0 0 0 0.314  0 0 0 0 0.247  2 0 0 0 -0.6"
          />
        </filter>
      </svg>
    </div>
  );
}
