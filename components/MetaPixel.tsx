// components/MetaPixel.tsx
"use client";

import { useEffect } from "react";
import Script from "next/script";

const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";

export default function MetaPixel() {
  useEffect(() => {
    if (!META_PIXEL_ID || typeof window === "undefined") return;

    // Track WhatsApp clicks
    const handleWhatsAppClick = () => {
      if (window.fbq) {
        window.fbq("track", "Contact");
      }
    };

    // Track WhatsApp clicks on links
    const whatsappLinks = document.querySelectorAll('a[href*="wa.me"], a[href*="whatsapp.com"]');
    whatsappLinks.forEach((link) => {
      link.addEventListener("click", handleWhatsAppClick);
    });

    return () => {
      whatsappLinks.forEach((link) => {
        link.removeEventListener("click", handleWhatsAppClick);
      });
    };
  }, []);

  if (!META_PIXEL_ID) return null;

  return (
    <>
      <Script
        id="meta-pixel"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${META_PIXEL_ID}');
            fbq('track', 'PageView');
          `,
        }}
      />
      <noscript>
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
    </>
  );
}

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
  }
}

