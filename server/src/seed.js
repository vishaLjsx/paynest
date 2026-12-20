// Fills the database with demo users and some payment history.
// Usage: npm run seed   (WARNING: clears existing users, wallets and transactions)
import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Wallet from './models/Wallet.js';
import Transaction from './models/Transaction.js';

const people = [
  { name: 'Aarav Sharma', handle: 'aarav', balance: 5200_00 },
  { name: 'Diya Patel', handle: 'diya', balance: 3100_00 },
  { name: 'Kabir Khan', handle: 'kabir', balance: 870_00 },
  { name: 'Meera Joshi', handle: 'meera', balance: 12450_00 },
];

const history = [
  ['diya', 'aarav', 450_00, 'Pizza night 🍕', 'Food', 6],
  ['aarav', 'kabir', 1200_00, 'Cab share to airport', 'Travel', 5],
  ['aarav', 'meera', 8000_00, 'December rent', 'Rent', 4],
  ['meera', 'aarav', 300_00, 'Movie tickets', 'Friends', 3],
  ['aarav', 'diya', 649_00, 'Electricity bill split', 'Bills', 2],
  ['kabir', 'aarav', 150_00, 'Chai & samosa', 'Food', 1],
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Wallet.deleteMany(), Transaction.deleteMany()]);

  const ids = {};
  for (const p of people) {
    const user = await User.create({ name: p.name, email: `${p.handle}@paynest.dev`, handle: p.handle, password: 'password123', pin: '1234' });
    await Wallet.create({ user: user._id, balance: p.balance });
    ids[p.handle] = user._id;
  }
  for (const [i, [from, to, amount, note, category, daysAgo]] of history.entries()) {
    const createdAt = new Date(Date.now() - daysAgo * 86400000);
    await Transaction.create({
      type: 'transfer', from: ids[from], to: ids[to], initiatedBy: ids[from], amount, note, category,
      status: 'success', requestId: `seed-${i}`, createdAt, updatedAt: createdAt,
    });
  }

  console.log('Seeded! Log in as aarav@paynest.dev (or diya / kabir / meera) with password123, PIN 1234');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
