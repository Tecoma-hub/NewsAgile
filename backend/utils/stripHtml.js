// tiny helper to convert any HTML-ish string to clean text
const cheerio = require('cheerio');

module.exports = function stripHtml(input) {
  if (!input) return '';
  try {
    const $ = cheerio.load(String(input));
    const txt = $.text().replace(/\s+/g, ' ').trim();
    return txt.length > 600 ? txt.slice(0, 597) + '…' : txt;
  } catch {
    const txt = String(input).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    return txt.length > 600 ? txt.slice(0, 597) + '…' : txt;
  }
};
