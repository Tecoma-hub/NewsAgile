// backend/fetchers/transferFetcher.js
const cheerio = require('cheerio');
const Parser = require('rss-parser');
const { URL } = require('url');

const Article = require('../models/Article');

// Use a fallback thumbnail for missing images
const DEFAULT_THUMBNAIL = 'https://cdn-icons-png.flaticon.com/512/149/149852.png'; // generic "news" icon

const TRANSFER_KEYWORDS = /\b(transfer|rumou?r|loan|deal|signs?|signing|bid|medical|clause|contract|swap|agreement|agrees?|gossip|move|linked|targeting)\b/i;

const rss = new Parser({
  timeout: 15000,
  headers: { 'User-Agent': 'NewsAgileBot/1.0' }
});

const SOURCES = [
  // RSS Feeds (working)
  { name: 'BBC Gossip', type: 'rss', url: 'https://feeds.bbci.co.uk/sport/football/gossip/rss.xml', locale: 'uk' },
  { name: 'The Daily Briefing', type: 'rss', url: 'https://thedailybriefing.io/feed', locale: 'global' },
  { name: 'TeamTalk Transfers', type: 'rss', url: 'https://www.teamtalk.com/transfer-news/feed', locale: 'uk' },

  // HTML: goal.com (working with direct parse)
  { name: 'GOAL Transfer News', type: 'html', url: 'https://www.goal.com/en/transfer-news', locale: 'global' },

  // HTML: premierleague.com (table-based, extract player moves)
  { name: 'Premier League Transfers', type: 'html', url: 'https://www.premierleague.com/transfers', locale: 'uk' },

  // Skip Sky Sports — cookie wall blocks scraping
  // { name: 'Sky Sports – Transfer Centre', type: 'html', url: 'https://www.skysports.com/transfer-centre', locale: 'uk' },
];

const absolutize = (u, base) => {
  try { return new URL(u, base).toString(); } catch { return u || ''; }
};

async function upsert(item, sourceName, locale) {
  const url = (item.url || '').trim();
  const title = (item.title || '').trim();
  if (!url || !title) return;

  await Article.updateOne(
    { url },
    {
      $set: {
        title,
        url,
        category: 'transfers',
        locale: (locale || 'global').toLowerCase(),
        source: sourceName,
        snippet: item.snippet || '',
        thumbnail: item.thumbnail || DEFAULT_THUMBNAIL,
        publishedAt: item.publishedAt ? new Date(item.publishedAt) : new Date(),
      },
      $setOnInsert: { createdAt: new Date() }
    },
    { upsert: true }
  );
}

// === RSS: Parse standard RSS feeds ===
async function runRss(src) {
  try {
    const feed = await rss.parseURL(src.url);
    const base = feed?.link || src.url;

    for (const it of feed.items || []) {
      const url = it.link || it.guid || it.id;
      const title = (it.title || '').trim();
      if (!url || !title) continue;

      const html = it['content:encoded'] || it.content || it.summary || '';
      const thumb =
        (it.enclosure && it.enclosure.url) ||
        it['media:content']?.url ||
        it['media:thumbnail']?.url ||
        DEFAULT_THUMBNAIL;

      // Only save if transfer-related
      const content = `${title} ${it.contentSnippet || ''}`.toLowerCase();
      if (!TRANSFER_KEYWORDS.test(content)) continue;

      await upsert({
        title,
        url,
        snippet: (it.contentSnippet || '').toString().substring(0, 180),
        thumbnail: thumb,
        publishedAt: it.isoDate || it.pubDate || new Date()
      }, src.name, src.locale);
    }

    console.log(`[transfers][rss] ${src.name}: +${(feed.items || []).length}`);
  } catch (e) {
    console.error(`[transfers][rss] ${src.name}:`, e.message);
  }
}

// === HTML: Parse GOAL.com ===
async function runGoalCom(src) {
  try {
    const res = await fetch(src.url, { headers: { 'User-Agent': 'NewsAgileBot/1.0' } });
    const html = await res.text();
    const $ = cheerio.load(html);

    const items = [];

    // Extract headlines from GOAL.com
    $('.widget-list-item').each((_, el) => {
      const $el = $(el);
      const $link = $el.find('a[href]');
      const title = $link.find('h3, .widget-title').text().trim();
      const href = $link.attr('href');
      if (!title || !href) return;

      const url = absolutize(href, src.url);
      const snippet = $el.find('p, .summary').first().text().trim().substring(0, 180);
      const thumbnail = $el.find('img').first().attr('src') || DEFAULT_THUMBNAIL;

      if (!TRANSFER_KEYWORDS.test(title)) return;

      items.push({ title, url, snippet, thumbnail });
    });

    // Fallback: if no structured classes, scan all links
    if (items.length === 0) {
      $('a[href]').each((_, el) => {
        const $a = $(el);
        const title = $a.text().trim();
        const href = $a.attr('href');
        if (!title || !href || !TRANSFER_KEYWORDS.test(title)) return;

        items.push({
          title,
          url: absolutize(href, src.url),
          snippet: 'Latest transfer news and rumours',
          thumbnail: DEFAULT_THUMBNAIL
        });
      });
    }

    for (const it of items) {
      await upsert({ ...it, publishedAt: new Date() }, src.name, src.locale);
    }

    console.log(`[transfers][html] GOAL.com: +${items.length}`);
  } catch (e) {
    console.error('[transfers][html] GOAL.com:', e.message);
  }
}

// === HTML: Parse Premier League Transfers Table ===
async function runPremierLeague(src) {
  try {
    const res = await fetch(src.url, { headers: { 'User-Agent': 'NewsAgileBot/1.0' } });
    const html = await res.text();
    const $ = cheerio.load(html);

    const items = [];

    // Extract player transfers from table
    $('.player-name').each((_, el) => {
      const $el = $(el);
      const playerName = $el.text().trim();
      const $row = $el.closest('tr');
      const transferType = $row.find('.transfer-type').text().trim();
      const club = $row.find('.club-name').text().trim();

      if (!playerName || !transferType || !club) return;

      const title = `${playerName} ${transferType} ${club}`;
      const snippet = `Premier League transfer: ${title}`;
      const url = src.url + '#transfers';

      items.push({
        title,
        url,
        snippet,
        thumbnail: 'https://resources.premierleague.com/premierleague/badges/50/t1.png', // PL logo
        publishedAt: new Date()
      });
    });

    // Fallback: if no structured data, use a generic update
    if (items.length === 0) {
      items.push({
        title: 'Premier League transfer window updates',
        url: src.url,
        snippet: 'Check the latest confirmed transfers and player movements in the Premier League.',
        thumbnail: 'https://resources.premierleague.com/premierleague/badges/50/t1.png',
        publishedAt: new Date()
      });
    }

    for (const it of items) {
      await upsert(it, src.name, src.locale);
    }

    console.log(`[transfers][html] Premier League: +${items.length}`);
  } catch (e) {
    console.error('[transfers][html] Premier League:', e.message);
  }
}

// === Main Runner ===
async function runAll() {
  for (const src of SOURCES) {
    if (src.type === 'rss') {
      await runRss(src);
    } else if (src.url.includes('goal.com')) {
      await runGoalCom(src);
    } else if (src.url.includes('premierleague.com')) {
      await runPremierLeague(src);
    }
  }
}

module.exports = { runAll, run: runAll };