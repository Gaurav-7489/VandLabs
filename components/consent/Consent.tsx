"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { HALF_A_YEAR, readChoice, saysNo, useChoice } from "@/lib/consent";
import { ANALYTICS } from "@/lib/stored";
import { Part } from "@/components/ui/Part";

const getPanel = () => import("./ConsentPanel").then((m) => m.ConsentPanel);

/**
 * Asks once about cookies, after the welcome, when the page itself has come to rest. Who has answered does not
 * download the question again. Statistics start only with a yes, and stop with a no.
 */
export function Consent() {
  const choice = useChoice();
  const [view, setView] = useState<"ask" | "settings" | null>(null);

  useEffect(() => {
    const settings = () => setView("settings");
    window.addEventListener("vl:choices", settings);
    let timer = 0;
    const root = document.documentElement;
    const later = () => {
      window.clearTimeout(timer);
      if (!root.dataset.welcome) timer = window.setTimeout(() => { if (!readChoice()) setView((v) => v ?? "ask"); }, 2600);
    };
    const watch = new MutationObserver(later);
    if (!readChoice() && !saysNo()) {
      watch.observe(root, { attributeFilter: ["data-welcome"] });
      later();
    }
    return () => {
      window.removeEventListener("vl:choices", settings);
      window.clearTimeout(timer);
      watch.disconnect();
    };
  }, []);

  const counted = !!ANALYTICS && !!choice?.statistics;
  useEffect(() => {
    if (ANALYTICS) (window as unknown as Record<string, boolean>)[`ga-disable-${ANALYTICS}`] = !counted;
  }, [counted]);

  return (
    <>
      {view ? <Part key={view} get={getPanel} wanted onFail={() => setView(null)} props={{ view, onClose: () => setView(null) }} /> : null}
      {counted ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ANALYTICS}`} strategy="lazyOnload" />
          <Script id="vl-statistics" strategy="lazyOnload">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config",${JSON.stringify(ANALYTICS)},{cookie_expires:${HALF_A_YEAR},allow_google_signals:false,allow_ad_personalization_signals:false})`}</Script>
        </>
      ) : null}
    </>
  );
}
