import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';
import { API_URL } from '@/config/api';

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
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Add New Card 💳</Text>
      <Text style={styles.subtitle}>Enter your credit card details</Text>

      <View style={styles.form}>
        <Text style={styles.label}>Card Name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., HDFC Infinia"
          value={cardName}
          onChangeText={setCardName}
        />

        <Text style={styles.label}>Last 4 Digits</Text>
        <TextInput
          style={styles.input}
          placeholder="1234"
          value={lastFourDigits}
          onChangeText={setLastFourDigits}
          keyboardType="number-pad"
          maxLength={4}
        />

        <Text style={styles.label}>Amount Due (₹)</Text>
        <TextInput
          style={styles.input}
          placeholder="5000"
          value={amountDue}
          onChangeText={setAmountDue}
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>Due Date</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD (e.g., 2025-11-15)"
          value={dueDate}
          onChangeText={setDueDate}
        />

        <Pressable 
          style={[styles.saveButton, isLoading && styles.saveButtonDisabled]} 
          onPress={handleSaveCard}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.saveButtonText}>Save Card</Text>
          )}
        </Pressable>

        <Pressable 
          style={styles.cancelButton} 
          onPress={() => router.back()}
          disabled={isLoading}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4f7',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    marginTop: 20,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  form: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    backgroundColor: '#FAFAFA',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 25,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  cancelButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '500',
  },
});
