// /frontend/pages/contact.js
import Head from "next/head";
import { useState } from "react";
import Footer from "../components/Footer";

const API_BASE =
  (typeof window !== "undefined" && window.__API_BASE__) ||
  process.env.NEXT_PUBLIC_API_BASE ||
  "http://127.0.0.1:4000";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "", hp: "" });
  const [status, setStatus] = useState("");

  async function submit(e) {
    e.preventDefault();
    setStatus("Sending…");
    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.ok) {
        setStatus("Thanks — we’ll get back to you shortly.");
        setForm({ name: "", email: "", subject: "", message: "", hp: "" });
      } else {
        setStatus(json.error || "Could not send message.");
      }
    } catch (err) {
      setStatus("Network error.");
    }
  }

  return (
    <>
      <Head>
        <title>Contact • NewsAgile</title>
        <meta name="description" content="Contact NewsAgile" />
      </Head>
      <div className="page has-top-rail">
        <aside className="rail rail--left"><div className="rail-box"><div className="rail-label">AD RAIL</div></div></aside>
        <main className="content">
          <div className="card">
            <h1>Contact</h1>
            <p>Questions, feedback, DMCA requests, or partnership inquiries? Use the form below.</p>
            <form onSubmit={submit} className="subscribe" style={{ gridTemplateColumns: "1fr", gap: 12 }}>
              {/* honey pot */}
              <input
                type="text"
                value={form.hp}
                onChange={(e) => setForm({ ...form, hp: e.target.value })}
                style={{ display: "none" }}
                aria-hidden="true"
                tabIndex={-1}
                autoComplete="off"
              />
              <input className="input" required placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className="input" required type="email" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input className="input" required placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              <textarea className="input" required rows={6} placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              <button className="btn" type="submit">Send</button>
            </form>
            {status && <p className="muted" style={{ marginTop: 10 }}>{status}</p>}
            <p className="small muted" style={{ marginTop: 10 }}>
              We use your details only to respond to your message. See our <a href="/privacy">Privacy Policy</a>.
            </p>
          </div>
          <Footer />
        </main>
        <aside className="rail rail--right"><div className="rail-box"><div className="rail-label">AD RAIL</div></div></aside>
      </div>
    </>
  );
}
