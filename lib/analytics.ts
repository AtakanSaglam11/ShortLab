export function trackEvent(eventName: string, params?: Record<string, unknown>): void {
  console.log("[GA4]", eventName, params ?? {});
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", eventName, params ?? {});
  }
}
