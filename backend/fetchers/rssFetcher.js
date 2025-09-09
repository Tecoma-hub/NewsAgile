// backend/fetchers/rssFetcher.js
// Pulls general news (world, business, sports, technology, entertainment, science).
// Exports runAll() so run-fetcher.js can call it.
// Keeps your existing source list and mapping; adds better thumbnail/snippet extraction.

const Parser = require('rss-parser');
const iconv = require('iconv-lite');
const contentType = require('content-type');
const cheerio = require('cheerio');

const Article = require('../models/Article');
const { parseWithCharset } = require('../utils/fetchRssWithCharset');

const parser = new Parser({
  timeout: 15000,
  headers: { 'User-Agent': 'NewsAgileBot/1.0' },
});

// ---- locale/source mapping (extend as needed)
const SOURCE_TO_LOCALE = {
  'vanguardngr.com': 'ng',
  'punchng.com': 'ng',
  'thenationonlineng.net': 'ng',
  'myjoyonline.com': 'gh',
  'peacefmonline.com': 'gh',
  'graphic.com.gh': 'gh',
  'cbc.ca': 'ca',
  'theglobeandmail.com': 'ca',
  'ctvnews.ca': 'ca',
  'thestar.com': 'ca',
  'theguardian.com': 'uk',
  'bbc.co.uk': 'uk',
  'bbc.com': 'uk',
  'reuters.com': 'global',
  'apnews.com': 'global',
  'nytimes.com': 'us',
  'washingtonpost.com': 'us',
  'indiatoday.in': 'in',
  'thehindu.com': 'in',
  'indianexpress.com': 'in',
  'scmp.com': 'hk',
  'aljazeera.com': 'global',
  'dw.com': 'de',
  'techcrunch.com': 'us',
  'theverge.com': 'us',
  'wired.com': 'us',
  'arstechnica.com': 'us',
  'nature.com': 'global',
  'sciencedaily.com': 'global',
  // extras the user asked for
  'nation.africa': 'ke',
  'news24.com': 'za',
  'dawn.com': 'pk',
  'inquirer.net': 'ph',
  'irishtimes.com': 'ie',
};

const CATEGORY_MAP = {
  world: 'world',
  business: 'business',
  sports: 'sports',
  sport: 'sports',
  football: 'sports',
  technology: 'technology',
  tech: 'technology',
  entertainment: 'entertainment',
  culture: 'entertainment',
  science: 'science',
};

// ---- tiny utils
const stripHtml = (html = '') => cheerio.load(`<div>${html}</div>`)('div').text().trim();

const absolutize = (u, base) => {
  try { return new URL(u, base).toString(); } catch { return u || ''; }
};

function extractImageFromItem(item, baseUrl) {
  // try enclosure / media first
  const enc = item.enclosure && item.enclosure.url;
  const m1 = item['media:content'] && (item['media:content'].url || item['media:content']['@_url']);
  const m2 = item['media:thumbnail'] && (item['media:thumbnail'].url || item['media:thumbnail']['@_url']);
  if (enc) return absolutize(enc, baseUrl);
  if (m1) return absolutize(m1, baseUrl);
  if (m2) return absolutize(m2, baseUrl);

  // then scan HTML in content/summary/snippet
  const html = String(item['content:encoded'] || item.content || item.summary || item.contentSnippet || '');
  const $ = cheerio.load(html);
  const src = $('img').first().attr('src') || $('img').first().attr('data-src');
  return src ? absolutize(src, baseUrl) : '';
}

function guessLocaleFromUrl(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    return SOURCE_TO_LOCALE[host] || 'global';
  } catch { return 'global'; }
}

function normalizeCategory(catHint) {
  const key = String(catHint || '').toLowerCase();
  return CATEGORY_MAP[key] || 'world';
}

async function upsert(item, categoryHint) {
  const url = item.link || item.guid || item.id;
  const title = (item.title || '').trim();
  if (!url || !title) return;

  const base = (() => { try { return new URL(url).origin; } catch { return ''; } })();
  const thumbnail = extractImageFromItem(item, base);
  const snippetRaw = item.contentSnippet || item.summary || item.content || '';
  const snippet = stripHtml(String(snippetRaw)).slice(0, 300);
  const publishedAt = item.isoDate ? new Date(item.isoDate) : (item.pubDate ? new Date(item.pubDate) : new Date());
  const locale = guessLocaleFromUrl(url);
  const category = normalizeCategory(categoryHint);

  // upsert by URL
  const setOnInsert = { title, snippet, thumbnail, url, category, locale, source: base, publishedAt };
  await Article.updateOne({ url }, { $setOnInsert: setOnInsert }, { upsert: true }).catch(() => {});
}

async function fetchRss(url) {
  // charset-aware first; fallback to rss-parser direct
  try { return await parseWithCharset(url); }
  catch { return await parser.parseURL(url); }
}

// ----- your feed list (keep yours – sample shown)
const FEEDS = [
  // world
  { url: 'https://www.theguardian.com/world/rss', category: 'world' },
  { url: 'https://www.aljazeera.com/xml/rss/all.xml', category: 'world' },
  { url: 'https://www.nytimes.com/services/xml/rss/nyt/World.xml', category: 'world' },

  // business
  { url: 'https://feeds.a.dj.com/rss/RSSWorldNews.xml', category: 'business' },

  // sports (general; football-specific handled elsewhere)
  { url: 'http://feeds.bbci.co.uk/sport/rss.xml?edition=uk', category: 'sports' },

  // tech
  { url: 'http://feeds.arstechnica.com/arstechnica/index', category: 'technology' },
  { url: 'https://www.theverge.com/rss/index.xml', category: 'technology' },

  // science
  { url: 'https://www.sciencedaily.com/rss/top/science.xml', category: 'science' },

  // India / NG / GH / CA examples
  { url: 'https://www.indiatoday.in/rss/1206514', category: 'world' },
  { url: 'https://www.vanguardngr.com/feed/', category: 'world' },
  { url: 'https://www.myjoyonline.com/feed/', category: 'world' },
  { url: 'https://www.cbc.ca/cmlink/rss-world', category: 'world' },
];

async function runAll() {
  for (const f of FEEDS) {
    try {
      const feed = await fetchRss(f.url);
      const items = Array.isArray(feed.items) ? feed.items : [];
      for (const it of items) await upsert(it, f.category);
      console.log(`[rss] ${f.category} : +${items.length}`);
    } catch (e) {
      console.error(`[rss] error ${f.url}:`, e.message);
    }
  }
}

module.exports = { runAll };
