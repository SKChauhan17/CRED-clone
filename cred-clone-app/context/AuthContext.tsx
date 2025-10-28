import React, { createContext, useState, useContext, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';

// Define the shape of our context
interface AuthContextType {
  token: string | null;
  isLoading: boolean;
  userPoints: number;
  login: (token: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserPoints: (points: number) => void;
}

// Create the context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Key for storing the token in SecureStore
const TOKEN_KEY = 'userToken';

// Provider component that wraps our app
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userPoints, setUserPoints] = useState<number>(0);

  // On app startup, check if there's a saved token
  useEffect(() => {
    loadToken();
  }, []);

  const loadToken = async () => {
    try {
      const savedToken = await SecureStore.getItemAsync(TOKEN_KEY);
      if (savedToken) {
        setToken(savedToken);
      }
    } catch (error) {
      console.error('Error loading token:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Login function: saves token to SecureStore and state
  const login = async (newToken: string) => {
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, newToken);
      setToken(newToken);
    } catch (error) {
      console.error('Error saving token:', error);
      throw error;
    }
  };

  // Logout function: removes token from SecureStore and state
  const logout = async () => {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      setToken(null);
      setUserPoints(0); // Reset points on logout
    } catch (error) {
      console.error('Error removing token:', error);
      throw error;
    }
  };

  // Update user points
  const updateUserPoints = (points: number) => {
    setUserPoints(points);
  };

  return (
    <AuthContext.Provider value={{ token, isLoading, userPoints, login, logout, updateUserPoints }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to use the auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
