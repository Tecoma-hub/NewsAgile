const cheerio = require('cheerio');
const fetch = require('node-fetch');

function safeUrl(u) {
  try {
    const url = new URL(u);
    if (!/^https?:$/i.test(url.protocol)) return null;
    return url.toString();
  } catch { return null; }
}

function fromMedia(item) {
  const m1 = item.enclosure && /image/i.test(item.enclosure.type || '') && item.enclosure.url;
  if (m1) return safeUrl(m1);
  const m2 = item['media:content'] && (item['media:content'].url || item['media:content']['@_url']);
  if (m2) return safeUrl(m2);
  const m3 = item['media:thumbnail'] && (item['media:thumbnail'].url || item['media:thumbnail']['@_url']);
  if (m3) return safeUrl(m3);
  return null;
}

function fromHtml(html) {
  if (!html) return null;
  try {
    const $ = cheerio.load(html);
    const src = $('img[src]').first().attr('src');
    return safeUrl(src);
  } catch { return null; }
}

async function fromPage(link, timeoutMs = 5000) {
  if (!safeUrl(link)) return null;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    const res = await fetch(link, { signal: ctrl.signal, redirect: 'follow' });
    clearTimeout(t);
    if (!res.ok) return null;
    const html = await res.text();
    const $ = cheerio.load(html);
    const tags = [
      'meta[property="og:image"]',
      'meta[name="twitter:image"]',
      'meta[name="og:image"]'
    ];
    for (const sel of tags) {
      const c = $(sel).attr('content');
      const u = safeUrl(c);
      if (u) return u;
    }
    const inPage = $('img[src]').first().attr('src');
    return safeUrl(inPage);
  } catch { return null; }
}

/**
 * Best-effort image for an RSS item.
 */
module.exports = async function getImage(item) {
  let img = fromMedia(item);
  if (!img) img = fromHtml(item['content:encoded'] || item.content || item.summary);
  if (!img) img = await fromPage(item.link);
  return img || null;
};
