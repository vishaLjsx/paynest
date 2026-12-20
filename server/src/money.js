import { httpError } from './middleware/errors.js';

export const MAX_TRANSFER = 100000 * 100; // ₹1,00,000 per payment
export const MAX_TOPUP = 10000 * 100; // ₹10,000 per demo top-up
export const WELCOME_BONUS = 1000 * 100; // ₹1,000 demo money on sign-up

// "250.5" or 250.5 -> 25050 paise. Rejects more than 2 decimals, zero and negatives.
export function toPaise(value, max) {
  const str = String(value ?? '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(str)) throw httpError(400, 'Enter a valid amount (max 2 decimals)');
  const [rupees, frac = ''] = str.split('.');
  const paise = Number(rupees) * 100 + Number(frac.padEnd(2, '0'));
  if (paise <= 0) throw httpError(400, 'Amount must be more than ₹0');
  if (max && paise > max) throw httpError(400, `Maximum is ₹${(max / 100).toLocaleString('en-IN')}`);
  return paise;
}
