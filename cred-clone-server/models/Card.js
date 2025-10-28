const mongoose = require('mongoose');

const cardSchema = new mongoose.Schema({
  cardName: {
    type: String,
    required: true
  },
  lastFourDigits: {
    type: String,
    required: true,
    minlength: 4,
    maxlength: 4
  },
  amountDue: {
    type: Number,
    required: true,
    default: 0
  },
  dueDate: {
    type: String,
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true // Adds createdAt and updatedAt automatically
});

const Card = mongoose.model('Card', cardSchema);

module.exports = Card;
