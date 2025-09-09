// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const morgan = require('morgan');
const { spawn } = require('child_process');

const PORT = process.env.PORT || 4000;
const FRONTEND = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';

// ---- Express ----
const app = express();
app.use(cors({ origin: FRONTEND }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('tiny'));

// ---- Mongo ----
mongoose.set('strictQuery', true);
mongoose
  .connect(process.env.MONGO_URI, {
    dbName: process.env.DB_NAME || 'newsagile',
    maxPoolSize: 10,
  })
  .then(() => console.log('MongoDB connected'))
  .catch((e) => {
    console.error('Mongo connect error:', e.message);
    process.exit(1);
  });

// ---- Models ----
const ArticleSchema = new mongoose.Schema(
  {
    url: { type: String, index: true }, // may be absent in some RSS items
    guid: { type: String, index: true, sparse: true },
    title: String,
    source: String,
    category: { type: String, default: 'world' },
    locale: { type: String, default: 'global' },
    summary: String,
    thumbnail: String,
    publishedAt: Date,
    score: { type: Number, default: 0 },
    editorNote: String,
  },
  { timestamps: true }
);
// unique only when url exists & is a string
ArticleSchema.index(
  { url: 1 },
  { unique: true, partialFilterExpression: { url: { $exists: true, $type: 'string' } } }
);
ArticleSchema.index({ publishedAt: -1, _id: -1 });

const Article = mongoose.models.Article || mongoose.model('Article', ArticleSchema);

const projection = {
  url: 1,
  title: 1,
  source: 1,
  category: 1,
  locale: 1,
  summary: 1,
  thumbnail: 1,
  publishedAt: 1,
  createdAt: 1,
  editorNote: 1,
};

const clampLimit = (n, def = 50, max = 200) => {
  const x = Number(n);
  return Number.isFinite(x) ? Math.min(Math.max(1, x), max) : def;
};
const baseFilter = (q) => {
  const f = {};
  if (q.locale && q.locale !== 'global') f.locale = q.locale;
  if (q.category && q.category !== 'all') f.category = q.category;
  return f;
};

// ---- Simple in-process fetcher scheduler ----
const FETCHER_ENABLED = String(process.env.FETCHER_ENABLED || 'true') === 'true';
const FETCH_INTERVAL_MS = Number(process.env.FETCH_INTERVAL_MS || 60000); // default 1m
const FETCH_JITTER_MS = Number(process.env.FETCH_JITTER_MS || 10000); // random +/- up to 10s
let lastFetchAt = null;
let isFetching = false;
let tickTimer = null;

// spawn the fetcher script (same directory)
function runFetcherOnce() {
  if (isFetching) return;
  isFetching = true;
  const started = Date.now();

  const child = spawn(
    process.execPath, // node
    ['-r', 'dotenv/config', 'run-fetcher.js'],
    { env: process.env, stdio: ['ignore', 'pipe', 'pipe'] }
  );

  let out = '';
  child.stdout.on('data', (d) => (out += d.toString()));
  child.stderr.on('data', (d) => (out += d.toString()));

  child.on('close', (code) => {
    isFetching = false;
    lastFetchAt = new Date();
    const ms = Date.now() - started;
    console.log(`[scheduler] fetcher finished with code ${code} in ${ms}ms`);
    if (out.trim()) console.log(out.trim());
  });
}

// schedule with jitter, and no overlap
function startScheduler() {
  if (!FETCHER_ENABLED) {
    console.log('[scheduler] disabled (FETCHER_ENABLED=false)');
    return;
  }
  const tick = () => {
    // Do not start if a run is in progress or if last run was < 45s ago
    if (!isFetching && (!lastFetchAt || Date.now() - lastFetchAt.getTime() > 45000)) {
      runFetcherOnce();
    }
    // schedule next tick with small jitter
    const jitter =
      FETCH_JITTER_MS > 0 ? Math.floor((Math.random() * 2 - 1) * FETCH_JITTER_MS) : 0;
    tickTimer = setTimeout(tick, Math.max(5000, FETCH_INTERVAL_MS + jitter));
  };
  console.log(
    `[scheduler] enabled — interval=${FETCH_INTERVAL_MS}ms, jitter=±${FETCH_JITTER_MS}ms`
  );
  tick();
}

function stopScheduler() {
  if (tickTimer) clearTimeout(tickTimer);
  tickTimer = null;
}

// ---- Routes ----
app.get('/api/health', async (_req, res) => {
  const total = await Article.estimatedDocumentCount();
  const newest = await Article.findOne({}, { _id: 0, createdAt: 1 }).sort({ createdAt: -1 }).lean();
  res.json({
    ok: true,
    total,
    newestAt: newest?.createdAt ?? null,
    lastFetchAt,
    fetcher: {
      enabled: FETCHER_ENABLED,
      intervalMs: FETCH_INTERVAL_MS,
      jitterMs: FETCH_JITTER_MS,
      running: isFetching,
    },
    steps: [2, 7, 14, 30],
  });
});

app.get('/api/latest', async (req, res) => {
  const limit = clampLimit(req.query.limit, 50, 100);
  const items = await Article.find(baseFilter(req.query), projection)
    .sort({ publishedAt: -1, _id: -1 })
    .limit(limit)
    .lean();
  res.json({ ok: true, items });
});

app.get('/api/trending', async (req, res) => {
  const limit = clampLimit(req.query.limit, 20, 60);
  const since = new Date(Date.now() - 48 * 3600 * 1000); // last 48h window
  const filter = {
    ...baseFilter(req.query),
    $or: [{ publishedAt: { $gte: since } }, { score: { $gt: 0 } }],
  };
  const items = await Article.find(filter, projection)
    .sort({ score: -1, publishedAt: -1, _id: -1 })
    .limit(limit)
    .lean();
  res.json({ ok: true, items });
});

// ---- Start server & scheduler ----
app.listen(PORT, () => {
  console.log(`✅ Server running on http://127.0.0.1:${PORT}`);
  console.log(`👉 Frontend: ${FRONTEND}`);
  startScheduler();
});

process.on('SIGINT', () => {
  stopScheduler();
  process.exit(0);
});
process.on('SIGTERM', () => {
  stopScheduler();
  process.exit(0);
});
