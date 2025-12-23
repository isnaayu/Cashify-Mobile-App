// WalletContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Wallet {
  id: string;
  name: string;
  current_balance: string;
  privacy: string;
  member_count: number;
  members_count: number;
  admin_id: string;
}

export interface WalletContextType {
  activeWalletId: string | null;
  setActiveWalletId: (id: string) => void;
  wallets: Wallet[];
  setWallets: (wallets: Wallet[]) => void;
}

const WalletContext = createContext<WalletContextType>({
  activeWalletId: null,
  setActiveWalletId: () => {},
  wallets: [],
  setWallets: () => {},
});

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const [activeWalletId, setActiveWalletIdState] = useState<string | null>(null);
  const [wallets, setWallets] = useState<Wallet[]>([]);

  useEffect(() => {
    (async () => {
      const storedWalletId = await AsyncStorage.getItem('activeWalletId');
      if (storedWalletId) setActiveWalletIdState(storedWalletId);
    })();
  }, []);

  const setActiveWalletId = async (id: string) => {
    setActiveWalletIdState(id);
    await AsyncStorage.setItem('activeWalletId', id);
  };

  return (
    <WalletContext.Provider value={{ activeWalletId, setActiveWalletId, wallets, setWallets }}>
      {children}
    </WalletContext.Provider>
  );
};

// hook
export const useWallet = () => useContext(WalletContext);
