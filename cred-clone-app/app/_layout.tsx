import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '@/context/AuthContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { token, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(tabs)';
    const onAuthScreen = segments[0] === 'auth';
    const onInitialScreen = !segments[0];
    const inProtectedRoute = ['add-card', 'edit-card'].includes(segments[0] as string) || inAuthGroup;

    console.log('Navigation Debug:', { 
      token: token ? 'exists' : 'null', 
      segments, 
      onAuthScreen,
      onInitialScreen,
      inProtectedRoute 
    });

    if (!token && inProtectedRoute) {
      // User is not logged in but trying to access protected routes
      console.log('Redirecting to auth - no token');
      router.replace('/auth' as any);
    } else if (token && (onAuthScreen || onInitialScreen)) {
      // User is logged in but on auth screen or initial load
      console.log('Redirecting to tabs - has token');
      router.replace('/(tabs)' as any);
    }
  }, [token, segments, isLoading, router]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="auth" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="add-card" options={{ title: 'Add Card', headerBackTitle: 'Back' }} />
        <Stack.Screen name="edit-card" options={{ title: 'Edit Card', headerBackTitle: 'Back' }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
