import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useFocusEffect } from '@react-navigation/native';
import { API_URL } from '@/config/api';
import { CREDColors } from '@/constants/theme';

interface PaymentHistoryItem {
  _id: string;
  cardName: string;
  lastFourDigits: string;
  amountPaid: number;
  paymentDate: string;
}

export default function HistoryScreen() {
  const { token } = useAuth();
  const [history, setHistory] = useState<PaymentHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHistory = React.useCallback(async () => {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/api/history`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Payment history fetched:', data);
        setHistory(data);
      } else {
        const errorText = await response.text();
        console.error('Failed to fetch payment history:', response.status, errorText);
      }
    } catch (error) {
      console.error('Error fetching payment history:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Refresh history when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchHistory();
    }, [fetchHistory])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchHistory();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    };
    return date.toLocaleDateString('en-IN', options);
  };

  const formatAmount = (amount: number) => {
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  const renderHistoryItem = ({ item }: { item: PaymentHistoryItem }) => (
    <View style={styles.historyCard}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardName}>{item.cardName}</Text>
        <Text style={styles.amount}>{formatAmount(item.amountPaid)}</Text>
      </View>
      <View style={styles.cardDetails}>
        <Text style={styles.cardDigits}>•••• {item.lastFourDigits}</Text>
        <Text style={styles.date}>{formatDate(item.paymentDate)}</Text>
      </View>
      <View style={styles.statusBadge}>
        <Text style={styles.statusText}>✓ Paid</Text>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6C63FF" />
        <Text style={styles.loadingText}>Loading payment history...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Payment History</Text>
      
      {history.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📜</Text>
          <Text style={styles.emptyTitle}>No Payment History</Text>
          <Text style={styles.emptySubtitle}>
            Your payment history will appear here once you start paying bills
          </Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item._id}
          renderItem={renderHistoryItem}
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
  header: {
    fontSize: 32,
    fontWeight: '700',
    color: CREDColors.textPrimary,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  historyCard: {
    backgroundColor: CREDColors.cardBg,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: CREDColors.cardBorder,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardName: {
    fontSize: 18,
    fontWeight: '700',
    color: CREDColors.textPrimary,
    flex: 1,
  },
  amount: {
    fontSize: 22,
    fontWeight: '700',
    color: CREDColors.green,
  },
  cardDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardDigits: {
    fontSize: 14,
    color: CREDColors.textSecondary,
    letterSpacing: 2,
  },
  date: {
    fontSize: 13,
    color: CREDColors.textTertiary,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: CREDColors.green,
  },
  statusText: {
    fontSize: 13,
    color: CREDColors.green,
    fontWeight: '700',
    letterSpacing: 0.5,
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
