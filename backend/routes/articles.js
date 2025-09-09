const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Article = require('../models/Article');

// ---- helpers
const aliasCategory = (k = '') => {
  const key = String(k).toLowerCase();
  const map = {
    tech: 'technology',
    technologies: 'technology',
    biz: 'business',
    sport: 'sports',
    sports: 'sports',
    world: 'world',
    entertainment: 'entertainment',
    science: 'science',
    business: 'business',
    transfers: 'transfers',
  };
  return map[key] || key;
};
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rxEqI = (val) => ({ $regex: `^${esc(val)}$`, $options: 'i' });

// accept ISO2 + name synonyms
const localeAliases = (raw = '') => {
  const v = String(raw).toLowerCase().trim();
  if (!v || v === 'global') return [];
  const dict = {
    // core
    ng: ['ng', 'nigeria'],
    gh: ['gh', 'ghana'],
    ca: ['ca', 'canada'],
    us: ['us', 'usa', 'united states', 'america'],
    uk: ['uk', 'gb', 'great britain', 'united kingdom', 'england'],
    au: ['au', 'australia'],
    in: ['in', 'india'],
    tr: ['tr', 'turkey', 'türkiye'],
  };
  // if a name comes in, find its iso too
  const hit = Object.entries(dict).find(([, arr]) => arr.includes(v));
  return hit ? hit[1] : [v];
};

// ---- list
router.get('/', async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page  || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '20', 10)));
    const category = aliasCategory(req.query.category || '');
    const locale   = String(req.query.locale || '').toLowerCase();
    const q        = (req.query.q || '').trim();

    const filter = {};
    if (category) filter.category = rxEqI(category);

    // 'global' means all locales. otherwise accept synonyms.
    if (locale && locale !== 'global') {
      const al = localeAliases(locale);
      if (al.length === 1) {
        filter.locale = rxEqI(al[0]);
      } else if (al.length > 1) {
        filter.$or = al.map((v) => ({ locale: rxEqI(v) }));
      }
    }

    if (q) filter.$text = { $search: q };

    const docs = await Article.find(filter)
      .sort({ publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.json(docs);
  } catch (err) {
    console.error('List error', err);
    res.status(500).json({ error: 'Failed to fetch' });
  }
});

// ---- trending (24h by views -> latest fallback)
router.get('/trending', async (req, res) => {
  try {
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit || '8', 10)));
    const category = aliasCategory(req.query.category || '');
    const locale   = String(req.query.locale || '').toLowerCase();

    const base = { publishedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } };
    if (category) base.category = rxEqI(category);

    if (locale && locale !== 'global') {
      const al = localeAliases(locale);
      if (al.length === 1) base.locale = rxEqI(al[0]);
      else if (al.length > 1) base.$or = al.map((v) => ({ locale: rxEqI(v) }));
    }

    let docs = await Article.find(base)
      .sort({ views: -1, publishedAt: -1 })
      .limit(limit)
      .lean();

    if (!docs.length) {
      const fb = {};
      if (category) fb.category = rxEqI(category);
      if (locale && locale !== 'global') {
        const al = localeAliases(locale);
        if (al.length === 1) fb.locale = rxEqI(al[0]);
        else if (al.length > 1) fb.$or = al.map((v) => ({ locale: rxEqI(v) }));
      }
      docs = await Article.find(fb).sort({ publishedAt: -1 }).limit(limit).lean();
    }

    res.json(docs);
  } catch (err) {
    console.error('Trending error', err);
    res.status(500).json({ error: 'Failed to fetch trending' });
  }
});

// ---- increment views (never block UI)
router.post('/:id/view', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.json({ ok: true, skipped: true });
    }
    await Article.updateOne({ _id: id }, { $inc: { views: 1 } }).exec();
    res.json({ ok: true });
  } catch (err) {
    console.error('View increment error', err);
    res.status(200).json({ ok: true, skipped: true });
  }
});

// ---- debug
router.get('/_debug/stats', async (_req, res) => {
  try {
    const byCat = await Article.aggregate([{ $group: { _id: '$category', c: { $sum: 1 } } }]);
    const byLoc = await Article.aggregate([{ $group: { _id: '$locale', c: { $sum: 1 } } }]);
    const latest = await Article.find({}).sort({ publishedAt: -1 }).limit(5).lean();
    res.json({ byCat, byLoc, latest });
  } catch (e) {
    res.json({ error: e.message });
  }
});

module.exports = router;
