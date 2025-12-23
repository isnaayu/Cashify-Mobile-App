import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '@/theme/colors';
import { Transaction } from '@/types/wallet';

export const TransactionItem = ({ title, amount, type }: Transaction) => {
  const color = type === 'income' ? colors.green : colors.red;

  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      <Text style={[styles.amount, { color }]}>
        {type === 'income' ? '+' : '-'} Rp {Math.abs(amount).toLocaleString('id-ID')}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    color: colors.textDark,
    fontSize: 14,
  },
  amount: {
    fontWeight: 'bold',
  },
});
