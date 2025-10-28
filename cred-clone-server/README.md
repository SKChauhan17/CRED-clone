# CRED Clone - Backend Server

Node.js/Express backend server for CRED Clone application.

## 🚀 Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Setup environment**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your MongoDB URI and JWT secret

3. **Seed sample data (optional)**
   ```bash
   node seedRewards.js
   ```

4. **Start server**
   ```bash
   node index.js
   ```

## 📦 Dependencies

- express - Web framework
- mongoose - MongoDB ODM
- jsonwebtoken - JWT authentication
- bcrypt - Password hashing
- cors - Cross-origin resource sharing
- dotenv - Environment variables

## 🔐 Environment Variables

Required in `.env`:
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT signing

## 📝 API Routes

All routes documented in main README.md

## 🗄️ Database Models

- **User** - username, email, password, rewardPoints
- **Card** - cardName, lastFourDigits, amountDue, dueDate, userId
- **PaymentHistory** - userId, cardId, cardName, lastFourDigits, amountPaid, paymentDate
- **Reward** - name, description, cost, iconUrl
