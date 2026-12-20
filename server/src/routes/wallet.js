import { Router } from 'express';
import Wallet from '../models/Wallet.js';
import Transaction, { CATEGORIES } from '../models/Transaction.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { httpError } from '../middleware/errors.js';
import { MAX_TOPUP, MAX_TRANSFER, toPaise } from '../money.js';

const router = Router();
router.use(protect);

const PIN_LIMIT = 3;
const PIN_LOCK_MINUTES = 5;

// Shape a transaction from the logged-in user's point of view
const view = (t, me) => {
  const direction = t.type === 'topup' ? 'in' : t.from?._id?.equals(me) ? 'out' : 'in';
  const other = direction === 'out' ? t.to : t.from;
  return {
    id: t._id,
    type: t.type,
    direction,
    amount: t.amount,
    note: t.note,
    category: t.category,
    status: t.status,
    createdAt: t.createdAt,
    counterparty: other ? { name: other.name, handle: other.handle } : { name: 'Added to wallet', handle: null },
  };
};

router.get('/categories', (req, res) => res.json(CATEGORIES));

// Balance + this month's summary
router.get('/', async (req, res, next) => {
  try {
    const me = req.user._id;
    const wallet = await Wallet.findOne({ user: me });
    if (!wallet) throw httpError(404, 'Wallet not found');

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const [sent, received, byCategory] = await Promise.all([
      Transaction.aggregate([{ $match: { from: me, status: 'success', createdAt: { $gte: monthStart } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Transaction.aggregate([{ $match: { to: me, type: 'transfer', status: 'success', createdAt: { $gte: monthStart } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Transaction.aggregate([
        { $match: { from: me, status: 'success', createdAt: { $gte: monthStart } } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } },
      ]),
    ]);

    res.json({
      balance: wallet.balance,
      month: {
        sent: sent[0]?.total || 0,
        received: received[0]?.total || 0,
        byCategory: byCategory.map((c) => ({ category: c._id, total: c.total })),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/wallet/transactions?filter=all|sent|received|topup&q=&page=1
router.get('/transactions', async (req, res, next) => {
  try {
    const me = req.user._id;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 20);
    const filters = {
      sent: { from: me, type: 'transfer' },
      received: { to: me, type: 'transfer' },
      topup: { to: me, type: 'topup' },
    };
    const query = { status: 'success', ...(filters[req.query.filter] || { $or: [{ from: me }, { to: me }] }) };

    if (req.query.q) {
      const rx = new RegExp(String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const people = await User.find({ $or: [{ name: rx }, { handle: rx }] }).select('_id');
      const ids = people.map((p) => p._id);
      query.$and = [{ $or: [{ note: rx }, { from: { $in: ids } }, { to: { $in: ids } }] }];
    }

    const [items, total] = await Promise.all([
      Transaction.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate('from to', 'name handle'),
      Transaction.countDocuments(query),
    ]);
    res.json({ items: items.map((t) => view(t, me)), page, pages: Math.max(1, Math.ceil(total / limit)), total });
  } catch (err) {
    next(err);
  }
});

async function verifyPin(userId, pin) {
  const user = await User.findById(userId).select('+pin +failedPinAttempts +pinLockedUntil');
  if (user.pinLockedUntil && user.pinLockedUntil > new Date()) {
    const mins = Math.ceil((user.pinLockedUntil - new Date()) / 60000);
    throw httpError(423, `Too many wrong PINs. Try again in ${mins} min`);
  }
  if (!(await user.checkPin(pin ?? ''))) {
    user.failedPinAttempts += 1;
    const left = PIN_LIMIT - user.failedPinAttempts;
    if (left <= 0) {
      user.failedPinAttempts = 0;
      user.pinLockedUntil = new Date(Date.now() + PIN_LOCK_MINUTES * 60000);
    }
    await user.save();
    throw httpError(401, left > 0 ? `Wrong PIN, ${left} attempt${left === 1 ? '' : 's'} left` : `Wrong PIN. Payments locked for ${PIN_LOCK_MINUTES} min`);
  }
  if (user.failedPinAttempts) {
    user.failedPinAttempts = 0;
    await user.save();
  }
}

// Send money to another user
router.post('/transfer', async (req, res, next) => {
  try {
    const me = req.user._id;
    const { to, amount, note = '', category = 'Other', pin, requestId } = req.body;
    if (!requestId) throw httpError(400, 'requestId is required');

    // Same request sent twice (double click / retry) -> return the original result
    const existing = await Transaction.findOne({ initiatedBy: me, requestId }).populate('from to', 'name handle');
    if (existing) {
      if (existing.status !== 'success') throw httpError(409, 'This payment did not go through, please try again');
      return res.json(view(existing, me));
    }

    const paise = toPaise(amount, MAX_TRANSFER);
    const handle = String(to || '').toLowerCase().trim();
    const recipient = await User.findOne(handle.includes('@') ? { email: handle } : { handle });
    if (!recipient) throw httpError(404, 'No PayNest user with that ID');
    if (recipient._id.equals(me)) throw httpError(400, "You can't send money to yourself");

    await verifyPin(me, pin);

    // 1. Record the payment as pending (the unique index stops a racing duplicate)
    const txn = await Transaction.create({
      type: 'transfer', from: me, to: recipient._id, initiatedBy: me, amount: paise, note, category, requestId,
    });

    // 2. Debit only if the balance is enough - a single atomic update, so it can't go negative
    const debited = await Wallet.findOneAndUpdate({ user: me, balance: { $gte: paise } }, { $inc: { balance: -paise } });
    if (!debited) {
      txn.status = 'failed';
      await txn.save();
      throw httpError(400, 'Insufficient balance');
    }

    // 3. Credit the recipient, refunding the sender if that fails
    try {
      const credited = await Wallet.updateOne({ user: recipient._id }, { $inc: { balance: paise } });
      if (!credited.modifiedCount) throw new Error('Recipient wallet missing');
    } catch (err) {
      await Wallet.updateOne({ user: me }, { $inc: { balance: paise } });
      txn.status = 'failed';
      await txn.save();
      throw httpError(500, 'Payment failed, your money was refunded');
    }

    txn.status = 'success';
    await txn.save();
    await txn.populate('from to', 'name handle');
    res.status(201).json(view(txn, me));
  } catch (err) {
    next(err);
  }
});

// Add demo money to your own wallet
router.post('/topup', async (req, res, next) => {
  try {
    const me = req.user._id;
    const { amount, requestId } = req.body;
    if (!requestId) throw httpError(400, 'requestId is required');
    const existing = await Transaction.findOne({ initiatedBy: me, requestId });
    if (existing) return res.json(view(existing, me));

    const paise = toPaise(amount, MAX_TOPUP);
    const txn = await Transaction.create({ type: 'topup', to: me, initiatedBy: me, amount: paise, note: 'Added to wallet', requestId });
    await Wallet.updateOne({ user: me }, { $inc: { balance: paise } });
    txn.status = 'success';
    await txn.save();
    res.status(201).json(view(txn, me));
  } catch (err) {
    next(err);
  }
});

export default router;
