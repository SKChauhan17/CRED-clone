import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Alert, FlatList, ScrollView } from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useFocusEffect } from 'expo-router';
import axios from 'axios';
import { API_URL } from '@/config/api';

interface UserData {
  userId: string;
  username: string;
  email: string;
  rewardPoints?: number;
}

interface Card {
  _id: string;
  cardName: string;
  lastFourDigits: string;
  amountDue: number;
  dueDate: string;
  createdAt?: string;
}

export default function HomeScreen() {
  const { logout, token, updateUserPoints } = useAuth();
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [cards, setCards] = useState<Card[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadCardsData = useCallback(async () => {
    if (!token) return;
    
    try {
      const response = await axios.get(`${API_URL}/api/cards`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setCards(response.data.cards);
    } catch (error) {
      console.error('Error fetching cards:', error);
    }
  }, [token]);

  const loadData = useCallback(async () => {
    // Don't fetch if there's no token
    if (!token) {
      setIsLoading(false);
      return;
    }

    try {
      // Make both API calls in parallel
      const [userResponse, cardsResponse] = await Promise.all([
        axios.get(`${API_URL}/api/me`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/api/cards`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      // Save the user data to state
      setUser(userResponse.data);
      
      // Update reward points in AuthContext
      if (userResponse.data.rewardPoints !== undefined) {
        updateUserPoints(userResponse.data.rewardPoints);
      }
      
      // Save the cards data to state
      setCards(cardsResponse.data.cards);
    } catch (error) {
      console.error('Error fetching data:', error);
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  }, [token, updateUserPoints]);

  // Fetch user data when component loads
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Refresh cards when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      if (token) {
        loadCardsData();
      }
    }, [token, loadCardsData])
  );

  const handleSignOut = async () => {
    try {
      await logout();
      // Navigation will happen automatically via the auth check in _layout.tsx
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const onPayBillPressed = async (cardId: string, cardName: string) => {
    // Show confirmation dialog
    Alert.alert(
      'Confirm Payment',
      `Pay bill for ${cardName}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Pay Now',
          onPress: async () => {
            try {
              const response = await axios.put(
                `${API_URL}/api/cards/${cardId}/pay`,
                {},
                {
                  headers: {
                    'Authorization': `Bearer ${token}`
                  }
                }
              );

              // Update reward points in AuthContext
              if (response.data.newTotalPoints !== undefined) {
                updateUserPoints(response.data.newTotalPoints);
              }

              // Show success message with points earned
              const pointsMessage = response.data.pointsEarned 
                ? `\n\n🏆 You earned ${response.data.pointsEarned} reward points!`
                : '';
              Alert.alert('Success! 🎉', response.data.message + pointsMessage);
              
              // Update the card locally in state (faster than re-fetching)
              setCards(prevCards => 
                prevCards.map(card => 
                  card._id === cardId 
                    ? { ...card, amountDue: 0 }
                    : card
                )
              );

              // Refresh user data to get updated points
              await loadData();
              
            } catch (error: any) {
              console.error('Error paying bill:', error);
              const message = error.response?.data?.message || 'Failed to process payment';
              Alert.alert('Payment Failed', message);
            }
          }
        }
      ]
    );
  };

  const onEditPressed = (card: Card) => {
    router.push({
      pathname: '/edit-card' as any,
      params: {
        _id: card._id,
        cardName: card.cardName,
        lastFourDigits: card.lastFourDigits,
        amountDue: card.amountDue.toString(),
        dueDate: card.dueDate
      }
    });
  };

  const onDeleteCardPressed = async (cardId: string, cardName: string) => {
    // Show confirmation dialog
    Alert.alert(
      'Delete Card',
      `Are you sure you want to delete "${cardName}"? This action cannot be undone.`,
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await axios.delete(
                `${API_URL}/api/cards/${cardId}`,
                {
                  headers: {
                    'Authorization': `Bearer ${token}`
                  }
                }
              );

              Alert.alert('Success', response.data.message);
              
              // Remove the card from state locally (faster than re-fetching)
              setCards(prevCards => 
                prevCards.filter(card => card._id !== cardId)
              );
              
            } catch (error: any) {
              console.error('Error deleting card:', error);
              const message = error.response?.data?.message || 'Failed to delete card';
              Alert.alert('Delete Failed', message);
            }
          }
        }
      ]
    );
  };

  // Show loading spinner while fetching data
  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading your profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome, {user?.username}! 🎉</Text>
        <Text style={styles.subtitle}>Email: {user?.email}</Text>
      </View>

      {/* Add New Card Button */}
      <Pressable 
        style={styles.addCardButton} 
        onPress={() => router.push('/add-card' as any)}
      >
        <Text style={styles.addCardButtonText}>+ Add New Card</Text>
      </Pressable>

      {/* Cards Section */}
      <View style={styles.cardsSection}>
        <Text style={styles.sectionTitle}>Your Cards ({cards.length})</Text>
        
        {cards.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No cards added yet</Text>
            <Text style={styles.emptyStateSubtext}>Tap &quot;Add New Card&quot; to get started</Text>
          </View>
        ) : (
          <FlatList
            data={cards}
            scrollEnabled={false}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => (
              <View style={styles.cardItem}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardName}>{item.cardName}</Text>
                  <Text style={styles.cardDigits}>•••• {item.lastFourDigits}</Text>
                </View>
                <View style={styles.cardDetails}>
                  <View>
                    <Text style={styles.cardLabel}>Amount Due</Text>
                    <Text style={styles.cardAmount}>₹{item.amountDue.toLocaleString()}</Text>
                  </View>
                  <View>
                    <Text style={styles.cardLabel}>Due Date</Text>
                    <Text style={styles.cardDueDate}>{item.dueDate}</Text>
                  </View>
                </View>
                
                {/* Pay Now Button */}
                {item.amountDue > 0 ? (
                  <Pressable 
                    style={styles.payButton}
                    onPress={() => onPayBillPressed(item._id, item.cardName)}
                  >
                    <Text style={styles.payButtonText}>💳 Pay Now</Text>
                  </Pressable>
                ) : (
                  <View style={styles.paidBadge}>
                    <Text style={styles.paidBadgeText}>✓ Paid</Text>
                  </View>
                )}

                {/* Edit & Delete Buttons */}
                <View style={styles.actionButtons}>
                  <Pressable 
                    style={styles.editButton}
                    onPress={() => onEditPressed(item)}
                  >
                    <Text style={styles.editButtonText}>✏️ Edit</Text>
                  </Pressable>
                  
                  <Pressable 
                    style={styles.deleteButton}
                    onPress={() => onDeleteCardPressed(item._id, item.cardName)}
                  >
                    <Text style={styles.deleteButtonText}>🗑️ Delete</Text>
                  </Pressable>
                </View>
              </View>
            )}
          />
        )}
      </View>

      {/* Sign Out Button */}
      <Pressable style={styles.signOutButton} onPress={handleSignOut}>
        <Text style={styles.signOutButtonText}>Sign Out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f4f7',
  },
  scrollContainer: {
    flex: 1,
    backgroundColor: '#f0f4f7',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  addCardButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  addCardButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cardsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  emptyState: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 40,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
    marginBottom: 5,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
  },
  cardItem: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 18,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  cardName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  cardDigits: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  cardDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  cardAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  cardDueDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  payButton: {
    backgroundColor: '#34C759',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 15,
    alignItems: 'center',
  },
  payButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  paidBadge: {
    backgroundColor: '#E8F5E9',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#34C759',
  },
  paidBadgeText: {
    color: '#34C759',
    fontSize: 16,
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    gap: 10,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#F0F0F0',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  editButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#FFF0F0',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  deleteButtonText: {
    color: '#FF3B30',
    fontSize: 14,
    fontWeight: '600',
  },
  signOutButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  signOutButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
