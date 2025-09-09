// /frontend/pages/_document.js
import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || ""; // e.g., G-XXXXXXX
  const ADS_CLIENT = process.env.NEXT_PUBLIC_GOOGLE_ADS_CLIENT || ""; // e.g., ca-pub-...

  return (
    <Html lang="en">
      <Head>
        {/* Basics */}
        <meta charSet="utf-8" />
        <meta name="color-scheme" content="dark light" />
        <meta name="theme-color" content="#0c1222" />
        <meta name="application-name" content="NewsAgile" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="alternate icon" href="/favicon.ico" />

        {/* AdSense account meta + loader */}
        {ADS_CLIENT ? (
          <>
            <meta name="google-adsense-account" content={ADS_CLIENT} />
            <script
              async
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
                ADS_CLIENT
              )}`}
              crossOrigin="anonymous"
            ></script>
          </>
        ) : null}

        {/* -------- Consent Mode v2 (your exact snippet, parameterized) -------- */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
(function(){
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments)}

  // Default to denied until user chooses (required in EEA/UK)
  gtag('consent', 'default', {
    'ad_storage': 'denied',
    'ad_user_data': 'denied',
    'ad_personalization': 'denied',
    'analytics_storage': 'denied',
    'functionality_storage': 'granted',
    'security_storage': 'granted'
  });
})();
          `,
          }}
        />
        {GA_ID ? (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments)}
gtag('js', new Date());
gtag('config','${GA_ID}');
                `,
              }}
            />
          </>
        ) : null}
        {/* -------------------------------------------------------------------- */}
      </Head>
      <body>
        {/* CMP Bridge mounts early so any CMP can signal consent updates */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.__newsagile_cmp_update__ = function (granted) {
  try {
    var mode = granted ? 'granted' : 'denied';
    (window.gtag||function(){(window.dataLayer=window.dataLayer||[]).push(arguments)} )(
      'consent', 'update',
      {
        ad_storage: mode,
        analytics_storage: mode,
        ad_user_data: mode,
        ad_personalization: mode
      }
    );
  } catch(e){}
};`,
          }}
        />
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
