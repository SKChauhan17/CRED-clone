import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Alert, FlatList, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useFocusEffect } from 'expo-router';
import axios from 'axios';
import { API_URL } from '@/config/api';
import { CREDColors } from '@/constants/theme';
import GradientButton from '@/components/ui/GradientButton';
import CREDCard from '@/components/ui/CREDCard';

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
        <ActivityIndicator size="large" color={CREDColors.purple} />
        <Text style={styles.loadingText}>Loading your profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>
      {/* Header with user info and points */}
      <LinearGradient
        colors={[CREDColors.gradientPurple, CREDColors.gradientBlue]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.username}>{user?.username} 👋</Text>
          </View>
          <Pressable style={styles.pointsBadge}>
            <Text style={styles.pointsIcon}>�</Text>
            <Text style={styles.pointsText}>{(user?.rewardPoints || 0).toLocaleString()}</Text>
          </Pressable>
        </View>
        <Text style={styles.userEmail}>{user?.email}</Text>
      </LinearGradient>

      {/* Add New Card Button */}
      <Animated.View entering={FadeInDown.duration(400).delay(100)}>
        <GradientButton 
          title="+ Add New Card"
          onPress={() => router.push('/add-card' as any)}
          colors={[CREDColors.gradientPink, CREDColors.gradientOrange]}
          style={styles.addCardButton}
        />
      </Animated.View>

      {/* Cards Section */}
      <View style={styles.cardsSection}>
        <Text style={styles.sectionTitle}>
          Your Cards <Text style={styles.cardCount}>({cards.length})</Text>
        </Text>
        
        {cards.length === 0 ? (
          <Animated.View entering={FadeInUp.duration(500)} style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>💳</Text>
            <Text style={styles.emptyStateText}>No cards added yet</Text>
            <Text style={styles.emptyStateSubtext}>Tap &quot;Add New Card&quot; to get started</Text>
          </Animated.View>
        ) : (
          <FlatList
            data={cards}
            scrollEnabled={false}
            keyExtractor={(item) => item._id}
            renderItem={({ item, index }) => (
              <Animated.View entering={FadeInUp.duration(500).delay(index * 100)}>
                <CREDCard style={styles.cardItem}>
                  <View style={styles.cardHeader}>
                    <View>
                      <Text style={styles.cardName}>{item.cardName}</Text>
                      <Text style={styles.cardDigits}>•••• {item.lastFourDigits}</Text>
                    </View>
                    <View style={item.amountDue > 0 ? styles.dueBadge : styles.paidBadgeSmall}>
                      <Text style={item.amountDue > 0 ? styles.dueBadgeText : styles.paidBadgeText}>
                        {item.amountDue > 0 ? 'DUE' : '✓ PAID'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardDetails}>
                    <View style={styles.amountSection}>
                      <Text style={styles.cardLabel}>Amount Due</Text>
                      <Text style={styles.cardAmount}>₹{item.amountDue.toLocaleString()}</Text>
                    </View>
                    <View style={styles.dueDateSection}>
                      <Text style={styles.cardLabel}>Due Date</Text>
                      <Text style={styles.cardDueDate}>{item.dueDate}</Text>
                    </View>
                  </View>
                  
                  {/* Pay Now Button */}
                  {item.amountDue > 0 ? (
                    <GradientButton
                      title="💳 Pay Now"
                      onPress={() => onPayBillPressed(item._id, item.cardName)}
                      colors={[CREDColors.green, '#059669']}
                      style={styles.payButton}
                    />
                  ) : (
                    <View style={styles.paidBadgeLarge}>
                      <Text style={styles.paidBadgeTextLarge}>✓ Bill Paid</Text>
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
                </CREDCard>
              </Animated.View>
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
    backgroundColor: CREDColors.background,
  },
  scrollContainer: {
    flex: 1,
    backgroundColor: CREDColors.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: CREDColors.textSecondary,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  welcomeText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  username: {
    fontSize: 28,
    fontWeight: '700',
    color: CREDColors.textPrimary,
  },
  userEmail: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 4,
  },
  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  pointsIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  pointsText: {
    fontSize: 16,
    fontWeight: '700',
    color: CREDColors.textPrimary,
  },
  addCardButton: {
    marginHorizontal: 24,
    marginTop: 24,
  },
  cardsSection: {
    marginTop: 32,
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: CREDColors.textPrimary,
    marginBottom: 20,
  },
  cardCount: {
    color: CREDColors.textSecondary,
    fontWeight: '400',
  },
  emptyState: {
    backgroundColor: CREDColors.backgroundTertiary,
    borderRadius: 20,
    padding: 48,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: CREDColors.cardBorder,
    borderStyle: 'dashed',
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 18,
    color: CREDColors.textPrimary,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: CREDColors.textSecondary,
    textAlign: 'center',
  },
  cardItem: {
    marginBottom: 16,
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: CREDColors.cardBorder,
  },
  cardName: {
    fontSize: 20,
    fontWeight: '700',
    color: CREDColors.textPrimary,
    marginBottom: 6,
  },
  cardDigits: {
    fontSize: 16,
    color: CREDColors.textSecondary,
    fontWeight: '500',
    letterSpacing: 2,
  },
  dueBadge: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: CREDColors.red,
  },
  dueBadgeText: {
    color: CREDColors.red,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  paidBadgeSmall: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: CREDColors.green,
  },
  cardDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  amountSection: {
    flex: 1,
  },
  dueDateSection: {
    alignItems: 'flex-end',
  },
  cardLabel: {
    fontSize: 12,
    color: CREDColors.textSecondary,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  cardAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: CREDColors.purple,
  },
  cardDueDate: {
    fontSize: 16,
    fontWeight: '600',
    color: CREDColors.textPrimary,
  },
  payButton: {
    marginBottom: 16,
  },
  paidBadgeLarge: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: CREDColors.green,
  },
  paidBadgeText: {
    color: CREDColors.green,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  paidBadgeTextLarge: {
    color: CREDColors.green,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  editButton: {
    flex: 1,
    backgroundColor: CREDColors.backgroundTertiary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: CREDColors.purple,
  },
  editButtonText: {
    color: CREDColors.purple,
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: CREDColors.red,
  },
  deleteButtonText: {
    color: CREDColors.red,
    fontSize: 14,
    fontWeight: '600',
  },
  signOutButton: {
    backgroundColor: CREDColors.backgroundTertiary,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 32,
    marginHorizontal: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: CREDColors.cardBorder,
  },
  signOutButtonText: {
    color: CREDColors.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
});
