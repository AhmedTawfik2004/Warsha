"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "../lib/translations";

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, never>>;
  }
}

export default function AdSenseSlot({ lang }: { lang: Lang }) {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  const slotId = process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID;
  const [scriptReady, setScriptReady] = useState(false);
  const requested = useRef(false);

  useEffect(() => {
    if (!scriptReady || requested.current) return;
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.push({});
    requested.current = true;
  }, [scriptReady]);

  if (!clientId || !slotId || !/^ca-pub-\d+$/.test(clientId) || !/^\d+$/.test(slotId)) {
    return null;
  }

  return (
    <aside aria-label={lang === "ar" ? "إعلان" : "Advertisement"} style={{ maxWidth:760, margin:"0 auto", padding:"12px 20px" }}>
      <p style={{ margin:"0 0 4px", color:"var(--text-tertiary)", fontSize:10, textAlign:"center" }}>
        {lang === "ar" ? "إعلان" : "Advertisement"}
      </p>
      <ins
        className="adsbygoogle"
        style={{ display:"block", minHeight:90 }}
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
      <Script
        id="warsha-adsense"
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`}
        strategy="lazyOnload"
        crossOrigin="anonymous"
        onReady={() => setScriptReady(true)}
        onError={() => console.warn("Google AdSense script did not load")}
      />
    </aside>
  );
}
