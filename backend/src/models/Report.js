const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true,
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  platform: {
    type: String,
    required: [true, 'Please specify platform'],
    enum: ['Upwork', 'Fiverr', 'Freelancer', 'Toptal', 'Other'],
  },
  description: {
    type: String,
    required: [true, 'Please provide description'],
    minlength: [10, 'Description must be at least 10 characters'],
    maxlength: [2000, 'Description cannot exceed 2000 characters'],
  },
  scamType: [{
    type: String,
    enum: [
      'Advance Payment',
      'Fake Payment Proof',
      'Identity Theft',
      'Scope Creep',
      'No Payment',
      'Chargeback Fraud',
      'Other'
    ],
  }],
  proofUrls: [{
    type: String,
  }],
  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected'],
    default: 'pending',
  },
  upvotes: {
    type: Number,
    default: 0,
  },
  downvotes: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Report', reportSchema);