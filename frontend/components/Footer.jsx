// /frontend/components/Footer.jsx
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="brand">NewsAgile</div>
        <nav className="links">
          <Link href="/about">About</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/disclaimer">Disclaimer</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <div className="copy">© {new Date().getFullYear()} NewsAgile — All rights reserved.</div>
      </div>

      <style jsx>{`
        .site-footer {
          margin-top: 24px;
          padding: 24px 16px 40px;
          border-top: 1px solid #1f2d44;
          background: #0c1524;
          color: #9ab3d9;
        }
        .footer-inner {
          max-width: 1100px;
          margin: 0 auto;
          display: grid;
          gap: 10px;
          justify-items: center;
          text-align: center;
        }
        .brand {
          font-weight: 800;
          font-size: 18px;
          color: #cfe3ff;
        }
        .links {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
        }
        .links :global(a) {
          color: #cfe3ff;
          text-decoration: none;
          font-weight: 600;
        }
        .links :global(a:hover) { text-decoration: underline; }
        .copy { font-size: 13px; color: #88a0c5; }
      `}</style>
    </footer>
  );
}
