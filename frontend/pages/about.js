// /frontend/pages/about.js
import Head from "next/head";
import Link from "next/link";
import Footer from "../components/Footer";

export default function About() {
  return (
    <>
      <Head>
        <title>About • NewsAgile</title>
        <meta name="description" content="About NewsAgile — a fast, SEO-friendly news aggregator." />
      </Head>
      <div className="page has-top-rail">
        <aside className="rail rail--left"><div className="rail-box"><div className="rail-label">AD RAIL</div></div></aside>
        <main className="content">
          <div className="card">
            <h1>About NewsAgile</h1>
            <p><strong>NewsAgile</strong> is a real-time news aggregator that surfaces trending and local stories from trusted publishers worldwide. We pull headlines, short snippets, thumbnails, and link you back to the original publisher for the full article.</p>
            <p>Our goal is to give readers a modern, lightweight, and legal way to scan the news quickly. We never republish full content—we send traffic to the sources.</p>
            <h2>How it works</h2>
            <ul>
              <li>We ingest RSS feeds and publicly-available APIs (where permitted), and filter them by category and locale.</li>
              <li>Trending is based on recentness and internal engagement signals.</li>
              <li>We support personalization (following categories/keywords) and plan to expand it.</li>
            </ul>
            <h2>Editorial</h2>
            <p>Editor’s Picks highlight high-quality stories in the last 24 hours. If you’re a publisher and want to be included or removed, <Link href="/contact">contact us</Link>.</p>
          </div>
          <Footer />
        </main>
        <aside className="rail rail--right"><div className="rail-box"><div className="rail-label">AD RAIL</div></div></aside>
      </div>
    </>
  );
}
