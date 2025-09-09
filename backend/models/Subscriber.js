const mongoose = require('mongoose');

const SubscriberSchema = new mongoose.Schema({
  email: { type: String, required: true, index: true, unique: true },
  locales: { type: [String], default: [] },       // e.g. ['global','uk','ng']
  categories: { type: [String], default: [] },    // e.g. ['world','sports']
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Subscriber', SubscriberSchema);
