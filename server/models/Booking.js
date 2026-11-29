const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  volunteerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  service: { type: String, default: 'General Form Help' },
  slot: { type: String, required: true },
  amount: { type: Number, default: 49 },
  paymentStatus: { type: String, enum: ['pending', 'paid'], default: 'paid' },
  paymentId: { type: String, default: '' },
  rating: { type: Number, default: 4.8 },
  ratingCount: { type: Number, default: 12 },
  status: {
    type: String,
    enum: ['processing', 'accepted', 'completed', 'cancelled'],
    default: 'processing',
  },
  sessionId: { type: String, default: '' },
  messages: [
    {
      senderRole: { type: String, enum: ['student', 'volunteer'] },
      senderName: String,
      text: String,
      createdAt: { type: Date, default: Date.now },
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Booking', bookingSchema);