require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('./models/User'); 
const Card = require('./models/Card');
const PaymentHistory = require('./models/PaymentHistory');
const Reward = require('./models/Reward');
const cors = require('cors');
const authMiddleware = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json()); 

const PORT = 3000;
const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET;


mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected successfully.'))
  .catch(err => console.log('MongoDB connection error:', err));


app.post('/signup', (req, res) => {
  const { username, email, password } = req.body;

  
  bcrypt.hash(password, 10, (err, hash) => {
    if (err) {
      return res.status(500).send({ message: 'Error hashing password' });
    }

    
    const newUser = new User({
      username: username,
      email: email,
      password: hash
    });

    
    newUser.save()
      .then(() => {
        res.status(201).send({ message: 'Signup successful' });
      })
      .catch(err => {
        if (err.code === 11000) {
          return res.status(400).send({ message: 'Email or username already exists' });
        }
        res.status(500).send({ message: 'Error saving user', error: err });
      });
  });
});



app.post('/login', (req, res) => {
  const { email, password } = req.body;

  
  User.findOne({ email: email })
    .then(user => {
      if (!user) {
        return res.status(400).send({ message: 'Invalid email or password' });
      }

      
      bcrypt.compare(password, user.password, (err, result) => {
        if (err) {
          return res.status(500).send({ message: 'Internal server error' });
        }
        
        if (result) {
          
          const payload = { userId: user._id, email: user.email };
          
          const token = jwt.sign(
            payload,
            JWT_SECRET,
            { expiresIn: '1h' } 
          );

          
          res.status(200).send({ message: 'Login successful', token: token });
          
        } else {
          
          res.status(400).send({ message: 'Invalid email or password' });
        }
      });
    })
    .catch(err => {
      res.status(500).send({ message: 'Internal server error', error: err });
    });
});


// Protected route: Get current user's profile
app.get('/api/me', authMiddleware, (req, res) => {
  // The authMiddleware has already verified the token
  // and added req.userId to the request
  
  User.findById(req.userId)
    .select('-password') // Exclude the password hash from the response
    .then(user => {
      if (!user) {
        return res.status(404).send({ message: 'User not found' });
      }
      
      // Send back the user's data
      res.status(200).send({
        userId: user._id,
        username: user.username,
        email: user.email,
        rewardPoints: user.rewardPoints || 0
      });
    })
    .catch(err => {
      res.status(500).send({ message: 'Error fetching user data', error: err });
    });
});


// ===== CARD ROUTES =====

// Protected route: Add a new card
app.post('/api/cards', authMiddleware, (req, res) => {
  const { cardName, lastFourDigits, amountDue, dueDate } = req.body;
  
  // Validate input
  if (!cardName || !lastFourDigits || !dueDate) {
    return res.status(400).send({ message: 'Missing required fields' });
  }
  
  if (lastFourDigits.length !== 4) {
    return res.status(400).send({ message: 'Last four digits must be exactly 4 characters' });
  }
  
  // Create new card linked to the logged-in user
  const newCard = new Card({
    cardName: cardName,
    lastFourDigits: lastFourDigits,
    amountDue: amountDue || 0,
    dueDate: dueDate,
    userId: req.userId  // From the auth middleware
  });
  
  newCard.save()
    .then(card => {
      res.status(201).send({
        message: 'Card added successfully',
        card: {
          _id: card._id,
          cardName: card.cardName,
          lastFourDigits: card.lastFourDigits,
          amountDue: card.amountDue,
          dueDate: card.dueDate
        }
      });
    })
    .catch(err => {
      res.status(500).send({ message: 'Error saving card', error: err });
    });
});

// Protected route: Get all cards for the logged-in user
app.get('/api/cards', authMiddleware, (req, res) => {
  // Find all cards that belong to this user
  Card.find({ userId: req.userId })
    .sort({ createdAt: -1 }) // Sort by newest first
    .then(cards => {
      res.status(200).send({
        cards: cards.map(card => ({
          _id: card._id,
          cardName: card.cardName,
          lastFourDigits: card.lastFourDigits,
          amountDue: card.amountDue,
          dueDate: card.dueDate,
          createdAt: card.createdAt
        }))
      });
    })
    .catch(err => {
      res.status(500).send({ message: 'Error fetching cards', error: err });
    });
});

// Protected route: Edit/Update a card
app.put('/api/cards/:cardId', authMiddleware, (req, res) => {
  const { cardId } = req.params;
  const { cardName, lastFourDigits, amountDue, dueDate } = req.body;
  
  // Validation
  if (lastFourDigits && lastFourDigits.length !== 4) {
    return res.status(400).send({ message: 'Last four digits must be exactly 4 characters' });
  }
  
  // Find the card
  Card.findById(cardId)
    .then(card => {
      if (!card) {
        return res.status(404).send({ message: 'Card not found' });
      }
      
      // Security check: Make sure this card belongs to the logged-in user
      if (card.userId.toString() !== req.userId.toString()) {
        return res.status(403).send({ message: 'Unauthorized: This card does not belong to you' });
      }
      
      // Update the card fields if provided
      if (cardName !== undefined) card.cardName = cardName;
      if (lastFourDigits !== undefined) card.lastFourDigits = lastFourDigits;
      if (amountDue !== undefined) card.amountDue = amountDue;
      if (dueDate !== undefined) card.dueDate = dueDate;
      
      // Save the updated card
      card.save()
        .then(updatedCard => {
          res.status(200).send({
            message: 'Card updated successfully',
            card: {
              _id: updatedCard._id,
              cardName: updatedCard.cardName,
              lastFourDigits: updatedCard.lastFourDigits,
              amountDue: updatedCard.amountDue,
              dueDate: updatedCard.dueDate
            }
          });
        })
        .catch(err => {
          res.status(500).send({ message: 'Error updating card', error: err });
        });
    })
    .catch(err => {
      res.status(500).send({ message: 'Error finding card', error: err });
    });
});

// Protected route: Delete a card
app.delete('/api/cards/:cardId', authMiddleware, (req, res) => {
  const { cardId } = req.params;
  
  // Find the card first to verify ownership
  Card.findById(cardId)
    .then(card => {
      if (!card) {
        return res.status(404).send({ message: 'Card not found' });
      }
      
      // Security check: Make sure this card belongs to the logged-in user
      if (card.userId.toString() !== req.userId.toString()) {
        return res.status(403).send({ message: 'Unauthorized: This card does not belong to you' });
      }
      
      // Delete the card
      Card.findByIdAndDelete(cardId)
        .then(() => {
          res.status(200).send({
            message: 'Card deleted successfully',
            deletedCardId: cardId
          });
        })
        .catch(err => {
          res.status(500).send({ message: 'Error deleting card', error: err });
        });
    })
    .catch(err => {
      res.status(500).send({ message: 'Error finding card', error: err });
    });
});

// Protected route: Pay a card's bill
app.put('/api/cards/:cardId/pay', authMiddleware, async (req, res) => {
  const { cardId } = req.params;
  
  try {
    // First, find the card
    const card = await Card.findById(cardId);
    
    if (!card) {
      return res.status(404).send({ message: 'Card not found' });
    }
    
    // Security check: Make sure this card belongs to the logged-in user
    if (card.userId.toString() !== req.userId.toString()) {
      return res.status(403).send({ message: 'Unauthorized: This card does not belong to you' });
    }
    
    // Check if already paid
    if (card.amountDue === 0) {
      return res.status(400).send({ message: 'This bill is already paid' });
    }
    
    // Store the amount before setting to 0
    const amountPaid = card.amountDue;
    
    // Award reward points (1 point per ₹100 paid)
    const pointsEarned = Math.floor(amountPaid / 100);
    
    // Find the user and update their points
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).send({ message: 'User not found' });
    }
    
    user.rewardPoints = (user.rewardPoints || 0) + pointsEarned;
    await user.save();
    
    // "Process payment" - In a real app, this is where you'd call a payment gateway
    // For our clone, we'll just set the amount to 0
    card.amountDue = 0;
    
    // Save the updated card
    const updatedCard = await card.save();
    
    // Create payment history entry
    const newPayment = new PaymentHistory({
      userId: req.userId,
      cardId: card._id,
      cardName: card.cardName,
      lastFourDigits: card.lastFourDigits,
      amountPaid: amountPaid
    });
    
    await newPayment.save();
    
    res.status(200).send({
      message: 'Payment successful! Your bill has been paid.',
      pointsEarned: pointsEarned,
      newTotalPoints: user.rewardPoints,
      card: {
        _id: updatedCard._id,
        cardName: updatedCard.cardName,
        lastFourDigits: updatedCard.lastFourDigits,
        amountDue: updatedCard.amountDue,
        dueDate: updatedCard.dueDate
      }
    });
  } catch (err) {
    res.status(500).send({ message: 'Error processing payment', error: err });
  }
});

// ===== PAYMENT HISTORY ROUTES =====

// Protected route: Get payment history for the logged-in user
app.get('/api/history', authMiddleware, async (req, res) => {
  try {
    // Find all payment history entries for this user, sorted by newest first
    const history = await PaymentHistory.find({ userId: req.userId })
      .sort({ paymentDate: -1 });
    
    res.status(200).send(history);
  } catch (err) {
    res.status(500).send({ message: 'Error fetching payment history', error: err });
  }
});

// ===== REWARDS ROUTES =====

// Protected route: Get all rewards
app.get('/api/rewards', authMiddleware, async (req, res) => {
  try {
    // Find all rewards, sorted by cost (cheapest first)
    const rewards = await Reward.find().sort({ cost: 1 });
    
    res.status(200).send(rewards);
  } catch (err) {
    res.status(500).send({ message: 'Error fetching rewards', error: err });
  }
});

// Protected route: Redeem a reward
app.post('/api/rewards/redeem', authMiddleware, async (req, res) => {
  const { rewardId } = req.body;
  
  try {
    // Find the reward and the user
    const reward = await Reward.findById(rewardId);
    const user = await User.findById(req.userId);
    
    if (!reward) {
      return res.status(404).send({ message: 'Reward not found' });
    }
    
    if (!user) {
      return res.status(404).send({ message: 'User not found' });
    }
    
    // Check if user has enough points
    if (user.rewardPoints < reward.cost) {
      return res.status(400).send({ 
        message: 'Not enough points!',
        required: reward.cost,
        current: user.rewardPoints
      });
    }
    
    // Deduct the cost from user's points
    user.rewardPoints -= reward.cost;
    
    // Save the updated user
    await user.save();
    
    res.status(200).send({ 
      message: 'Reward redeemed successfully!',
      newTotalPoints: user.rewardPoints,
      rewardName: reward.name
    });
  } catch (err) {
    res.status(500).send({ message: 'Error redeeming reward', error: err });
  }
});


app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});