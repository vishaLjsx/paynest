import mongoose from 'mongoose';

// Money is stored as whole paise (integers) to avoid floating point errors: ₹12.50 = 1250
const walletSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    balance: { type: Number, required: true, min: 0, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Wallet', walletSchema);
