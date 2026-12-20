import { Router } from 'express';
import User from '../models/User.js';
import Wallet from '../models/Wallet.js';
import Transaction from '../models/Transaction.js';
import { protect, signToken } from '../middleware/auth.js';
import { httpError } from '../middleware/errors.js';
import { WELCOME_BONUS } from '../money.js';

const router = Router();

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, handle, password, pin } = req.body;
    if (!/^\d{4}$/.test(String(pin ?? ''))) throw httpError(400, 'PIN must be exactly 4 digits');

    const user = await User.create({ name, email, handle, password, pin: String(pin) });
    try {
      await Wallet.create({ user: user._id, balance: WELCOME_BONUS });
      await Transaction.create({
        type: 'topup', to: user._id, initiatedBy: user._id, amount: WELCOME_BONUS,
        note: 'Welcome bonus 🎉', status: 'success', requestId: 'welcome',
      });
    } catch (err) {
      await Promise.all([User.deleteOne({ _id: user._id }), Wallet.deleteOne({ user: user._id })]);
      throw err;
    }
    res.status(201).json({ token: signToken(user), user });
  } catch (err) {
    next(err);
  }
});

// Log in with email or PayNest ID
router.post('/login', async (req, res, next) => {
  try {
    const { login, password } = req.body;
    if (!login || !password) throw httpError(400, 'Email/PayNest ID and password are required');
    const value = String(login).toLowerCase().trim();
    const user = await User.findOne(value.includes('@') ? { email: value } : { handle: value }).select('+password');
    if (!user || !(await user.checkPassword(password))) throw httpError(401, 'Wrong login or password');
    res.json({ token: signToken(user), user });
  } catch (err) {
    next(err);
  }
});

router.get('/me', protect, (req, res) => res.json({ user: req.user }));

export default router;
