"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

const SIGNUP_TRACKED_KEY = "shorzy_signup_tracked";

export default function DashboardTracking() {
  useEffect(() => {
    // dashboard_view: fires on every visit
    trackEvent("dashboard_view");

    try {
      // signup_completed: fires once when redirected from auth/callback with ?new_user=1
      const params = new URLSearchParams(window.location.search);
      if (params.get("new_user") === "1" && !localStorage.getItem(SIGNUP_TRACKED_KEY)) {
        trackEvent("signup_completed");
        localStorage.setItem(SIGNUP_TRACKED_KEY, "1");
      }
    } catch { /* noop */ }
  }, []);

  return null;
}
