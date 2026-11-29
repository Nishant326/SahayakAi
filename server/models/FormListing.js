const mongoose = require('mongoose');

const formListingSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['govt-exam', 'admission', 'scholarship', 'certificate'],
    required: true,
  },
  department: { type: String, required: true },
  eligibility: { type: String, default: 'Check official notification' },
  lastDate: { type: String, default: 'Check official portal' },
  officialUrl: { type: String, required: true },
  isNew: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('FormListing', formListingSchema);