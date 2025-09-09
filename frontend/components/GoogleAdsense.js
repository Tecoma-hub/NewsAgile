// components/GoogleAdsense.js
import Script from 'next/script';
import { useEffect } from 'react';

/**
 * Google AdSense Integration Component
 * Loads AdSense script only in production.
 * Use <AdSlot /> separately to place ads.
 *
 * @param {string} clientID - Your AdSense publisher client ID (e.g., "ca-pub-XXXXXXXXXXXXXX")
 */
export default function GoogleAdsense({ clientID }) {
  // Warn in development if script would be blocked
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && typeof window !== 'undefined') {
      console.warn('[AdSense] Ads script skipped — running in development mode');
    }
  }, []);

  if (!clientID) {
    console.error('[AdSense] Missing clientID prop');
    return null;
  }

  if (process.env.NODE_ENV !== 'production') {
    return null; // No ads in dev
  }

  return (
    <Script
      id="adsbygoogle-init"
      strategy="afterInteractive"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientID}`}
      crossOrigin="anonymous"
      onError={() => {
        console.error('[AdSense] Failed to load adsbygoogle.js');
      }}
    />
  );
}

// Optional: Add PropTypes for type safety
GoogleAdsense.propTypes = {
  clientID: function (props, propName, componentName) {
    if (process.env.NODE_ENV !== 'production' && !props[propName]) return;
    if (typeof props[propName] !== 'string') {
      return new Error(`❌ ${componentName}: ${propName} must be a string.`);
    }
    if (!props[propName].startsWith('ca-pub-')) {
      return new Error(`${componentName}: ${propName} should be like "ca-pub-XXXXXXXXXXXXXX".`);
    }
  },
};