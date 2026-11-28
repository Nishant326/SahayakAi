const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  volunteerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  service: { type: String, default: 'General Form' },
  status: { type: String, enum: ['waiting', 'active', 'ended'], default: 'waiting' },
  createdAt: { type: Date, default: Date.now },
  endedAt: { type: Date },
});

module.exports = mongoose.model('Session', sessionSchema);