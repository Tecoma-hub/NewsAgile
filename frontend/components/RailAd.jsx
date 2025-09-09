// frontend/components/RailAd.jsx
import Script from 'next/script';
import { useEffect } from 'react';

export default function RailAd({ side, slot }) {
  useEffect(() => {
    if (typeof window !== 'undefined' && window.adsbygoogle) {
      try { window.adsbygoogle.push({}); } catch {}
    }
  }, []);
  return (
    <aside className={`ad-rail ${side}`}>
      <Script
        id={`adsbygoogle-rail-${side}`}
        strategy="afterInteractive"
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=YOUR_ADSENSE_CLIENT_ID"
        crossOrigin="anonymous"
      />
      <ins className="adsbygoogle"
        style={{ display: 'inline-block', width: 160, height: 600 }}
        data-ad-client="YOUR_ADSENSE_CLIENT_ID"
        data-ad-slot={slot || 'RAIL_SLOT_ID'} />
    </aside>
  );
}
