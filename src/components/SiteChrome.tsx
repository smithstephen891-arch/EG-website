"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

// Pages that bring their own header and footer and must not be wrapped in the
// Elizabeth's Gift ones. The Townies Open page is branded as its own site.
const STANDALONE_PREFIXES = ["/townies-open"];

/**
 * Puts the Elizabeth's Gift header, footer and newsletter popup around a page,
 * or leaves a standalone page bare. The three pieces arrive as props so they
 * are still rendered by the root layout, as before.
 */
export default function SiteChrome({
  header,
  footer,
  popup,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  popup: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const standalone = STANDALONE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (standalone) return <>{children}</>;

  return (
    <>
      {header}
      <main className="pt-20">{children}</main>
      {footer}
      {popup}
    </>
  );
}
