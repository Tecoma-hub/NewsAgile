// /frontend/pages/terms.js
import Head from "next/head";
import Link from "next/link";
import Footer from "../components/Footer";

export default function Terms() {
  return (
    <>
      <Head>
        <title>Terms of Service • NewsAgile</title>
        <meta name="description" content="Terms of Service for NewsAgile" />
      </Head>
      <div className="page has-top-rail">
        <aside className="rail rail--left"><div className="rail-box"><div className="rail-label">AD RAIL</div></div></aside>
        <main className="content">
          <div className="card">
            <h1>Terms of Service</h1>
            <p>Last updated: {new Date().toLocaleDateString()}</p>

            <h2>Use of Service</h2>
            <p>NewsAgile provides links to third-party content. By using the site, you agree to follow all applicable laws and these Terms.</p>

            <h2>Content & Ownership</h2>
            <p>We do not claim ownership over third-party content. Headlines and snippets are for indexing and discovery. Clicking a headline takes you to the original publisher.</p>

            <h2>Acceptable Use</h2>
            <ul>
              <li>No scraping or mass downloading of our service.</li>
              <li>No abuse, spam, or attempts to compromise security.</li>
              <li>No infringement of intellectual property rights.</li>
            </ul>

            <h2>Disclaimer</h2>
            <p>The service is provided “as is” without warranties. See our <Link href="/disclaimer">Disclaimer</Link>.</p>

            <h2>Changes</h2>
            <p>We may modify these Terms at any time. Continued use constitutes acceptance.</p>

            <h2>Contact</h2>
            <p>If you have questions about these Terms, <Link href="/contact">contact us</Link>.</p>
          </div>
          <Footer />
        </main>
        <aside className="rail rail--right"><div className="rail-box"><div className="rail-label">AD RAIL</div></div></aside>
      </div>
    </>
  );
}
