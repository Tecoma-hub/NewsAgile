// backend/models/Article.js
const mongoose = require('mongoose');

const ArticleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    snippet: { type: String, default: '' },
    url: { type: String, required: true, index: true },
    thumbnail: { type: String, default: '' },
    source: { type: String, default: '' },
    category: { type: String, default: 'world', index: true },
    locale: { type: String, default: 'global', index: true },
    publishedAt: { type: Date, index: true },
    summary: { type: String, default: '' },
    sentiment: { type: String, default: '' },
    urlHash: { type: String, index: true }, // for de-duplication
    views: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    trendingScore: { type: Number, default: 0 },
    lastSeenAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

// Compound index for fast queries by category, locale, and time
ArticleSchema.index({ category: 1, locale: 1, publishedAt: -1 });
ArticleSchema.index({ url: 1 }); // Ensure fast upserts

module.exports = mongoose.models.Article || mongoose.model('Article', ArticleSchema);