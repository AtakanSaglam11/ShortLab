"use client";

import { trackEvent } from "@/lib/analytics";

export default function StripeCheckoutLink({
  href,
  planKey,
  children,
  className,
}: {
  href: string;
  planKey: string;
  children: React.ReactNode;
  className?: string;
}) {
  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    trackEvent("stripe_checkout_clicked", { plan: planKey });
    // Wait 100ms so gtag has time to fire before the page navigates
    setTimeout(() => {
      window.location.href = href;
    }, 100);
  }

  return (
    <a href={href} className={className} onClick={handleClick}>
      {children}
    </a>
  );
}
