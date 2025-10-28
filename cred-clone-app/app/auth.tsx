import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet, Alert } from 'react-native';
import axios, { isAxiosError } from 'axios';
import { useAuth } from '@/context/AuthContext';
import { API_URL } from '@/config/api';
// -----------------------------------------------------------------


export default function AuthScreen() {
  const { login } = useAuth();  // Get the login function from auth context
  const [mode, setMode] = useState('welcome'); 
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // --- Form Handlers ---

  const onLoginPressed = async () => {
    // Validation
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }
    if (!password.trim()) {
      Alert.alert('Error', 'Please enter your password');
      return;
    }

    setIsLoading(true);
    console.log('Starting login...', { email });
    
    try {
      console.log('Sending request to:', `${API_URL}/login`);
      
      // 1. Send the request to the /login endpoint
      const response = await axios.post(`${API_URL}/login`, {
        email: email,
        password: password,
      });

      console.log('Response received:', response.status);

      // 2. If successful, we get a token back
      const token = response.data.token;
      console.log('Login successful! Token:', token);
      
      // 3. Save the token using our auth context
      await login(token);
      
      // Navigation will happen automatically in _layout.tsx
      console.log('Token saved, waiting for navigation...');
      
    } catch (error: any) {
      // 4. If it fails, show the error message from the server
      console.error('Login error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      let message = 'Login failed. Please try again.';
      if (isAxiosError(error)) {
        if (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK') {
          message = 'Cannot connect to server. Please check if the server is running.';
        } else {
          message = error.response?.data?.message || 'Login failed from server.';
        }
      }
      Alert.alert('Login Failed', message);
    } finally {
      setIsLoading(false);
    }
  };

  const onSignUpPressed = async () => {
    setIsLoading(true);
    console.log("Sign Up Button Pressed! Starting API call...");
    try {
      // 1. Send the request to the /signup endpoint
      const response = await axios.post(`${API_URL}/signup`, {
        username: username,
        email: email,
        password: password,
      });

      // 2. If successful, show a success message
      Alert.alert('Success!', response.data.message);
      
      // Go to the login screen so they can log in
      setMode('login');

    } catch (error) {
      // 3. If it fails, show the error message from the server
      let message = 'Signup failed. Please try again.';
      if (isAxiosError(error)) {
        message = error.response?.data?.message || 'Signup failed from server.';
        console.error(error.response?.data);
      } else {
        console.error(error);
      }
      Alert.alert('Signup Failed', message);
    } finally {
      setIsLoading(false);
    }
  };

  // --- Helper to clear forms and go back ---
  const onBack = () => {
    setUsername('');
    setEmail('');
    setPassword('');
    setMode('welcome'); 
  };


  // --- 1. RENDER LOGIN FORM ---
  if (mode === 'login') {
    return (
      <View style={styles.container}>
        <View style={styles.dialogBox}>
          <Text style={styles.title}>Log In</Text>
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <Pressable style={styles.button} onPress={onLoginPressed} disabled={isLoading}>
            <Text style={styles.buttonText}>
              {isLoading ? 'Logging in...' : 'Log In'}
            </Text>
          </Pressable>
          <Pressable style={styles.backButton} onPress={onBack}>
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // --- 2. RENDER SIGNUP FORM ---
  if (mode === 'signup') {
    return (
      <View style={styles.container}>
        <View style={styles.dialogBox}>
          <Text style={styles.title}>Create Account</Text>
          <TextInput
            style={styles.input}
            placeholder="Username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <Pressable style={styles.button} onPress={onSignUpPressed} disabled={isLoading}>
            <Text style={styles.buttonText}>
              {isLoading ? 'Signing up...' : 'Sign Up'}
            </Text>
          </Pressable>
          <Pressable style={styles.backButton} onPress={onBack}>
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // --- 3. RENDER WELCOME SCREEN (DEFAULT) ---
  return (
    <View style={styles.container}>
      <View style={styles.dialogBox}>
        <Text style={styles.title}>Welcome!</Text>
        <Text style={styles.subtitle}>
          How would you like to get started?
        </Text>

        <Pressable 
          style={styles.button} 
          onPress={() => setMode('login')}
        >
          <Text style={styles.buttonText}>Log In</Text>
        </Pressable>

        <Pressable 
          style={[styles.button, styles.signupButton]} 
          onPress={() => setMode('signup')}
        >
          <Text style={[styles.buttonText, styles.signupButtonText]}>Sign Up</Text>
        </Pressable>
      </View>
    </View>
  );
}

// --- ALL STYLES (Same as before) ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f4f7', 
  },
  dialogBox: {
    width: '85%',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 25,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 25,
  },
  input: {
    width: '100%',
    height: 50,
    backgroundColor: '#FAFAFA',
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  button: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#007AFF',
    marginTop: 10,
    marginBottom: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  signupButton: {
    backgroundColor: '#E9EFFF',
  },
  signupButtonText: {
    color: '#007AFF',
  },
  backButton: {
    width: '100%',
    paddingVertical: 15,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '500',
  },
});