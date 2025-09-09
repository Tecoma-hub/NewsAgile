import useSWR from 'swr';
import ArticleRow from './ArticleRow';

const API = process.env.NEXT_PUBLIC_API_URL || '';
const fetcher = (p) => fetch(`${API}${p}`).then((r) => r.json());

export default function TransferNews({ locale, onView }) {
  const urlPrimary = `/api/articles?category=transfers&locale=${encodeURIComponent(locale || 'global')}&page=1&limit=30`;
  const { data: primary } = useSWR(urlPrimary, fetcher);

  // fallback sports search (transfer|loan|deal)
  const searchQ = encodeURIComponent('"transfer" "loan" "deal"');
  const urlFallback = `/api/articles?category=sports&locale=${encodeURIComponent(locale || 'global')}&page=1&limit=30&q=${searchQ}`;
  const { data: fallback } = useSWR(primary?.length ? null : urlFallback, fetcher);

  const data = Array.isArray(primary) && primary.length ? primary : (Array.isArray(fallback) ? fallback : null);

  return (
    <div className="transfer-news-widget" style={wrap}>
      <div style={head}>
        <h3 style={h3}>🔁 Transfers</h3>
        <span style={pill}>{locale || 'Global'}</span>
      </div>

      {!data ? (
        <p style={muted}>🔄 Loading transfer news...</p>
      ) : data.length === 0 ? (
        <p style={empty}>🏡 No transfer stories yet. Market quiet?</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {data.map((article) => (
            <ArticleRow key={article._id} article={article} onView={onView} />
          ))}
        </div>
      )}
    </div>
  );
}

const wrap = { marginTop: '1.5rem', marginBottom: '2rem', padding: '16px', background: '#111827', borderRadius: 12, border: '1px solid #1f2937' };
const head = { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 };
const h3 = { fontSize: '1.1rem', fontWeight: 800, color: '#fff', margin: 0 };
const pill = { marginLeft: 'auto', fontSize: 12, color: '#a7b0c0', padding: '2px 8px', background: '#0b1220', border: '1px solid #1c2436', borderRadius: 6, textTransform: 'capitalize' };
const muted = { color: '#a7b0c0', fontStyle: 'italic', textAlign: 'center', padding: '12px 0' };
const empty = { color: '#a7b0c0', textAlign: 'center', padding: '16px', background: '#0b1220', border: '1px dashed #1f2a44', borderRadius: 8 };
