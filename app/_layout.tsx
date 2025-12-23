import { Stack, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuth, AuthProvider } from '@/context/AuthContext';
import { Provider } from 'react-redux'; 
import { store } from '@/store/store'; 
import { WalletProvider } from '@/context/WalletContext';

function RootContent() {
  const { isAuthenticated, loading } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !loading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [mounted, loading, isAuthenticated]);

  if (loading || !mounted) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <AuthProvider> 
        <WalletProvider> 
          {/* <Stack screenOptions={{ headerShown: false }} />  */}
          <RootContent />
        </WalletProvider>
      </AuthProvider>
    </Provider>
    // <AuthProvider>
    //   <RootContent />
    // </AuthProvider>
  );
}
