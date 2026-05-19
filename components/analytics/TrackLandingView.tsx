"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export default function TrackLandingView() {
  useEffect(() => {
    trackEvent("landing_view");
  }, []);
  return null;
}
