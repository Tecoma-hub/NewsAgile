// backend/utils/fetchRssWithCharset.js
const Parser = require('rss-parser');
const iconv = require('iconv-lite');

/**
 * fetchRssWithCharset
 * Fetches an RSS feed and handles non-UTF-8 encodings (e.g., ISO-8859-1, windows-1252)
 * Falls back to standard parsing if needed.
 *
 * @param {string} url - The RSS feed URL
 * @returns {Promise<Object>} Parsed RSS feed
 */
module.exports = async function fetchRssWithCharset(url) {
  const parser = new Parser({
    timeout: 15000,
    headers: {
      'User-Agent': 'NewsAgileBot/1.0 (newsagile@example.com)',
      'Accept': 'application/rss+xml, application/atom+xml, text/xml'
    },
    customFields: {
      item: [
        'content:encoded',
        'summary',
        'media:content',
        'media:thumbnail',
        'enclosure'
      ]
    }
  });

  try {
    // Fetch raw response
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'NewsAgileBot/1.0',
        'Accept': 'application/rss+xml, text/xml'
      },
      timeout: 15000
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ${res.statusText}`);
    }

    // Detect charset from Content-Type header
    const contentType = res.headers.get('content-type') || '';
    let detectedCharset = 'utf-8';

    if (contentType) {
      const charsetMatch = contentType.toLowerCase().match(/charset=([\w-]+)/);
      if (charsetMatch) {
        detectedCharset = charsetMatch[1].replace(/['"]/g, '').trim();
      }
    }

    // Read as buffer for encoding conversion
    const buffer = await res.buffer();

    // Decode using iconv-lite (handles windows-1252, iso-8859-1, etc.)
    let decodedText;
    try {
      decodedText = iconv.decode(buffer, detectedCharset);
    } catch (decodeErr) {
      console.warn(`[fetchRss] decode failed for ${url} (charset: ${detectedCharset}), falling back to utf-8`);
      try {
        decodedText = iconv.decode(buffer, 'utf-8');
      } catch {
        decodedText = buffer.toString('utf-8'); // Final fallback
      }
    }

    // Parse the decoded XML
    const feed = await parser.parseString(decodedText);
    return feed;

  } catch (e) {
    console.error(`[fetchRssWithCharset] Failed to fetch or parse ${url}:`, e.message);
    throw e;
  }
};