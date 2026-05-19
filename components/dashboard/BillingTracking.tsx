"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export default function BillingTracking({ isSuccess }: { isSuccess: boolean }) {
  useEffect(() => {
    trackEvent("billing_page_view");
    if (isSuccess) {
      trackEvent("subscription_completed");
    }
  }, [isSuccess]);

  return null;
}
