import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Pressable,
  Alert,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { API_URL } from '@/config/api';
import { CREDColors } from '@/constants/theme';

interface Reward {
  _id: string;
  name: string;
  description: string;
  cost: number;
  iconUrl?: string;
}

export default function RewardsScreen() {
  const { token, userPoints, updateUserPoints } = useAuth();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchUserPoints = React.useCallback(async () => {
    if (!token) return;

    try {
      const response = await axios.get(`${API_URL}/api/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.data.rewardPoints !== undefined) {
        updateUserPoints(response.data.rewardPoints);
      }
    } catch (error) {
      console.error('Error fetching user points:', error);
    }
  }, [token, updateUserPoints]);

  const fetchRewards = React.useCallback(async () => {
    if (!token) return;

    try {
      const response = await axios.get(`${API_URL}/api/rewards`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      console.log('Rewards fetched:', response.data);
      setRewards(response.data);
    } catch (error) {
      console.error('Error fetching rewards:', error);
      Alert.alert('Error', 'Failed to load rewards');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  const fetchData = React.useCallback(async () => {
    await Promise.all([fetchUserPoints(), fetchRewards()]);
  }, [fetchUserPoints, fetchRewards]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Refresh rewards when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const onRedeemPressed = async (reward: Reward) => {
    // Check if user has enough points
    if (userPoints < reward.cost) {
      Alert.alert(
        'Insufficient Points',
        `You need ${reward.cost.toLocaleString()} points to redeem this reward. You currently have ${userPoints.toLocaleString()} points.`,
        [{ text: 'OK' }]
      );
      return;
    }

    // Show confirmation dialog
    Alert.alert(
      'Redeem Reward',
      `Are you sure you want to redeem "${reward.name}" for ${reward.cost.toLocaleString()} points?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Redeem',
          onPress: async () => {
            try {
              const response = await axios.post(
                `${API_URL}/api/rewards/redeem`,
                { rewardId: reward._id },
                {
                  headers: {
                    'Authorization': `Bearer ${token}`,
                  },
                }
              );

              // Update user points in AuthContext
              updateUserPoints(response.data.newTotalPoints);

              // Show success message
              Alert.alert(
                '🎉 Success!',
                `You've successfully redeemed ${reward.name}!\n\nNew Points Balance: ${response.data.newTotalPoints.toLocaleString()}`,
                [{ text: 'OK' }]
              );
            } catch (error: any) {
              console.error('Error redeeming reward:', error);
              const errorMessage = error.response?.data?.message || 'Failed to redeem reward';
              Alert.alert('Error', errorMessage);
            }
          },
        },
      ]
    );
  };

  const formatPoints = (points: number) => {
    return points.toLocaleString('en-IN');
  };

  const renderRewardItem = ({ item }: { item: Reward }) => {
    const canAfford = userPoints >= item.cost;
    
    return (
      <View style={styles.rewardCard}>
        <View style={styles.rewardIcon}>
          <Text style={styles.rewardIconText}>{item.iconUrl || '🎁'}</Text>
        </View>
        
        <View style={styles.rewardContent}>
          <Text style={styles.rewardName}>{item.name}</Text>
          {item.description && (
            <Text style={styles.rewardDescription}>{item.description}</Text>
          )}
          
          <View style={styles.costRow}>
            <Text style={styles.costLabel}>Cost:</Text>
            <Text style={styles.costValue}>{formatPoints(item.cost)} 🏆</Text>
          </View>
        </View>
        
        <Pressable
          style={[
            styles.redeemButton,
            !canAfford && styles.redeemButtonDisabled,
          ]}
          onPress={() => onRedeemPressed(item)}
          disabled={!canAfford}
        >
          <Text
            style={[
              styles.redeemButtonText,
              !canAfford && styles.redeemButtonTextDisabled,
            ]}
          >
            {canAfford ? 'Redeem' : 'Locked'}
          </Text>
        </Pressable>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6C63FF" />
        <Text style={styles.loadingText}>Loading rewards...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.header}>Rewards</Text>
        <View style={styles.pointsBadge}>
          <Text style={styles.pointsIcon}>🏆</Text>
          <Text style={styles.pointsText}>{formatPoints(userPoints)}</Text>
        </View>
      </View>
      
      {rewards.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🎁</Text>
          <Text style={styles.emptyTitle}>No Rewards Available</Text>
          <Text style={styles.emptySubtitle}>
            Check back later for exciting rewards you can redeem with your points!
          </Text>
        </View>
      ) : (
        <FlatList
          data={rewards}
          keyExtractor={(item) => item._id}
          renderItem={renderRewardItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#6C63FF"
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CREDColors.background,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: CREDColors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: CREDColors.textSecondary,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
  },
  header: {
    fontSize: 32,
    fontWeight: '700',
    color: CREDColors.textPrimary,
  },
  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CREDColors.backgroundTertiary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: CREDColors.gold,
  },
  pointsIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  pointsText: {
    fontSize: 18,
    fontWeight: '700',
    color: CREDColors.gold,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  rewardCard: {
    backgroundColor: CREDColors.cardBg,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: CREDColors.cardBorder,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rewardIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: CREDColors.backgroundTertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 2,
    borderColor: CREDColors.cardBorder,
  },
  rewardIconText: {
    fontSize: 32,
  },
  rewardContent: {
    flex: 1,
    marginRight: 12,
  },
  rewardName: {
    fontSize: 18,
    fontWeight: '700',
    color: CREDColors.textPrimary,
    marginBottom: 6,
  },
  rewardDescription: {
    fontSize: 14,
    color: CREDColors.textSecondary,
    marginBottom: 10,
    lineHeight: 20,
  },
  costRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  costLabel: {
    fontSize: 13,
    color: CREDColors.textTertiary,
    marginRight: 6,
  },
  costValue: {
    fontSize: 16,
    fontWeight: '700',
    color: CREDColors.gold,
  },
  redeemButton: {
    backgroundColor: CREDColors.purple,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
  },
  redeemButtonDisabled: {
    backgroundColor: CREDColors.backgroundTertiary,
    opacity: 0.5,
  },
  redeemButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: CREDColors.textPrimary,
    letterSpacing: 0.5,
  },
  redeemButtonTextDisabled: {
    color: CREDColors.textTertiary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 72,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: CREDColors.textPrimary,
    marginBottom: 12,
  },
  emptySubtitle: {
    fontSize: 16,
    color: CREDColors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
});
