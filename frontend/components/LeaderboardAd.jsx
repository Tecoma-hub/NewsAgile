// frontend/components/LeaderboardAd.jsx
import Script from 'next/script';
import { useEffect } from 'react';

export default function LeaderboardAd({ slot }) {
  useEffect(() => {
    if (typeof window !== 'undefined' && window.adsbygoogle) {
      try { window.adsbygoogle.push({}); } catch {}
    }
  }, []);
  return (
    <div className="ad-leaderboard page-frame">
      <Script
        id="adsbygoogle-lib"
        strategy="afterInteractive"
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=YOUR_ADSENSE_CLIENT_ID"
        crossOrigin="anonymous"
      />
      <ins className="adsbygoogle"
        style={{ display: 'block', width: '100%', maxWidth: 970, height: 90 }}
        data-ad-client="YOUR_ADSENSE_CLIENT_ID"
        data-ad-slot={slot || 'LEADERBOARD_SLOT_ID'}
        data-ad-format="horizontal"
        data-full-width-responsive="true" />
    </div>
  );
}
