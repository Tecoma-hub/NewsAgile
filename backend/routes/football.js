const express = require('express');
const router = express.Router();

const fetchJson = async (url, headers = {}) => {
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
};

const P = (k) => process.env[k];
const provider = () => (P('FOOTBALL_API_PROVIDER') || 'auto').toLowerCase();

const FD = {
  base: 'https://api.football-data.org/v4',
  hdr: () => ({ 'X-Auth-Token': P('FOOTBALL_DATA_TOKEN') || '' }),
};
const AF = {
  base: 'https://v3.football.api-sports.io',
  hdr: () => ({ 'x-apisports-key': P('APIFOOTBALL_KEY') || '' }),
};

const tryProviders = async (doCall) => {
  const order = provider() === 'af' ? ['af', 'fd'] :
                provider() === 'fd' ? ['fd', 'af'] :
                ['fd', 'af']; // auto
  let lastErr;
  for (const p of order) {
    try {
      return await doCall(p);
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('No provider available');
};

// LIVE
router.get('/live', async (_req, res) => {
  try {
    const data = await tryProviders(async (p) => {
      if (p === 'fd') {
        const j = await fetchJson(`${FD.base}/matches?status=LIVE`, FD.hdr());
        return (j.matches || []).map((m) => ({
          id: m.id,
          homeTeam: m.homeTeam,
          awayTeam: m.awayTeam,
          score: m.score,
          status: m.status,
          utcDate: m.utcDate,
          competition: m.competition?.name,
        }));
      } else {
        const j = await fetchJson(`${AF.base}/fixtures?live=all`, AF.hdr());
        return (j.response || []).map((x) => ({
          id: x.fixture?.id,
          homeTeam: { name: x.teams?.home?.name },
          awayTeam: { name: x.teams?.away?.name },
          score: {
            fullTime: { homeTeam: x.goals?.home, awayTeam: x.goals?.away },
            halfTime: { homeTeam: x.score?.halftime?.home, awayTeam: x.score?.halftime?.away },
          },
          status: x.fixture?.status?.short || x.fixture?.status?.long,
          utcDate: x.fixture?.date,
          competition: x.league?.name,
        }));
      }
    });
    res.json(data);
  } catch (e) {
    console.error('live error', e);
    res.json([]); // don’t break UI
  }
});

// STANDINGS
router.get('/standings/:league', async (req, res) => {
  const lg = req.params.league;
  try {
    const data = await tryProviders(async (p) => {
      if (p === 'fd') {
        const j = await fetchJson(`${FD.base}/competitions/${lg}/standings`, FD.hdr());
        return j;
      } else {
        const season = new Date().getMonth() >= 7 ? new Date().getFullYear() : new Date().getFullYear() - 1;
        const j = await fetchJson(`${AF.base}/standings?league=${encodeURIComponent(lg)}&season=${season}`, AF.hdr());
        // normalize FD-like
        const table = (j.response?.[0]?.league?.standings?.[0] || []).map((row, idx) => ({
          position: row.rank || idx + 1,
          team: { id: row.team?.id, name: row.team?.name },
          playedGames: row.all?.played,
          won: row.all?.win,
          draw: row.all?.draw,
          lost: row.all?.lose,
          points: row.points,
        }));
        return { standings: [{ type: 'TOTAL', table }] };
      }
    });
    res.json(data);
  } catch (e) {
    console.error('standings error', e);
    res.json({ standings: [{ table: [] }] });
  }
});

// FIXTURES (next 7 days)
router.get('/fixtures/:league', async (req, res) => {
  const lg = req.params.league;
  const from = new Date();
  const to = new Date(Date.now() + 7 * 86400000);
  const fmt = (d) => d.toISOString().slice(0, 10);
  try {
    const data = await tryProviders(async (p) => {
      if (p === 'fd') {
        const j = await fetchJson(`${FD.base}/competitions/${lg}/matches?dateFrom=${fmt(from)}&dateTo=${fmt(to)}`, FD.hdr());
        return { matches: j.matches || [] };
      } else {
        const season = new Date().getMonth() >= 7 ? new Date().getFullYear() : new Date().getFullYear() - 1;
        const j = await fetchJson(`${AF.base}/fixtures?league=${encodeURIComponent(lg)}&season=${season}&from=${fmt(from)}&to=${fmt(to)}`, AF.hdr());
        const matches = (j.response || []).map((x) => ({
          id: x.fixture?.id,
          utcDate: x.fixture?.date,
          matchday: x.league?.round?.replace(/\D+/g, '') || '',
          homeTeam: { name: x.teams?.home?.name },
          awayTeam: { name: x.teams?.away?.name },
        }));
        return { matches };
      }
    });
    res.json(data);
  } catch (e) {
    console.error('fixtures error', e);
    res.json({ matches: [] });
  }
});

module.exports = router;
