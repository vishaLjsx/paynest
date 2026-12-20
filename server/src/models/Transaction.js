import mongoose from 'mongoose';

export const CATEGORIES = ['Food', 'Shopping', 'Bills', 'Travel', 'Rent', 'Friends', 'Other'];

const transactionSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['transfer', 'topup'], required: true },
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // empty for top-ups
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 1 }, // paise
    note: { type: String, trim: true, maxlength: 100, default: '' },
    category: { type: String, enum: CATEGORIES, default: 'Other' },
    status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
    initiatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Random id the client sends with each payment, so a double-click can't send money twice
    requestId: { type: String, required: true },
  },
  { timestamps: true }
);

transactionSchema.index({ initiatedBy: 1, requestId: 1 }, { unique: true });
transactionSchema.index({ from: 1, createdAt: -1 });
transactionSchema.index({ to: 1, createdAt: -1 });

export default mongoose.model('Transaction', transactionSchema);
