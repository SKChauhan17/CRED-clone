import React, { useState } from 'react';
import { Text, StyleSheet, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { API_URL } from '@/config/api';
import { CREDColors } from '@/constants/theme';
import GradientButton from '@/components/ui/GradientButton';
import CREDInput from '@/components/ui/CREDInput';
import CREDCard from '@/components/ui/CREDCard';

export default function AddCardScreen() {
  const router = useRouter();
  const { token } = useAuth();
  
  const [cardName, setCardName] = useState('');
  const [lastFourDigits, setLastFourDigits] = useState('');
  const [amountDue, setAmountDue] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSaveCard = async () => {
    // Validation
    if (!cardName.trim()) {
      Alert.alert('Error', 'Please enter card name');
      return;
    }
    if (lastFourDigits.length !== 4) {
      Alert.alert('Error', 'Last four digits must be exactly 4 characters');
      return;
    }
    if (!amountDue.trim()) {
      Alert.alert('Error', 'Please enter amount due');
      return;
    }
    if (!dueDate.trim()) {
      Alert.alert('Error', 'Please enter due date');
      return;
    }

    setIsLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/api/cards`,
        {
          cardName: cardName,
          lastFourDigits: lastFourDigits,
          amountDue: parseFloat(amountDue),
          dueDate: dueDate
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      Alert.alert('Success', response.data.message);
      
      // Navigate back to home screen
      router.back();
      
    } catch (error: any) {
      console.error('Error adding card:', error);
      const message = error.response?.data?.message || 'Failed to add card';
      Alert.alert('Error', message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={[CREDColors.background, CREDColors.backgroundSecondary]}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <Animated.View entering={FadeInDown.duration(500)}>
            <Text style={styles.title}>Add New Card 💳</Text>
            <Text style={styles.subtitle}>Enter your credit card details</Text>

            <CREDCard style={styles.formCard}>
              <CREDInput
                label="Card Name"
                placeholder="e.g., HDFC Infinia"
                value={cardName}
                onChangeText={setCardName}
              />

              <CREDInput
                label="Last 4 Digits"
                placeholder="1234"
                value={lastFourDigits}
                onChangeText={setLastFourDigits}
                keyboardType="number-pad"
                maxLength={4}
              />

              <CREDInput
                label="Amount Due (₹)"
                placeholder="5000"
                value={amountDue}
                onChangeText={setAmountDue}
                keyboardType="decimal-pad"
              />

              <CREDInput
                label="Due Date"
                placeholder="YYYY-MM-DD (e.g., 2025-11-15)"
                value={dueDate}
                onChangeText={setDueDate}
              />

              <GradientButton
                title="Save Card"
                onPress={handleSaveCard}
                isLoading={isLoading}
                disabled={isLoading}
                colors={[CREDColors.gradientPurple, CREDColors.gradientBlue]}
                style={styles.saveButton}
              />

              <GradientButton
                title="Cancel"
                onPress={() => router.back()}
                disabled={isLoading}
                colors={[CREDColors.backgroundTertiary, CREDColors.cardBg]}
                textStyle={styles.cancelButtonText}
              />
            </CREDCard>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: CREDColors.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: CREDColors.textSecondary,
    marginBottom: 32,
  },
  formCard: {
    padding: 24,
  },
  saveButton: {
    marginTop: 8,
    marginBottom: 12,
  },
  cancelButtonText: {
    color: CREDColors.textSecondary,
  },
});
