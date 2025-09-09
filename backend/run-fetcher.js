// run-fetcher.js
require('dotenv').config();
const mongoose = require('mongoose');
const Parser = require('rss-parser');
const cheerio = require('cheerio');

process.on('unhandledRejection', (e) => console.error('[unhandledRejection]', e?.message || e));
process.on('uncaughtException', (e) => { console.error('[uncaughtException]', e?.message || e); process.exit(1); });

const parser = new Parser({
  headers: { 'User-Agent': 'NewsAgileBot/1.0 (+https://localhost)' },
  timeout: 15000,
});

mongoose.set('strictQuery', true);

const Article =
  mongoose.models.Article ||
  mongoose.model(
    'Article',
    new mongoose.Schema(
      {
        url: String,
        guid: { type: String, index: true, sparse: true },
        title: String,
        source: String,
        category: String,
        locale: String,
        summary: String,
        thumbnail: String,
        publishedAt: Date,
        score: Number,
        editorNote: String, // keep originality signal
      },
      { timestamps: true }
    ).index(
      { url: 1 },
      { unique: true, partialFilterExpression: { url: { $exists: true, $type: 'string' } } }
    )
  );

// -------------------------- Curated feeds (your set) --------------------------
const FEEDS = [
  // WORLD
  { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', category: 'world', source: 'BBC News', locale: 'global' },
  { url: 'https://www.aljazeera.com/xml/rss/all.xml',   category: 'world', source: 'Al Jazeera', locale: 'global' },
  { url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml', category: 'world', source: 'NYTimes', locale: 'global' },

  // BUSINESS
  { url: 'https://feeds.bbci.co.uk/news/business/rss.xml', category: 'business', source: 'BBC News', locale: 'global' },
  { url: 'https://www.cnbc.com/id/10001147/device/rss/rss.html', category: 'business', source: 'CNBC', locale: 'us' },
  { url: 'https://www.marketwatch.com/rss/topstories', category: 'business', source: 'MarketWatch', locale: 'us' },
  { url: 'https://www.ft.com/rss/home/uk', category: 'business', source: 'Financial Times', locale: 'uk' },

  // TECHNOLOGY
  { url: 'https://www.theverge.com/rss/index.xml', category: 'technology', source: 'The Verge', locale: 'global' },
  { url: 'https://www.wired.com/feed/rss', category: 'technology', source: 'WIRED', locale: 'global' },
  { url: 'https://www.wired.com/feed/rss', category: 'technology', source: 'Wired', locale: 'us' },
  { url: 'https://www.techradar.com/rss', category: 'technology', source: 'TechRadar', locale: 'global' },
  { url: 'https://www.theverge.com/rss/index.xml', category: 'technology', source: 'The Verge', locale: 'us' },
  { url: 'https://www.cnet.com/rss/news/', category: 'technology', source: 'CNET', locale: 'us' },

  // SCIENCE
  { url: 'https://www.sciencenews.org/feed', category: 'science', source: 'Science News', locale: 'global' },
  { url: 'https://www.scientificamerican.com/feed/rss/', category: 'science', source: 'Scientific American', locale: 'global' },
  { url: 'https://www.sciencedaily.com/rss/top/science.xml', category: 'science', source: 'Science Daily', locale: 'global' },
  { url: 'https://www.livescience.com/feeds/all', category: 'science', source: 'Live Science', locale: 'global' },
  { url: 'https://scitechdaily.com/feed/', category: 'science', source: 'SciTechDaily', locale: 'global' },
  { url: 'https://www.nature.com/subjects/news/rss', category: 'science', source: 'Nature', locale: 'global' },
  { url: 'https://feeds.npr.org/1007/rss.xml', category: 'science', source: 'NPR', locale: 'us' },

  // SPORTS (football-heavy)
  { url: 'https://www.skysports.com/rss/12040', category: 'sports', source: 'SkySports', locale: 'uk' },
  { url: 'https://www.getfootballnewsfrance.com/feed/', category: 'sports', source: 'Get French Football News', locale: 'fr' },
  { url: 'https://onefootball.com/en/competition/ligue-1-23/rss', category: 'sports', source: 'OneFootball Ligue 1', locale: 'fr' },
  { url: 'https://www.football-espana.net/feed', category: 'sports', source: 'Football España', locale: 'es' },
  { url: 'https://onefootball.com/en/competition/la-liga-10/rss', category: 'sports', source: 'OneFootball La Liga', locale: 'es' },
  { url: 'https://bulinews.com/rss', category: 'sports', source: 'Bulinews', locale: 'de' },
  { url: 'https://onefootball.com/en/competition/bundesliga-22/rss', category: 'sports', source: 'OneFootball Bundesliga', locale: 'de' },
  { url: 'https://www.getfootballnewsgermany.com/feed/', category: 'sports', source: 'Get German Football News', locale: 'de' },

  // ENTERTAINMENT
  { url: 'https://variety.com/feed/', category: 'entertainment', source: 'Variety', locale: 'global' },
  { url: 'https://www.hollywoodreporter.com/feed/', category: 'entertainment', source: 'Hollywood Reporter', locale: 'global' },
  { url: 'https://people.com/feed/', category: 'entertainment', source: 'People', locale: 'global' },
  { url: 'https://ew.com/feed/', category: 'entertainment', source: 'Entertainment Weekly', locale: 'global' },
  { url: 'https://www.tmz.com/rss.xml', category: 'entertainment', source: 'TMZ', locale: 'us' },
  { url: 'https://www.eonline.com/syndication/feeds/rssfeed_k2.xml', category: 'entertainment', source: 'E! Online', locale: 'us' },

  // TRANSFERS
  { url: 'https://www.theguardian.com/football/series/rumour-mill/rss', category: 'transfers', source: 'Guardian Rumour Mill', locale: 'global' },
  { url: 'https://feeds.bbci.co.uk/sport/football/gossip/rss.xml', category: 'transfers', source: 'BBC Gossip', locale: 'global' },
  { url: 'https://www.teamtalk.com/transfer-news/feed', category: 'transfers', source: 'TeamTalk Transfers', locale: 'global' },
  { url: 'https://www.90min.com/categories/transfer-news/rss', category: 'transfers', source: '90min Transfers', locale: 'global' },
  { url: 'https://thedailybriefing.io/feed', category: 'transfers', source: 'The Daily Briefing', locale: 'global' },

  // GHANA
  { url: 'https://www.myjoyonline.com/feed/', category: 'world', source: 'MyJoyOnline', locale: 'gh' },
  { url: 'https://citinewsroom.com/feed/', category: 'world', source: 'Citi Newsroom', locale: 'gh' },
  { url: 'https://news.google.com/rss/search?q=Ghana%20entertainment%20OR%20celebrity&hl=en&gl=GH&ceid=GH:en', category: 'entertainment', source: 'GNews Ghana Entertainment', locale: 'gh' },
  { url: 'https://news.google.com/rss/search?q=Ghana%20football%20transfers%20OR%20player%20moves&hl=en&gl=GH&ceid=GH:en', category: 'transfers', source: 'GNews Ghana Transfers', locale: 'gh' },

  // NIGERIA
  { url: 'https://punchng.com/feed/', category: 'world', source: 'Punch NG', locale: 'ng' },
  { url: 'https://guardian.ng/feed/', category: 'world', source: 'Guardian NG', locale: 'ng' },
  { url: 'https://www.vanguardngr.com/feed/', category: 'world', source: 'Vanguard NG', locale: 'ng' },
  { url: 'https://www.channelstv.com/feed/', category: 'world', source: 'Channels TV', locale: 'ng' },
  { url: 'https://news.google.com/rss/search?q=Nollywood%20OR%20Nigeria%20entertainment&hl=en&gl=NG&ceid=NG:en', category: 'entertainment', source: 'GNews Nigeria Entertainment', locale: 'ng' },
  { url: 'https://news.google.com/rss/search?q=Nigeria%20football%20transfers%20OR%20player%20moves&hl=en&gl=NG&ceid=NG:en', category: 'transfers', source: 'GNews Nigeria Transfers', locale: 'ng' },

  // INDIA
  { url: 'https://indianexpress.com/feed/', category: 'world', source: 'The Indian Express', locale: 'in' },
  { url: 'https://news.google.com/rss/search?q=India%20news&hl=en&gl=IN&ceid=IN:en', category: 'world', source: 'GNews India', locale: 'in' },
  { url: 'https://news.google.com/rss/search?q=Bollywood%20OR%20India%20entertainment&hl=en&gl=IN&ceid=IN:en', category: 'entertainment', source: 'GNews Bollywood', locale: 'in' },
  { url: 'https://news.google.com/rss/search?q=ISL%20OR%20Indian%20football%20transfers&hl=en&gl=IN&ceid=IN:en', category: 'transfers', source: 'GNews India Transfers', locale: 'in' },
];

// --------------------------- helpers ---------------------------
function firstUrl(s){ if(!s||typeof s!=='string')return null; try{ return new URL(s).toString(); }catch{ return null; } }
function pickUrl(item){
  const fromLink = firstUrl(item.link) || firstUrl(Array.isArray(item.links)&&item.links[0]?.url) || null;
  if(fromLink) return fromLink;
  const maybeGuid = (typeof item.guid==='string'?item.guid:null)||null;
  if(maybeGuid && /^https?:\/\//i.test(maybeGuid)) return maybeGuid;
  const html = item['content:encoded'] || item.content || item.summary || item.description || '';
  const $ = cheerio.load(html);
  const href = $('a[href]').attr('href');
  return firstUrl(href);
}
function pickThumb(item){
  const en = item.enclosure?.url || item.media?.thumbnail?.url || item.media?.content?.url;
  if(en && /^https?:\/\//i.test(en)) return en;
  const html = item['content:encoded'] || item.content || item.summary || item.description || '';
  if(!html) return null;
  const $ = cheerio.load(html);
  const img = $('img[src]').first().attr('src');
  return img && /^https?:\/\//i.test(img) ? img : null;
}
function safeDate(item){
  const cand = item.isoDate || item.pubDate || item.published || item.updated || item.date || null;
  const d = cand ? new Date(cand) : null;
  return d && Number.isFinite(d.getTime()) ? d : undefined;
}
function clean(text, max=700){
  if(!text) return '';
  const s = String(text).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
  return s.length>max ? s.slice(0,max-1)+'…' : s;
}
function generateEditorNote(title='', summary='', source=''){
  const t = (title||'').trim(), s=(summary||'').trim();
  if(!t && !s) return '';
  const what = /transfer|deal|loan|bid|sign|acquire|merger|launch|ban|strike|verdict|sanction|ceasefire|earthquake|storm|inflation|rate/i.test(t+' '+s)
    ? 'Key development' : 'Notable update';
  const src = source ? ` Source: ${source}.` : '';
  return `${what}.${src}`;
}

async function upsert(feed, item){
  const url  = pickUrl(item);
  const guid = typeof item.guid==='string' ? item.guid : undefined;
  if(!url && !guid) return 0;

  const title   = clean(item.title, 280) || feed.source;
  const summary = clean(item.summary || item.contentSnippet || item.description, 700);

  const doc = {
    url: url || undefined,
    guid,
    title,
    source: feed.source,
    category: feed.category,
    locale: feed.locale,
    summary,
    thumbnail: pickThumb(item) || undefined,
    // IMPORTANT: default to "now" if RSS has no date
    publishedAt: safeDate(item) || new Date(),
    editorNote: generateEditorNote(title, summary, feed.source),
  };

  const filter = url ? { url } : { guid, source: feed.source };
  await Article.updateOne(filter, { $setOnInsert: doc }, { upsert: true });
  return 1;
}

async function run(){
  await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.DB_NAME || 'newsagile' });
  console.log('[fetcher] MongoDB connected');

  let total = 0;
  for(const feed of FEEDS){
    try{
      const res = await parser.parseURL(feed.url);
      const items = Array.isArray(res?.items) ? res.items : [];
      let inserted = 0;
      for(const item of items){
        try{ inserted += await upsert(feed, item); }
        catch(e){ if(!/E11000/.test(e?.message)) console.log('[rss] item error', feed.url, e?.message||e); }
      }
      total += inserted;
      console.log(`[rss] ${feed.category.padEnd(12)} | ${String(feed.locale).padEnd(6)}: +${inserted}  (${feed.source})`);
    }catch(e){
      console.log('[rss] error', feed.url+':', e?.message||e);
    }
  }

  console.log('[fetcher] done. inserted:', total);
  await mongoose.connection.close();
  console.log('[fetcher] MongoDB connection closed');
}

if(require.main===module){
  run().catch((e)=>{ console.error(e); process.exit(1); });
}
