// /frontend/pages/index.js
import { useEffect, useMemo, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import AdSlot from "../components/AdSlot";

const API_BASE =
  (typeof window !== "undefined" && window.__API_BASE__) ||
  process.env.NEXT_PUBLIC_API_BASE ||
  "http://127.0.0.1:4000";

const CATEGORIES = [
  "world",
  "business",
  "sports",
  "technology",
  "entertainment",
  "science",
  "transfers",
];

function cls(...xs) {
  return xs.filter(Boolean).join(" ");
}

export default function Home() {
  const [locale, setLocale] = useState("global");
  const [category, setCategory] = useState("world");
  const [latest, setLatest] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // configurable refresh (defaults to 60s, clamped to >= 10s)
  const REFRESH_MS = useMemo(() => {
    const n = Number(process.env.NEXT_PUBLIC_REFRESH_MS || 60_000);
    return Number.isFinite(n) ? Math.max(10_000, n) : 60_000;
  }, []);

  const SLOTS = {
    TOP: process.env.NEXT_PUBLIC_ADS_TOP_SLOT || "",
    LEFT: process.env.NEXT_PUBLIC_ADS_LEFT_SLOT || "",
    RIGHT: process.env.NEXT_PUBLIC_ADS_RIGHT_SLOT || "",
    IN_ARTICLE: process.env.NEXT_PUBLIC_ADS_INARTICLE_SLOT || "",
  };

  const urls = useMemo(
    () => ({
      // keep days=3 so “world” stays fresh across locales
      latest: `${API_BASE}/api/latest?locale=${encodeURIComponent(
        locale
      )}&category=${encodeURIComponent(category)}&limit=50&days=3`,
      trending: `${API_BASE}/api/trending?locale=${encodeURIComponent(
        locale
      )}&category=${encodeURIComponent(category)}&limit=6&days=3`,
    }),
    [locale, category]
  );

  async function fetchAll() {
    setLoading(true);
    setError("");
    try {
      const [a, b] = await Promise.all([
        fetch(urls.trending, { cache: "no-store" }).then((r) =>
          r.ok ? r.json() : Promise.reject(new Error(`Trending ${r.status}`))
        ),
        fetch(urls.latest, { cache: "no-store" }).then((r) =>
          r.ok ? r.json() : Promise.reject(new Error(`Latest ${r.status}`))
        ),
      ]);
      setTrending(Array.isArray(a?.items) ? a.items : []);
      setLatest(Array.isArray(b?.items) ? b.items : []);
    } catch (e) {
      console.error(e);
      setError("Could not load news. Backend reachable?");
      setTrending([]);
      setLatest([]);
    } finally {
      setLoading(false);
    }
  }

  // Initial load + auto refresh loop that pauses when tab is hidden
  useEffect(() => {
    let cancelled = false;

    const tick = async () => {
      if (!document.hidden && !cancelled) {
        await fetchAll();
      }
    };

    // first load
    tick();

    // interval (configurable)
    const id = setInterval(tick, REFRESH_MS);

    // when user comes back to tab, refresh immediately
    const onVis = () => {
      if (!document.hidden) tick();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelled = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urls.latest, urls.trending, REFRESH_MS]);

  // Socket.IO push updates (no polling required when server pushes)
  useEffect(() => {
    let socket;
    let unsub = () => {};

    (async () => {
      try {
        const { io } = await import("socket.io-client");
        socket = io(API_BASE, {
          transports: ["websocket"],
          path: "/socket.io",
          reconnection: true,
        });

        const trigger = () => {
          if (!document.hidden) fetchAll();
        };

        socket.on("connect", () => {
          // optional: console.log("[socket] connected", socket.id);
        });

        // Listen to a few common event names; server can emit any of these
        ["news:update", "articles:update", "refresh", "db:changed"].forEach(
          (evt) => socket.on(evt, trigger)
        );

        socket.on("disconnect", () => {
          // optional: console.log("[socket] disconnected");
        });

        unsub = () => {
          ["news:update", "articles:update", "refresh", "db:changed"].forEach(
            (evt) => socket.off(evt, trigger)
          );
        };
      } catch (e) {
        // socket.io not available or blocked — ignore
        // console.warn("[socket] setup failed:", e?.message || e);
      }
    })();

    return () => {
      try {
        unsub();
        socket?.disconnect();
      } catch {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urls.latest, urls.trending]);

  return (
    <>
      <Head>
        <title>NewsAgile</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* favicon pair */}
        <link rel="icon" href="/favicon.svg" />
        <link rel="alternate icon" href="/favicon.ico" />
        <meta name="mobile-web-app-capable" content="yes" />
      </Head>

      <div className={cls("page", "has-top-rail")}>
        {/* LEFT RAIL */}
        <aside className="rail rail--left">
          <div className="rail-box">
            <div className="rail-label">AD RAIL</div>
            <AdSlot
              adSlot={SLOTS.LEFT}
              minWidth={300}
              minHeight={250}
              style={{ height: 600 }}
              fullWidth={false}
            />
          </div>
        </aside>

        {/* MAIN */}
        <main className="content">
          {/* Top rail */}
          <div className="top-rail">
            <div className="rail-box ad-labeled">
              <div className="ad-label">TOP AD</div>
              <AdSlot
                adSlot={SLOTS.TOP}
                minWidth={320}
                minHeight={50}
                style={{ height: 90 }}
              />
            </div>
          </div>

          {/* Header */}
          <header className="header">
            <div className="brand">
              <span className="brand-n">N</span>ewsAgile
            </div>

            <div className="searchbar">
              <span role="img" aria-label="search">
                🔎
              </span>
              <input placeholder="Search news, headlines, topics..." />
            </div>

            <select
              className="select"
              value={locale}
              onChange={(e) => setLocale(e.target.value)}
              aria-label="Region"
            >
              <option value="global">Global</option>
              <option value="us">US</option>
              <option value="uk">UK</option>
              <option value="eu">EU</option>
              <option value="in">India</option>
              <option value="hk">Hong Kong</option>
              <option value="ua">Ukraine</option>
              <option value="gh">Ghana</option>
              <option value="ng">Nigeria</option>
            </select>
          </header>

          {/* discoverable legal pages */}
          <nav className="legal-nav">
            <Link href="/about">About</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/disclaimer">Disclaimer</Link>
            <Link href="/contact">Contact</Link>
          </nav>

          {/* Category pills */}
          <nav className="pills" aria-label="Categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={cls("pill", cat === category && "active")}
                onClick={() => setCategory(cat)}
              >
                {cap(cat)}
              </button>
            ))}
          </nav>

          {/* Status / error */}
          {error && <div className="card" role="alert">{error}</div>}
          {loading && <div className="card">Loading…</div>}

          {/* TRENDING */}
          <h3 className="section-title">
            <span className="badge">TRENDING NOW</span>
          </h3>
          {!trending?.length ? (
            <div className="muted">No trending stories found.</div>
          ) : (
            <section className="card">
              {trending.map((item) => (
                <ArticleRow key={item._id || item.id || item.url} item={item} />
              ))}
            </section>
          )}

          {/* In-article ad */}
          <div style={{ margin: "24px 0" }}>
            <AdSlot
              adSlot={SLOTS.IN_ARTICLE}
              minWidth={320}
              minHeight={100}
              style={{ height: 280 }}
            />
          </div>

          <hr className="sep" />

          {/* LATEST */}
          <h3 className="section-title">
            <span className="badge">LATEST UPDATES</span>
          </h3>
          {!latest?.length ? (
            <div className="muted">
              No articles yet for this filter. Try Global or run the fetcher.
            </div>
          ) : (
            <section className="card">
              {latest.map((item) => (
                <ArticleRow key={item._id || item.id || item.url} item={item} />
              ))}
            </section>
          )}

          <footer className="site-footer">
            <div className="links">
              <Link href="/about">About</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/disclaimer">Disclaimer</Link>
              <Link href="/contact">Contact</Link>
            </div>
            <div className="copy">© {new Date().getFullYear()} NewsAgile</div>
          </footer>
        </main>

        {/* RIGHT RAIL */}
        <aside className="rail rail--right">
          <div className="rail-box">
            <div className="rail-label">AD RAIL</div>
            <AdSlot
              adSlot={SLOTS.RIGHT}
              minWidth={300}
              minHeight={250}
              style={{ height: 600 }}
              fullWidth={false}
            />
          </div>
        </aside>
      </div>
    </>
  );
}

/* -------------------------------- components ------------------------------- */

function ArticleRow({ item }) {
  const {
    title = "Untitled",
    source = "",
    url = "#",
    publishedAt,
    timeAgo,
  } = item || {};
  // map backend "summary" → UI snippet, keep existing logic
  const snippet = item?.snippet ?? item?.summary ?? "";
  const editorNote = item?.editorNote || ""; // already supported
  const imgSrc =
    (item && (item.thumbnail || item.image || item.img)) || "/fallback-thumb.svg";
  const when = timeAgo || (publishedAt ? clientTimeAgo(new Date(publishedAt)) : "");

  return (
    <a className="row" href={url} target="_blank" rel="noreferrer">
      <img
        className="thumb"
        src={imgSrc}
        alt=""
        onError={(e) => {
          e.currentTarget.src = "/fallback-thumb.svg";
        }}
      />
      <div>
        <h4 className="title">{plain(title)}</h4>
        <div className="meta">
          {source && <span>{source}</span>}
          {when && <span> • {when}</span>}
        </div>
        {snippet && <div className="snippet">{plain(snippet)}</div>}
        {editorNote && <div className="snippet">{editorNote}</div>}
      </div>
    </a>
  );
}

/* -------------------------------- utils ------------------------------- */

function plain(s) {
  return (s || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
function clientTimeAgo(d) {
  if (!d || isNaN(+d)) return "";
  const diff = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
function cap(s) {
  return s.slice(0, 1).toUpperCase() + s.slice(1);
}
