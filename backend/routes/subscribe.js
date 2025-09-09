const express = require('express');
const router = express.Router();
const Subscriber = require('../models/Subscriber');

router.post('/', async (req, res) => {
  try {
    const { email, locales = ['global'], categories = ['world'] } = req.body || {};
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ ok:false, error:'Invalid email' });
    }
    await Subscriber.updateOne(
      { email: email.toLowerCase() },
      { $setOnInsert: { email: email.toLowerCase(), locales, categories } },
      { upsert: true }
    );
    return res.json({ ok:true });
  } catch (e) {
    if (e.code === 11000) return res.json({ ok:true }); // already subscribed
    console.error('[subscribe] failed:', e);
    return res.status(500).json({ ok:false, error:'Server error' });
  }
});

module.exports = router;
