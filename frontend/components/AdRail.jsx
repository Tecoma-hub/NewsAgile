// components/AdRail.jsx
import React, { useEffect } from 'react';

const isProd = process.env.NODE_ENV === 'production';
const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || ''; // e.g. ca-pub-xxxxxxxx

export default function AdRail({ side = 'left' }) {
  useEffect(() => {
    if (!isProd) return;
    try {
      // eslint-disable-next-line no-undef
      (adsbygoogle = window.adsbygoogle || []).push({});
    } catch {}
  }, []);

  return (
    <aside className={`ad-rail ad-rail-${side}`} aria-label={`${side} advertisements`}>
      {isProd && client ? (
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: 160, height: 600, background: 'transparent' }}
          data-ad-client={client}
          data-ad-slot="1234567890"
          data-ad-format=""
        />
      ) : (
        <div className="ad-placeholder">Ad {side}</div>
      )}
      <style jsx>{`
        .ad-rail { position: sticky; top: 16px; height: 0; }
        .ad-rail-left { grid-area: left; }
        .ad-rail-right { grid-area: right; }
        .ad-placeholder {
          width: 160px; height: 600px; border-radius: 8px;
          background: #0b1220; border: 1px dashed #21304a; color: #7d8aa6;
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; letter-spacing: .06em;
        }
        @media (max-width: 1400px) {
          .ad-rail { display: none; }
        }
      `}</style>
    </aside>
  );
}
