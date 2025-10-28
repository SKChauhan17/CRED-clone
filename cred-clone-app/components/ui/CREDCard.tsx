import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface CREDCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  gradient?: boolean;
  gradientColors?: readonly [string, string, ...string[]];
}

export default function CREDCard({
  children,
  style,
  gradient = false,
  gradientColors = ['rgba(139, 92, 246, 0.1)', 'rgba(59, 130, 246, 0.1)'],
}: CREDCardProps) {
  if (gradient) {
    return (
      <View style={[styles.container, style]}>
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          {children}
        </LinearGradient>
      </View>
    );
  }

  return <View style={[styles.container, styles.solidBg, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#2A2A2D',
  },
  solidBg: {
    backgroundColor: '#1A1A1D',
  },
  gradient: {
    padding: 20,
  },
});
