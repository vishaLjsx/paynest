import { Router } from 'express';
import User from '../models/User.js';
import Transaction from '../models/Transaction.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const contact = (u) => ({ id: u._id, name: u.name, handle: u.handle });

// GET /api/users/search?q=rah  -> people to pay
router.get('/search', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim().toLowerCase();
    if (q.length < 2) return res.json([]);
    const rx = new RegExp(`^${escape(q)}`, 'i');
    const users = await User.find({ _id: { $ne: req.user._id }, $or: [{ handle: rx }, { name: rx }, { email: q }] }).limit(8);
    res.json(users.map(contact));
  } catch (err) {
    next(err);
  }
});

// People you've paid or been paid by recently
router.get('/recent', async (req, res, next) => {
  try {
    const me = req.user._id;
    const txns = await Transaction.find({ type: 'transfer', status: 'success', $or: [{ from: me }, { to: me }] })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('from to', 'name handle');
    const seen = new Map();
    for (const t of txns) {
      const other = t.from._id.equals(me) ? t.to : t.from;
      if (!seen.has(String(other._id))) seen.set(String(other._id), contact(other));
      if (seen.size === 6) break;
    }
    res.json([...seen.values()]);
  } catch (err) {
    next(err);
  }
});

export default router;
