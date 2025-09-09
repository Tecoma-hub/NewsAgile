// /frontend/pages/privacy.js
import Head from "next/head";
import Link from "next/link";
import Footer from "../components/Footer";

export default function Privacy() {
  return (
    <>
      <Head>
        <title>Privacy Policy • NewsAgile</title>
        <meta name="description" content="Privacy Policy for NewsAgile" />
      </Head>
      <div className="page has-top-rail">
        <aside className="rail rail--left"><div className="rail-box"><div className="rail-label">AD RAIL</div></div></aside>
        <main className="content">
          <div className="card">
            <h1>Privacy Policy</h1>
            <p>Effective date: {new Date().toLocaleDateString()}</p>

            <h2>Overview</h2>
            <p>NewsAgile aggregates headlines and links to external publishers. We collect minimal data to operate the site and improve performance.</p>

            <h2>What we collect</h2>
            <ul>
              <li><strong>Log data:</strong> IP address, user agent, referrer, and basic request metadata for security and debugging. Stored for a limited time.</li>
              <li><strong>Contact submissions:</strong> If you use our contact form, we store your name, email, subject and message.</li>
              <li><strong>Cookies & local storage:</strong> Used for preferences (e.g., dark mode, locale) and sessionless analytics.</li>
            </ul>

            <h2>Advertising</h2>
            <p>We use <strong>Google AdSense</strong> to display ads. Google may use cookies to serve personalized ads. You can manage ad personalization at <a href="https://adssettings.google.com/" target="_blank" rel="noreferrer">adssettings.google.com</a> and review Google’s partner policies at <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noreferrer">policies.google.com/technologies/ads</a>.</p>

            <h2>Analytics</h2>
            <p>We may use privacy-friendly analytics to understand aggregate traffic patterns. Personal data is not sold or shared for cross-context behavioral advertising.</p>

            <h2>Data retention</h2>
            <p>Contact messages are retained as long as necessary to respond and maintain records. Logs are kept briefly for security.</p>

            <h2>Your rights</h2>
            <p>Depending on your region, you may have rights to access, correct, or delete your data. Contact us at the address below.</p>

            <h2>Children’s privacy</h2>
            <p>NewsAgile is not directed to children under 13 (or applicable age). We do not knowingly collect data from children.</p>

            <h2>Changes</h2>
            <p>We may update this policy. We will update the “Effective date” above when we do.</p>

            <h2>Contact</h2>
            <p>Questions? <Link href="/contact">Contact us</Link>.</p>
          </div>
          <Footer />
        </main>
        <aside className="rail rail--right"><div className="rail-box"><div className="rail-label">AD RAIL</div></div></aside>
      </div>
    </>
  );
}
