const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add client name'],
    trim: true,
  },
  phone: {
    type: String,
    trim: true,
    default: '',
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    default: '',
  },
  platform: [{
    type: String,
    enum: ['Upwork', 'Fiverr', 'Freelancer', 'Toptal', 'Other'],
  }],
  scamScore: {
    type: Number,
    default: 0,
  },
  riskLevel: {
    type: String,
    enum: ['Safe', 'Medium', 'High'],
    default: 'Safe',
  },
  totalReports: {
    type: Number,
    default: 0,
  },
  averageRating: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// NO MIDDLEWARE - Completely remove any pre('save') functions

module.exports = mongoose.model('Client', clientSchema);