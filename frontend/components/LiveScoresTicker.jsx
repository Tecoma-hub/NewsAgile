// components/LiveScoresTicker.jsx
import { useEffect, useState } from 'react';
import useSWR from 'swr';
import { io } from 'socket.io-client';

const API = process.env.NEXT_PUBLIC_API_URL || '';
const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || '';
const fetcher = (path) => fetch(`${API}${path}`).then((r) => r.json());

function formatScore(m) {
  const h = m?.homeTeam?.name || 'Home';
  const a = m?.awayTeam?.name || 'Away';
  const sh =
    m?.score?.fullTime?.homeTeam ??
    m?.score?.halfTime?.homeTeam ??
    (m?.score?.regularTime?.homeTeam ?? '–');
  const sa =
    m?.score?.fullTime?.awayTeam ??
    m?.score?.halfTime?.awayTeam ??
    (m?.score?.regularTime?.awayTeam ?? '–');
  return `${h} ${sh} - ${sa} ${a}`;
}

export default function LiveScoresTicker() {
  const [live, setLive] = useState([]);
  const { data } = useSWR('/api/football/live', fetcher, { refreshInterval: 20000 });

  // Socket.IO live updates
  useEffect(() => {
    let socket;
    try {
      socket = io(SOCKET_URL || API, { transports: ['websocket', 'polling'] });
      socket.on('live-scores', (matches) => setLive(Array.isArray(matches) ? matches : []));
      socket.on('connect_error', () => console.debug('[LiveScoresTicker] socket connect_error'));
    } catch (err) {
      console.debug('[LiveScoresTicker] Socket not available:', err?.message);
    }
    return () => socket?.disconnect();
  }, []);

  // Polling fallback
  useEffect(() => {
    if (Array.isArray(data)) setLive(data);
  }, [data]);

  if (!Array.isArray(live) || live.length === 0) return null;

  return (
    <div className="ls-wrap">
      <div className="ls-badge">
        <span className="ls-dot" />
        LIVE
      </div>

      <div className="ls-track" aria-live="polite">
        <div className="ls-content">
          {live.map((m) => (
            <span key={m.id || `${m?.homeTeam?.name}-${m?.awayTeam?.name}`} className="ls-item">
              {formatScore(m)}
            </span>
          ))}
          {live.map((m, i) => (
            <span key={`copy-${i}`} className="ls-item">
              {formatScore(m)}
            </span>
          ))}
        </div>
      </div>

      <style jsx>{`
        .ls-wrap {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 6px 12px;
          margin: 12px 0;
          background: #f0f2f5;
          border-radius: 999px;
          border: 1px solid #e0e3e7;
          overflow: hidden;
          width: 100%;
          box-shadow: 0 1px 4px rgba(0,0,0,.06);
        }
        .ls-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 8px;
          background: #d32f2f;
          color: #fff;
          border-radius: 999px;
          font-size: .8rem;
          font-weight: 700;
          letter-spacing: .5px;
          white-space: nowrap;
        }
        .ls-dot {
          width: 7px; height: 7px; border-radius: 50%; background: #ff5f5f;
          animation: pulse 1.2s infinite;
        }
        .ls-track { flex: 1; overflow: hidden; position: relative; }
        .ls-content {
          display: inline-block;
          white-space: nowrap;
          padding: 0 24px;
          animation: scroll-left 40s linear infinite;
        }
        .ls-item {
          color: #111827;
          font-size: .95rem;
          font-weight: 500;
          margin: 0 20px;
          display: inline-flex;
          align-items: center;
          gap: 12px;
        }
        @keyframes scroll-left { from { transform: translateX(0); } to { transform: translateX(-100%); } }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.7} }

        @media (prefers-reduced-motion: reduce) {
          .ls-content { animation: none; }
          .ls-dot { animation: none; }
        }
      `}</style>
    </div>
  );
}
