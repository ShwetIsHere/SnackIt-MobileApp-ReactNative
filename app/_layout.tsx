import '../global.css';
import 'react-native-url-polyfill/auto';

import { Stack, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { useEffect } from 'react';

function RootLayoutNav() {
  const { session, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) {
      console.log('🔄 Layout: Auth still loading...');
      return;
    }

    const inAuthGroup = segments[0] === '(auth)';
    const inTabsGroup = segments[0] === '(tabs)';

    // Allow navigation to specific screens like recipe-detail, barcode-scanner, etc.
    const allowedScreens = ['recipe-detail', 'barcode-scanner', 'edit-profile', 'details', 'recipe', 'user-profile', 'post-detail'];
    const currentScreen = segments[0];
    const isAllowedScreen = allowedScreens.includes(currentScreen);

    console.log('🧭 Layout Navigation Check:', {
      hasSession: !!session,
      inAuthGroup,
      inTabsGroup,
      currentScreen,
      isAllowedScreen,
    });

    // If we have a session but not in tabs or allowed screens, redirect to tabs
    if (session && !inTabsGroup && !isAllowedScreen) {
      console.log('🔀 Layout: Redirecting to tabs (has session)');
      router.replace('/(tabs)');
    }
    // If no session and not in auth, redirect to login
    else if (!session && !inAuthGroup) {
      console.log('🔀 Layout: Redirecting to login (no session)');
      router.replace('/(auth)/login');
    } else {
      console.log('✅ Layout: Already in correct location');
    }
  }, [session, loading, segments, router]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="recipe-detail" />
      <Stack.Screen name="barcode-scanner" />
      <Stack.Screen name="edit-profile" />
      <Stack.Screen name="details" />
      <Stack.Screen name="user-profile" />
      <Stack.Screen name="post-detail" />
      <Stack.Screen name="index" />
    </Stack>
  );
}

export default function Layout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
