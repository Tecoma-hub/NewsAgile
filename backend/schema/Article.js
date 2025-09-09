const mongoose = require('mongoose');

const ArticleSchema = new mongoose.Schema({
  title: String,
  link: { type: String, index: true },
  source: String,
  snippet: String,
  image: String,
  category: { type: String, index: true },
  locale: { type: String, index: true },
  publishedAt: { type: Date, index: true },
}, { timestamps: true });

ArticleSchema.index({ link: 1, category: 1, locale: 1 }, { unique: true });

module.exports = mongoose.models.Article || mongoose.model('Article', ArticleSchema);
