import Script from 'next/script';
import { useEffect } from 'react';

/**
 * SSR-safe AdSense slot.
 * Usage: <AdSenseSlot client="ca-pub-xxxxxxxx" slot="1234567890" />
 */
export default function AdSenseSlot({
  client,
  slot,
  format = 'auto',
  fullWidthResponsive = 'true',
  style = { display: 'block', margin: '16px 0' },
}) {
  // Push the ad after the script is loaded (client-side only)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {}
  }, []);

  // Only include the loader in the client
  return (
    <>
      <Script
        id="adsense-js"
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
        strategy="afterInteractive"
        async
        crossOrigin="anonymous"
      />
      <ins
        className="adsbygoogle"
        style={style}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={fullWidthResponsive}
      />
    </>
  );
}
