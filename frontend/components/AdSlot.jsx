import { useEffect, useRef } from "react";

export default function AdSlot({
  adSlot,
  className = "",
  style = {},
  format = "auto",
  fullWidth = true,
  minWidth = 300,
  minHeight = 50,
  "data-ad-layout": dataAdLayout,
}) {
  const ref = useRef(null);
  const client = process.env.NEXT_PUBLIC_GOOGLE_ADS_CLIENT || "";
  const isProd = process.env.NODE_ENV === "production";

  useEffect(() => {
    if (!client || !ref.current) return;
    const el = ref.current;
    if (el.dataset.adLoaded === "1") return;

    const tryLoad = () => {
      const w = el.offsetWidth || el.parentElement?.offsetWidth || 0;
      if (w <= 0) return;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        el.dataset.adLoaded = "1";
        ro?.disconnect();
      } catch {}
    };

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(tryLoad)
        : null;

    ro?.observe(el);
    tryLoad();
    return () => ro?.disconnect();
  }, [client]);

  if (!client) {
    return (
      <div
        className={className}
        style={{
          display: "grid",
          placeItems: "center",
          background: "rgba(255,255,255,0.06)",
          border: "1px dashed rgba(255,255,255,0.2)",
          color: "rgba(255,255,255,0.6)",
          width: "100%",
          minWidth,
          minHeight,
          ...style,
          borderRadius: 8,
          fontSize: 12,
        }}
      >
        AD (set NEXT_PUBLIC_GOOGLE_ADS_CLIENT)
      </div>
    );
  }

  return (
    <ins
      ref={ref}
      className={`adsbygoogle ${className || ""}`}
      style={{ display: "block", width: "100%", minWidth, minHeight, ...style }}
      data-ad-client={client}
      {...(adSlot ? { "data-ad-slot": adSlot } : {})}
      data-ad-format={format}
      data-full-width-responsive={fullWidth ? "true" : "false"}
      {...(dataAdLayout ? { "data-ad-layout": dataAdLayout } : {})}
      {...(!isProd ? { "data-adtest": "on" } : {})}
    />
  );
}
