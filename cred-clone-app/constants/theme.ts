/**
 * CRED-inspired theme colors and design tokens
 * Featuring dark backgrounds, purple/blue gradients, and premium aesthetics
 */

import { Platform } from 'react-native';

// CRED signature colors
export const CREDColors = {
  // Primary background
  background: '#0C0C0D',
  backgroundSecondary: '#1A1A1D',
  backgroundTertiary: '#252528',
  
  // Gradients
  gradientPurple: '#8B5CF6',
  gradientBlue: '#3B82F6',
  gradientPink: '#EC4899',
  gradientOrange: '#F97316',
  
  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#A0A0A8',
  textTertiary: '#6B6B73',
  
  // Accent colors
  purple: '#8B5CF6',
  blue: '#3B82F6',
  pink: '#EC4899',
  green: '#10B981',
  yellow: '#FBBF24',
  red: '#EF4444',
  
  // UI elements
  cardBg: '#1A1A1D',
  cardBorder: '#2A2A2D',
  inputBg: '#252528',
  inputBorder: '#3A3A3D',
  
  // Special
  gold: '#FFD700',
  silver: '#C0C0C0',
};

const tintColorLight = '#8B5CF6';
const tintColorDark = '#8B5CF6';

export const Colors = {
  light: {
    text: '#0C0C0D',
    background: '#FFFFFF',
    tint: tintColorLight,
    icon: '#6B6B73',
    tabIconDefault: '#6B6B73',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#FFFFFF',
    background: '#0C0C0D',
    tint: tintColorDark,
    icon: '#A0A0A8',
    tabIconDefault: '#6B6B73',
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
