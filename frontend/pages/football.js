// pages/football.js
import React, { useEffect, useState } from 'react';
import useSWR from 'swr';

const fetcher = (url) => fetch(url).then((res) => res.json());

// League options
const leagues = [
  { name: 'Premier League', code: 'PL',  emoji: '🏴' },
  { name: 'La Liga',        code: 'PD',  emoji: '🇪🇸' },
  { name: 'Serie A',        code: 'SA',  emoji: '🇮🇹' },
  { name: 'Bundesliga',     code: 'BL1', emoji: '🇩🇪' },
  { name: 'Ligue 1',        code: 'FL1', emoji: '🇫🇷' },
];

export default function Football() {
  const [league, setLeague] = useState('PL');
  const [reminders, setReminders] = useState({}); // { matchId: timeoutId }

  // ✅ correct SWR destructuring
  const { data: live }      = useSWR('/api/football/live', fetcher, { refreshInterval: 15000 });
  const { data: standings } = useSWR(`/api/football/standings/${league}`, fetcher);
  const { data: fixtures }  = useSWR(`/api/football/fixtures/${league}`, fetcher);
  const { data: scorers }   = useSWR(`/api/football/scorers/${league}`, fetcher);

  // Reminders 5 minutes before kick-off
  useEffect(() => {
    if (!fixtures?.matches) return;
    const map = { ...reminders };
    fixtures.matches.forEach((match) => {
      const now = Date.now();
      const t = new Date(match.utcDate).getTime() - now - 5 * 60 * 1000;
      if (t > 0 && !map[match.id]) {
        map[match.id] = setTimeout(() => {
          if (typeof window !== 'undefined' && 'Notification' in window) {
            if (Notification.permission === 'granted') {
              new Notification('Match starting soon', {
                body: `${match.homeTeam.name} vs ${match.awayTeam.name} in 5 minutes`,
                icon: '/favicon.ico'
              });
            } else {
              alert(`⏰ ${match.homeTeam.name} vs ${match.awayTeam.name} in 5 minutes`);
            }
          }
        }, t);
      }
    });
    setReminders(map);
    return () => Object.values(map).forEach(clearTimeout);
  }, [fixtures]);

  const formatScore = (score) => `${score?.homeTeam ?? '-'} - ${score?.awayTeam ?? '-'}`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-100 transition-colors duration-300">
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-5">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            ⚽ Football Central
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Live scores, standings & top scorers — all leagues, one place.
          </p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* League Selector */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            🏆 Select League
          </label>
          <select
            value={league}
            onChange={(e) => setLeague(e.target.value)}
            className="w-full sm:w-64 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          >
            {leagues.map((l) => (
              <option key={l.code} value={l.code}>
                {l.emoji} {l.name}
              </option>
            ))}
          </select>
        </div>

        {/* Live Matches */}
        <section className="mb-10">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            🔴 Live Matches
          </h2>
          {Array.isArray(live) && live.length > 0 ? (
            <div className="space-y-4">
              {live.map((match) => (
                <div key={match.id} className="bg-gradient-to-r from-red-50 to-transparent dark:from-red-900/30 p-4 border-l-4 border-red-500 rounded-r-lg shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{match.homeTeam.name}</p>
                      <p className="font-semibold">{match.awayTeam.name}</p>
                    </div>
                    <div className="text-center mx-4">
                      <div className="text-2xl font-bold text-red-600 dark:text-red-400 animate-pulse">
                        {formatScore(match.score.fullTime)}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {match.status === 'IN_PLAY' ? 'Live' : match.status}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-6">No live matches right now.</p>
          )}
        </section>

        {/* Standings */}
        <section className="mb-10">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">🏆 Standings</h2>
          {standings?.standings?.[0]?.table?.length ? (
            <div className="bg-white dark:bg-gray-800 overflow-hidden rounded-xl shadow border dark:border-gray-700">
              <table className="w-full table-auto">
                <thead className="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm uppercase tracking-wide">
                  <tr>
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-4 text-left">Team</th>
                    <th className="py-3 px-4">P</th>
                    <th className="py-3 px-4">W</th>
                    <th className="py-3 px-4">D</th>
                    <th className="py-3 px-4">L</th>
                    <th className="py-3 px-4 font-bold text-blue-600 dark:text-blue-400">Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {standings.standings[0].table.slice(0, 10).map((team) => (
                    <tr key={team.team.id} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                      <td className="py-3 px-4 font-medium text-center">{team.position}</td>
                      <td className="py-3 px-4 font-medium">
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 bg-gray-200 dark:bg-gray-600 rounded border" />
                          {team.team.name}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">{team.playedGames}</td>
                      <td className="py-3 px-4 text-center text-green-600 dark:text-green-400">{team.won}</td>
                      <td className="py-3 px-4 text-center text-yellow-600 dark:text-yellow-400">{team.draw}</td>
                      <td className="py-3 px-4 text-center text-red-600 dark:text-red-400">{team.lost}</td>
                      <td className="py-3 px-4 font-bold text-center">{team.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500 dark:text-gray-400">Loading standings...</div>
          )}
        </section>

        {/* Upcoming Fixtures */}
        <section className="mb-10">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">📅 Upcoming Fixtures</h2>
          {fixtures?.matches?.length ? (
            <div className="space-y-4">
              {fixtures.matches.slice(0, 8).map((match) => {
                const matchDate = new Date(match.utcDate);
                const isToday = new Date().toDateString() === matchDate.toDateString();
                return (
                  <div key={match.id} className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow hover:shadow-md border dark:border-gray-700 transition">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {match.homeTeam.name} vs {match.awayTeam.name}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          {isToday ? '🗓️ Today' : matchDate.toLocaleDateString()} • {matchDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <span className="ml-4 px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-medium rounded-full">
                        Matchday {match.matchday}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500 dark:text-gray-400">Loading fixtures...</div>
          )}
        </section>

        {/* Top Scorers */}
        <section>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">🌟 Top Scorers</h2>
          {scorers?.scorers?.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {scorers.scorers.slice(0, 9).map((s, i) => (
                <div key={i} className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 p-4 rounded-lg border-l-4 border-yellow-400 dark:border-yellow-600">
                  <div className="font-bold text-gray-900 dark:text-white">{i + 1}. {s.player.name}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-300">
                    {s.numberOfGoals} goals • {s.team.name}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500 dark:text-gray-400">Loading top scorers...</div>
          )}
        </section>
      </main>

      <footer className="text-center text-sm text-gray-500 dark:text-gray-400 py-6">
        <p>⚽ Data powered by <span className="font-semibold">Football-API</span>. Updated every 15s.</p>
      </footer>
    </div>
  );
}
