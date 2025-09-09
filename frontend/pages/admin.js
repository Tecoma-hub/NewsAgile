// frontend/pages/admin.js
import React, { useState } from 'react';
import useSWR, { mutate } from 'swr';

const fetcher = (url) => fetch(url).then((res) => res.json());

export default function Admin() {
  const { data: sources, isLoading } = useSWR('/api/admin/sources', fetcher);
  const [form, setForm] = useState({
    feedUrl: '',
    category: '',
    locale: '',
    sourceName: '',
    id: null,
  });

  const submit = async (e) => {
    e.preventDefault();
    await fetch('/api/admin/sources', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setForm({ feedUrl: '', category: '', locale: '', sourceName: '', id: null });
    mutate('/api/admin/sources'); // Refresh sources
  };

  const toggleBan = async (id) => {
    await fetch(`/api/admin/sources/${id}/toggle-ban`, { method: 'POST' });
    mutate('/api/admin/sources');
  };

  const editSource = (source) => {
    setForm({ ...source });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-100 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-5">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">🔐 Admin Panel</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage news sources & feeds</p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* Add/Edit Form */}
        <section className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md mb-10 border dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-5">
            {form.id ? '✏️ Edit Source' : '➕ Add New Source'}
          </h2>

          <form onSubmit={submit} className="space-y-4">
            {[
              { key: 'sourceName', label: 'Source Name', type: 'text' },
              { key: 'feedUrl', label: 'Feed URL', type: 'url' },
              { key: 'category', label: 'Category', type: 'text' },
              { key: 'locale', label: 'Locale (e.g. us, ng, global)', type: 'text' },
            ].map(({ key, label, type }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {label}
                </label>
                <input
                  type={type}
                  value={form[key]}
                  onChange={(e) => setForm((s) => ({ ...s, [key]: e.target.value }))}
                  placeholder={`Enter ${label.toLowerCase()}`}
                  required
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
            ))}

            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {form.id ? 'Update Source' : 'Add Source'}
            </button>
          </form>
        </section>

        {/* Sources List */}
        <section>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-5">📚 Existing Sources</h2>

          {isLoading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
              <p className="mt-4 text-gray-500 dark:text-gray-400">Loading sources...</p>
            </div>
          ) : !sources || sources.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-6">No sources found.</p>
          ) : (
            <div className="space-y-4">
              {sources.map((s) => (
                <div
                  key={s._id}
                  className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow hover:shadow-md border dark:border-gray-700 transition group"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white">{s.sourceName}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        <span className="capitalize">{s.category}</span> • {s.locale}
                      </p>
                      <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 truncate max-w-lg">
                        {s.feedUrl}
                      </p>
                    </div>

                    <div className="flex gap-2 self-start md:self-center">
                      <button
                        onClick={() => editSource(s)}
                        className="text-sm px-3 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => toggleBan(s._id)}
                        className={`text-sm px-3 py-1.5 rounded-lg font-medium transition ${
                          s.banned
                            ? 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900 dark:text-green-300'
                            : 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900 dark:text-red-300'
                        }`}
                      >
                        {s.banned ? 'Unban' : 'Ban'}
                      </button>
                    </div>
                  </div>

                  {s.banned && (
                    <div className="mt-3 text-xs text-red-500 dark:text-red-400 font-medium flex items-center gap-1">
                      ⚠️ This source is currently banned
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="text-center text-sm text-gray-500 dark:text-gray-400 py-6">
        <p>© {new Date().getFullYear()} TrendWire Admin. Keep the news clean.</p>
      </footer>
    </div>
  );
}