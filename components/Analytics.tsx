// components/Analytics.tsx — GA4 + Microsoft Clarity, chargés seulement après consentement.
// Variables Vercel : NEXT_PUBLIC_GA_ID (G-XXXX), NEXT_PUBLIC_CLARITY_ID. Sans variable, rien n'est chargé.
"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

const GA = process.env.NEXT_PUBLIC_GA_ID;
const CLARITY = process.env.NEXT_PUBLIC_CLARITY_ID;
const KEY = "consent_v1";

type W = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; clarity?: (...a: unknown[]) => void };

function readConsent(): "granted" | "denied" | null {
  try { const v = localStorage.getItem(KEY); return v === "granted" || v === "denied" ? v : null; } catch { return null; }
}

export function Analytics({ lang }: { lang: "en" | "fr" | "es" | "de" | "it" }) {
  const [consent, setConsent] = useState<"granted" | "denied" | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => { setConsent(readConsent()); setReady(true); }, []);

  // Clics affiliés : un événement GA4 par clic sur un lien [data-aff].
  useEffect(() => {
    if (consent !== "granted" || !GA) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a[data-aff]") as HTMLAnchorElement | null;
      if (!a) return;
      const w = window as W;
      w.gtag?.("event", "affiliate_click", {
        program: a.dataset.aff,
        placement: a.dataset.placement,
        page_path: location.pathname,
        link_text: (a.textContent || "").trim().slice(0, 80),
        transport_type: "beacon",
      });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [consent]);

  const choose = (v: "granted" | "denied") => {
    try { localStorage.setItem(KEY, v); } catch {}
    setConsent(v);
  };

  if (!GA && !CLARITY) return null;
  const t = {
    fr: { text: "Nous utilisons des cookies de mesure d'audience (Google Analytics, Microsoft Clarity) pour améliorer le site.", ok: "Accepter", no: "Refuser" },
    es: { text: "Usamos cookies de analítica (Google Analytics, Microsoft Clarity) para mejorar el sitio.", ok: "Aceptar", no: "Rechazar" },
    de: { text: "Wir nutzen Analyse-Cookies (Google Analytics, Microsoft Clarity), um die Website zu verbessern.", ok: "Akzeptieren", no: "Ablehnen" },
    it: { text: "Usiamo cookie di analisi (Google Analytics, Microsoft Clarity) per migliorare il sito.", ok: "Accetta", no: "Rifiuta" },
    en: { text: "We use analytics cookies (Google Analytics, Microsoft Clarity) to improve this site.", ok: "Accept", no: "Decline" },
  }[lang];

  return (
    <>
      {consent === "granted" && GA && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA}',{anonymize_ip:true});`}</Script>
        </>
      )}
      {consent === "granted" && CLARITY && (
        <Script id="clarity" strategy="afterInteractive">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY}");`}</Script>
      )}
      {ready && consent === null && (
        <div className="consent" role="dialog" aria-live="polite">
          <p>{t.text}</p>
          <div className="consent__actions">
            <button className="btn" onClick={() => choose("denied")}>{t.no}</button>
            <button className="btn btn--primary" onClick={() => choose("granted")}>{t.ok}</button>
          </div>
        </div>
      )}
    </>
  );
}
