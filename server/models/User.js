const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['student', 'volunteer'], required: true },
  available: { type: Boolean, default: false },
  specialty: { type: String, default: 'Scholarships & Govt Forms' },
  photoUrl: { type: String, default: '' },
  bio: { type: String, default: '' },
  upiId: { type: String, default: '' },
  qrCodeUrl: { type: String, default: '' },
  rating: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  availableSlots: { type: [String], default: ['10:00 AM - 11:00 AM', '4:00 PM - 5:00 PM'] },
  fee: { type: Number, default: 49 },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);