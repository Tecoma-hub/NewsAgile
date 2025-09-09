// backend/routes/admin.js
const express = require('express');
const Source = require('../models/Source');
const router = express.Router();

// List sources
router.get('/sources', async (req, res) => {
  const sources = await Source.find();
  res.json(sources);
});

// Add/Edit source
router.post('/sources', async (req, res) => {
  const { id, feedUrl, category, locale, sourceName } = req.body;
  if (id) {
    await Source.findByIdAndUpdate(id, { feedUrl, category, locale, sourceName });
  } else {
    await Source.create({ feedUrl, category, locale, sourceName });
  }
  res.json({ success: true });
});

// Delete / toggle ban
router.post('/sources/:id/toggle-ban', async (req, res) => {
  const src = await Source.findById(req.params.id);
  src.banned = !src.banned;
  await src.save();
  res.json({ success: true, banned: src.banned });
});

module.exports = router;
