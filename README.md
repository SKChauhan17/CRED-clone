# CRED Clone - Full Stack App

A full-stack mobile application clone of CRED (Credit Card Bill Payment App) built with React Native (Expo) and Node.js.

## 📱 Features

### User Features
- **Authentication** - Secure login/signup with JWT tokens
- **Card Management** - Add, edit, and delete credit cards
- **Bill Payments** - Pay credit card bills and earn reward points
- **Payment History** - Track all your past payments
- **Rewards System** - Redeem reward points for vouchers and subscriptions
- **Real-time Updates** - Automatic UI updates across all screens

### Technical Features
- Secure token storage using Expo SecureStore
- Protected API routes with JWT middleware
- MongoDB database with Mongoose ODM
- Beautiful dark theme UI
- Pull-to-refresh functionality
- Form validation on both frontend and backend

## 🏗️ Project Structure

```
cred-clone/
├── cred-clone-app/          # React Native Frontend (Expo)
└── cred-clone-server/       # Node.js Backend (Express)
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MongoDB Atlas account (or local MongoDB)
- Expo Go app on your phone (for testing)

### Backend Setup

1. **Navigate to server directory**
   ```bash
   cd cred-clone-server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your MongoDB URI and JWT secret:
   ```
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key
   ```

4. **Seed sample rewards (optional)**
   ```bash
   node seedRewards.js
   ```

5. **Start the server**
   ```bash
   node index.js
   ```
   Server will run on `http://localhost:3000`

### Frontend Setup

1. **Navigate to app directory**
   ```bash
   cd cred-clone-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup API configuration**
   ```bash
   cp config/api.example.ts config/api.ts
   ```
   
   Edit `config/api.ts` and update with your local IP:
   ```typescript
   export const API_URL = 'http://YOUR_LOCAL_IP:3000';
   ```
   
   To find your IP:
   - Windows: Run `ipconfig` → Look for IPv4 Address
   - Mac/Linux: Run `ifconfig` or `ip addr`

4. **Start Expo**
   ```bash
   npx expo start
   ```

5. **Run on device**
   - Scan QR code with Expo Go app (Android)
   - Scan QR code with Camera app (iOS)

## 📦 Tech Stack

### Frontend
- React Native 0.81.5
- Expo SDK 54
- TypeScript
- Expo Router (file-based routing)
- Axios (HTTP client)
- Expo SecureStore (secure token storage)

### Backend
- Node.js
- Express 5.1.0
- MongoDB with Mongoose 8.19.2
- JWT Authentication
- bcrypt (password hashing)

## 🔐 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Secure token storage on mobile
- Protected API routes
- Input validation
- CORS enabled

## 📸 Screenshots

(Add your app screenshots here)

## 🎯 Reward System

- Earn **1 reward point per ₹100** paid on bills
- Redeem points for:
  - Amazon & Flipkart vouchers
  - Netflix & Spotify subscriptions
  - Swiggy, Zomato, Uber credits
  - And more!

## 📝 API Endpoints

### Authentication
- `POST /signup` - Create new user
- `POST /login` - Login user

### User
- `GET /api/me` - Get current user profile

### Cards
- `POST /api/cards` - Add new card
- `GET /api/cards` - Get all user cards
- `PUT /api/cards/:id` - Update card
- `DELETE /api/cards/:id` - Delete card
- `PUT /api/cards/:id/pay` - Pay card bill

### Rewards
- `GET /api/rewards` - Get all rewards
- `POST /api/rewards/redeem` - Redeem a reward

### History
- `GET /api/history` - Get payment history

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is created for educational purposes.

## 👨‍💻 Author

Saksham

## 🙏 Acknowledgments

- Inspired by CRED app
- Built as a learning project
