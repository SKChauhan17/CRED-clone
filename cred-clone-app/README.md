# CRED Clone - Mobile App

React Native (Expo) mobile application for CRED Clone.

## 🚀 Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Setup API configuration**
   ```bash
   cp config/api.example.ts config/api.ts
   ```
   Edit `config/api.ts` with your local IP address

3. **Start Expo**
   ```bash
   npx expo start
   ```

4. **Run on device**
   - Scan QR code with Expo Go app

## 📱 Screens

- **Auth** - Login/Signup
- **Home** - Dashboard with cards and user profile
- **Add Card** - Form to add new credit card
- **Edit Card** - Edit existing card details
- **History** - Payment history timeline
- **Rewards** - Browse and redeem rewards
- **Explore** - Additional features

## 🔧 Configuration

Update `config/api.ts` with your server IP address whenever your WiFi changes.

To find your IP:
- Windows: `ipconfig`
- Mac/Linux: `ifconfig` or `ip addr`

## 📦 Key Dependencies

- expo - React Native framework
- expo-router - File-based routing
- expo-secure-store - Secure token storage
- axios - HTTP client
- TypeScript - Type safety

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

