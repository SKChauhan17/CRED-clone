const mongoose = require('mongoose');

const rewardSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  cost: {
    type: Number,
    required: true
  },
  iconUrl: {
    type: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Reward', rewardSchema);
