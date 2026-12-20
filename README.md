# PayNest 💸

A full-stack digital wallet app built with the **MERN** stack (MongoDB, Express, React, Node.js).

Users get a wallet and a PayNest ID (like `aarav@paynest`). They can send money to each other with a 4-digit PIN, add demo money, tag payments by category, and see a monthly spending breakdown.

> ⚠️ Demo project: no real money or payment gateway is involved.

## Features

- **Accounts:** sign up with name, email, a unique PayNest ID and a payment PIN, then log in with email or PayNest ID (JWT auth)
- **Welcome bonus:** every new wallet starts with ₹1,000 demo money
- **Send money:** search people by name or ID, enter amount, note and category, then confirm with your PIN
- **Add money:** demo top-up, up to ₹10,000 at a time
- **Dashboard:** balance, money in and out this month, spending by category, and a "Pay again" list of recent contacts
- **History:** all, sent, received and added transactions, with search and pagination
- **Receipts:** confirmation screen with transaction ID

## How payments stay safe

This is the part worth reading if you're reviewing the code. All of it is in [`server/src/routes/wallet.js`](server/src/routes/wallet.js).

1. **No floating-point money.** Amounts are stored as whole **paise** (integers), so ₹250.50 is `25050`. Input with more than 2 decimals is rejected.
2. **No overdrafts, even under concurrency.** The debit is one atomic MongoDB update that only matches if the balance is high enough:
   ```js
   Wallet.findOneAndUpdate({ user: me, balance: { $gte: amount } }, { $inc: { balance: -amount } })
   ```
   Five simultaneous ₹300 payments from an ₹870 wallet result in exactly two successes.
3. **No double charges.** Each payment carries a client-generated `requestId`. A unique index on `(initiatedBy, requestId)` means a double-click or network retry returns the original payment instead of sending money twice.
4. **Refund on failure.** If crediting the recipient fails, the sender is refunded and the transaction is marked `failed`.
5. **PIN protection.** The PIN is hashed with bcrypt. After 3 wrong attempts, payments are locked for 5 minutes.

## Tech stack

| Layer    | Tech |
|----------|------|
| Frontend | React 19, Vite, React Router, Tailwind CSS v4 |
| Backend  | Node.js, Express 5, Mongoose |
| Database | MongoDB |
| Auth     | JSON Web Tokens, bcryptjs |

## Project structure

```
paynest/
├── server/
│   └── src/
│       ├── models/        User, Wallet, Transaction
│       ├── routes/        auth, wallet, users
│       ├── middleware/    auth, errors
│       ├── money.js       rupee <-> paise parsing and limits
│       ├── seed.js        demo users and history
│       └── index.js
└── client/
    └── src/
        ├── pages/         Landing, Login, Register, Dashboard, SendMoney, AddMoney, Transactions
        ├── components/    Navbar, Avatar, TxnRow, PinInput
        ├── context/       AuthContext
        └── api/           fetch wrapper
```

## Getting started

You need **Node.js 18+** and a MongoDB database. Use a local install or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

```bash
# 1. API
cd server
npm install
cp .env.example .env      # then edit MONGO_URI and JWT_SECRET
npm run seed              # optional: demo users + history
npm run dev               # http://localhost:5000

# 2. Frontend (in a second terminal)
cd client
npm install
npm run dev               # http://localhost:5173
```

### Demo accounts (after `npm run seed`)

| Login | Password | PIN |
|-------|----------|-----|
| `aarav` (or `aarav@paynest.dev`) | password123 | 1234 |
| `diya`, `kabir`, `meera` | password123 | 1234 |

## API overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Sign up (gets a wallet + ₹1,000) |
| POST | `/api/auth/login` | Log in with email or PayNest ID |
| GET  | `/api/auth/me` | Current user |
| GET  | `/api/wallet` | Balance + this month's summary |
| GET  | `/api/wallet/transactions?filter=&q=&page=` | History |
| POST | `/api/wallet/transfer` | Send money `{ to, amount, note, category, pin, requestId }` |
| POST | `/api/wallet/topup` | Add demo money `{ amount, requestId }` |
| GET  | `/api/wallet/categories` | Payment categories |
| GET  | `/api/users/search?q=` | Find people to pay |
| GET  | `/api/users/recent` | Recent contacts |

All routes except register and login need `Authorization: Bearer <token>`.

## Roadmap

- Request money and split bills between groups
- QR code for your PayNest ID
- Change or reset PIN
- MongoDB multi-document transactions on a replica set
- Monthly statements as PDF

## License

MIT
