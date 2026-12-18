import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  password: { type: String, required: true, select: false },
  lodgeNumber: { type: String, required: true, trim: true, maxlength: 50 },
  role: { type: String, enum: ['user', 'admin'], default: 'user', required: true },
  refreshTokenHash: { type: String, select: false, default: undefined },
}, { timestamps: true });

userSchema.set('toJSON', {
  transform(_document, result) {
    delete result.password;
    delete result.refreshTokenHash;
    delete result.__v;
    return result;
  },
});

export default mongoose.model('User', userSchema);
