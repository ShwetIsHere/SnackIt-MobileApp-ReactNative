import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

export default function Index() {
  const router = useRouter();
  const { session, loading } = useAuth();

  useEffect(() => {
    console.log('🏠 Index: Checking auth state...', { loading, hasSession: !!session });

    if (!loading) {
      if (session) {
        console.log('✅ Index: Session found, redirecting to tabs...');
        router.replace('/(tabs)');
      } else {
        console.log('❌ Index: No session, redirecting to login...');
        router.replace('/(auth)/login');
      }
    }
  }, [session, loading, router]);

  return (
    <View className="flex-1 justify-center items-center bg-white">
      <ActivityIndicator size="large" color="#16a34a" />
    </View>
  );
}
