import { useState } from 'react';

export default function SubscribeForm({ defaultLocale = 'global' }) {
  const [email, setEmail] = useState('');
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ email, locales:[defaultLocale], categories:['world'] })
      });
      const j = await res.json();
      if (j.ok) { setOk(true); setEmail(''); }
      else setErr(j.error || 'Failed');
    } catch (e) {
      setErr('Network error');
    }
  };

  return (
    <form onSubmit={onSubmit} className="subscribe-form">
      <div className="row">
        <input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={e=>setEmail(e.target.value)}
          required
        />
        <button type="submit">Subscribe Free</button>
      </div>
      {ok && <p className="hint success">🎉 You’re in! We’ll send daily top stories.</p>}
      {err && <p className="hint error">⚠️ {err}</p>}
      <style jsx>{`
        .row{display:flex;gap:.5rem}
        input{flex:1;padding:.75rem 1rem;border-radius:12px;border:1px solid #2a2f3a;background:#0d1220;color:#dfe7ff}
        button{padding:.75rem 1rem;border-radius:12px;border:0;background:#2563eb;color:white;font-weight:600}
        .hint{margin-top:.5rem;font-size:.9rem;opacity:.9}
        .success{color:#22c55e}.error{color:#f97316}
      `}</style>
    </form>
  );
}
