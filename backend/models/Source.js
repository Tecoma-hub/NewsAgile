// backend/models/Source.js
const mongoose = require('mongoose');

const SourceSchema = new mongoose.Schema({
  feedUrl: String,
  category: String,
  locale: String,
  sourceName: String,
  banned: { type: Boolean, default: false },
});

module.exports = mongoose.model('Source', SourceSchema);
