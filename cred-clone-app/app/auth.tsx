import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import axios, { isAxiosError } from 'axios';
import { useAuth } from '@/context/AuthContext';
import { API_URL } from '@/config/api';
import { CREDColors } from '@/constants/theme';
import GradientButton from '@/components/ui/GradientButton';
import CREDInput from '@/components/ui/CREDInput';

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
      <LinearGradient
        colors={[CREDColors.background, CREDColors.backgroundSecondary]}
        style={styles.container}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Animated.View entering={FadeInUp.duration(600)} style={styles.headerSection}>
              <Text style={styles.logo}>CRED</Text>
              <Text style={styles.title}>Welcome back</Text>
              <Text style={styles.subtitle}>Sign in to continue managing your cards</Text>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(600).delay(200)} style={styles.formSection}>
              <CREDInput
                label="Email Address"
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <CREDInput
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />

              <GradientButton
                title={isLoading ? 'Logging in...' : 'Log In'}
                onPress={onLoginPressed}
                isLoading={isLoading}
                disabled={isLoading}
                colors={[CREDColors.gradientPurple, CREDColors.gradientBlue]}
                style={styles.submitButton}
              />

              <Pressable style={styles.backButton} onPress={onBack}>
                <Text style={styles.backButtonText}>← Back to Welcome</Text>
              </Pressable>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    );
  }

  // --- 2. RENDER SIGNUP FORM ---
  if (mode === 'signup') {
    return (
      <LinearGradient
        colors={[CREDColors.background, CREDColors.backgroundSecondary]}
        style={styles.container}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <Animated.View entering={FadeInUp.duration(600)} style={styles.headerSection}>
              <Text style={styles.logo}>CRED</Text>
              <Text style={styles.title}>Create your account</Text>
              <Text style={styles.subtitle}>Join CRED to start earning rewards</Text>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(600).delay(200)} style={styles.formSection}>
              <CREDInput
                label="Username"
                placeholder="Choose a username"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />

              <CREDInput
                label="Email Address"
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <CREDInput
                label="Password"
                placeholder="Create a password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />

              <GradientButton
                title={isLoading ? 'Creating account...' : 'Sign Up'}
                onPress={onSignUpPressed}
                isLoading={isLoading}
                disabled={isLoading}
                colors={[CREDColors.gradientPurple, CREDColors.gradientBlue]}
                style={styles.submitButton}
              />

              <Pressable style={styles.backButton} onPress={onBack}>
                <Text style={styles.backButtonText}>← Back to Welcome</Text>
              </Pressable>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    );
  }

  // --- 3. RENDER WELCOME SCREEN (DEFAULT) ---
  return (
    <LinearGradient
      colors={[CREDColors.background, CREDColors.backgroundSecondary]}
      style={styles.container}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInUp.duration(800)} style={styles.welcomeContainer}>
          <View style={styles.logoContainer}>
            <LinearGradient
              colors={[CREDColors.gradientPurple, CREDColors.gradientBlue]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.logoGradient}
            >
              <Text style={styles.logoLarge}>CRED</Text>
            </LinearGradient>
          </View>

          <Text style={styles.welcomeTitle}>India&apos;s most trusted</Text>
          <Text style={styles.welcomeTitle}>credit card bill payment app</Text>
          <Text style={styles.welcomeSubtitle}>
            Pay your credit card bills and earn exclusive rewards
          </Text>

          <View style={styles.featuresContainer}>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>💳</Text>
              <Text style={styles.featureText}>Manage all your cards</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🎁</Text>
              <Text style={styles.featureText}>Earn reward points</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>⚡</Text>
              <Text style={styles.featureText}>Instant bill payments</Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(800).delay(300)} style={styles.buttonsContainer}>
          <GradientButton
            title="Log In"
            onPress={() => setMode('login')}
            colors={[CREDColors.gradientPurple, CREDColors.gradientBlue]}
            style={styles.welcomeButton}
          />

          <Pressable 
            style={styles.outlineButton}
            onPress={() => setMode('signup')}
          >
            <Text style={styles.outlineButtonText}>Create Account</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  // Welcome Screen
  welcomeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  logoContainer: {
    marginBottom: 40,
  },
  logoGradient: {
    width: 120,
    height: 120,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoLarge: {
    fontSize: 36,
    fontWeight: '900',
    color: CREDColors.textPrimary,
    letterSpacing: 2,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: CREDColors.textPrimary,
    textAlign: 'center',
    lineHeight: 36,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: CREDColors.textSecondary,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  featuresContainer: {
    width: '100%',
    gap: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CREDColors.backgroundTertiary,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: CREDColors.cardBorder,
  },
  featureIcon: {
    fontSize: 28,
    marginRight: 16,
  },
  featureText: {
    fontSize: 16,
    color: CREDColors.textPrimary,
    fontWeight: '600',
  },
  buttonsContainer: {
    gap: 16,
    marginTop: 40,
  },
  welcomeButton: {
    marginBottom: 0,
  },
  outlineButton: {
    borderWidth: 2,
    borderColor: CREDColors.purple,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  outlineButtonText: {
    color: CREDColors.purple,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  // Auth Forms
  headerSection: {
    marginBottom: 40,
  },
  logo: {
    fontSize: 32,
    fontWeight: '900',
    color: CREDColors.purple,
    marginBottom: 24,
    letterSpacing: 2,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: CREDColors.textPrimary,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: CREDColors.textSecondary,
    lineHeight: 24,
  },
  formSection: {
    gap: 4,
  },
  submitButton: {
    marginTop: 12,
  },
  backButton: {
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  backButtonText: {
    color: CREDColors.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
});