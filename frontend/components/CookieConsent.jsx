// /frontend/components/CookieConsent.jsx
import { useEffect, useState } from "react";

const KEY = "na-consent-v2";

export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (!saved) setShow(true);
  }, []);

  const update = (granted) => {
    try {
      window.__newsagile_cmp_update__?.(granted);
    } catch {}
  };

  const acceptAll = () => {
    update(true);
    localStorage.setItem(KEY, "accepted");
    setShow(false);
  };
  const reject = () => {
    update(false);
    localStorage.setItem(KEY, "rejected");
    setShow(false);
  };

  if (!show) return null;

  return (
    <div style={wrap}>
      <div style={card}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>We value your privacy</div>
        <div style={{ opacity: 0.85, fontSize: 13 }}>
          We use cookies to measure traffic and serve ads. Manage your choices below.
          See our <a href="/privacy" style={{ color: "#cce1ff" }}>Privacy Policy</a>.
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button onClick={reject} style={btnGhost}>Reject non-essential</button>
          <button onClick={acceptAll} style={btnPrimary}>Accept all</button>
        </div>
      </div>
    </div>
  );
}

const wrap = { position:"fixed", inset:0, display:"grid", placeItems:"end center", padding:16, pointerEvents:"none" };
const card = {
  pointerEvents:"auto", background:"rgba(16,24,40,.98)", border:"1px solid rgba(255,255,255,.12)",
  borderRadius:12, padding:14, maxWidth:520, color:"#e8eefb", boxShadow:"0 10px 30px rgba(0,0,0,.45)"
};
const btnPrimary = { background:"#2b4a86", color:"#fff", border:0, padding:"8px 12px", borderRadius:8, cursor:"pointer" };
const btnGhost   = { background:"transparent", color:"#e8eefb", border:"1px solid rgba(255,255,255,.2)", padding:"8px 12px", borderRadius:8, cursor:"pointer" };
