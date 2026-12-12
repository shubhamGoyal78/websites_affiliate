import { useEffect, useState } from "react";
import { readConsent, onConsentChange } from "@/lib/consent";

export default function AnalyticsTag({ measurementId }) {
  const [consent, setConsent] = useState(null);

  useEffect(() => {
    setConsent(readConsent());
    return onConsentChange(() => setConsent(readConsent()));
  }, []);

  useEffect(() => {
    if (!measurementId || consent !== "granted") return;
    if (document.getElementById("pickwise-analytics")) return;

    window.dataLayer = window.dataLayer || [];
    const gtag = window.gtag || function () {
      window.dataLayer.push(arguments);
    };
    window.gtag = gtag;
    gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    gtag("js", new Date());
    gtag("config", measurementId);

    const script = document.createElement("script");
    script.id = "pickwise-analytics";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);
  }, [measurementId, consent]);

  return null;
}