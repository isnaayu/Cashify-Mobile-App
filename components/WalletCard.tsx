import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '@/theme/colors';

interface Props {
  balance: number;
}

export const WalletCard = ({ balance }: Props) => {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Total Saldo Saat Ini</Text>
      <Text style={styles.amount}>Rp {balance.toLocaleString('id-ID')}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.purple,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 14,
  },
  amount: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
});
