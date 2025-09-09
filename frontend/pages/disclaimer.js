// /frontend/pages/disclaimer.js
import Head from "next/head";
import Link from "next/link";
import Footer from "../components/Footer";

export default function Disclaimer() {
  return (
    <>
      <Head>
        <title>Disclaimer • NewsAgile</title>
        <meta name="description" content="Disclaimer for NewsAgile" />
      </Head>
      <div className="page has-top-rail">
        <aside className="rail rail--left"><div className="rail-box"><div className="rail-label">AD RAIL</div></div></aside>
        <main className="content">
          <div className="card">
            <h1>Disclaimer</h1>
            <p>NewsAgile aggregates and links to content hosted by third parties. We do not guarantee the accuracy, timeliness, or completeness of external content, and we are not responsible for it.</p>
            <p>Nothing on this site constitutes financial, legal, or medical advice. Always verify information with the original source.</p>
            <p>If you are a rights holder and wish to request removal of a link, please <Link href="/contact">contact us</Link> with the URL and details.</p>
          </div>
          <Footer />
        </main>
        <aside className="rail rail--right"><div className="rail-box"><div className="rail-label">AD RAIL</div></div></aside>
      </div>
    </>
  );
}
