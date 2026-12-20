import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email is invalid'],
    },
    // Public payment ID people use to send you money, e.g. "rahul@paynest"
    handle: {
      type: String,
      required: [true, 'PayNest ID is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9._]{3,20}$/, 'PayNest ID must be 3-20 letters, numbers, dots or underscores'],
    },
    password: { type: String, required: true, minlength: [6, 'Password must be at least 6 characters'], select: false },
    pin: { type: String, required: [true, 'PIN is required'], select: false }, // 4-digit transaction PIN (hashed)
    failedPinAttempts: { type: Number, default: 0, select: false },
    pinLockedUntil: { type: Date, select: false },
  },
  { timestamps: true }
);

// PIN format (4 digits) is validated in the route before it gets here
userSchema.pre('save', async function hashSecrets() {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10);
  if (this.isModified('pin')) this.pin = await bcrypt.hash(this.pin, 10);
});

userSchema.methods.checkPassword = function checkPassword(plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.checkPin = function checkPin(plain) {
  return bcrypt.compare(String(plain), this.pin);
};

userSchema.methods.toJSON = function toJSON() {
  const { _id, name, email, handle } = this;
  return { id: _id, name, email, handle };
};

export default mongoose.model('User', userSchema);
