import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, Dimensions, TouchableOpacity, FlatList } from 'react-native';
import { useWallet } from '@/context/WalletContext';
import { transactionService } from '@/services/transactionService';
import dayjs from 'dayjs';
import { formatCurrency } from '@/utils/format';
import { LineChart } from 'react-native-chart-kit';
import { PieChart } from 'react-native-gifted-charts';
import { useFocusEffect } from '@react-navigation/native';
import { Circle, G } from 'react-native-svg';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import colors from '@/theme/colors';
import {Text as SvgText} from 'react-native-svg';

interface Transaction {
  id: string;
  type: 'Income' | 'Expense';
  amount: string;
  date: string;
  category: { name: string };
}

const screenWidth = Dimensions.get('window').width;

export default function AnalyticScreen() {
  const { activeWalletId } = useWallet();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  const loadTransactions = async () => {
    if (!activeWalletId) return;
    setLoading(true);
    try {
      const today = dayjs();
      const from = today.subtract(7, 'day').format('YYYY-MM-DD');
      const to = today.format('YYYY-MM-DD');
      const data = await transactionService.getTransactions(activeWalletId, from, to);
      setTransactions(data);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [activeWalletId])
  );

  // Total income & expense
  const totalIncome = transactions
    .filter(t => t.type === 'Income')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const totalExpense = transactions
    .filter(t => t.type === 'Expense')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  // Group by date
  const groupedByDate: Record<string, { income: number; expense: number }> = {};
  transactions.forEach(t => {
    const d = dayjs(t.date).format('DD/MM');
    if (!groupedByDate[d]) groupedByDate[d] = { income: 0, expense: 0 };
    if (t.type === 'Income') groupedByDate[d].income += parseFloat(t.amount);
    else groupedByDate[d].expense += parseFloat(t.amount);
  });

  const dates = Object.keys(groupedByDate);
  const incomeData = dates.map(d => groupedByDate[d].income);
  const expenseData = dates.map(d => groupedByDate[d].expense);
  const expensePercentage = totalIncome > 0 ? (totalExpense / totalIncome) * 100 : 0;

  // Expense by category
  const expenseByCategory: Record<string, number> = {};
  transactions
    .filter(t => t.type === 'Expense')
    .forEach(t => {
      const cat = t.category?.name ?? 'Lainnya';
      expenseByCategory[cat] = (expenseByCategory[cat] || 0) + parseFloat(t.amount);
    });

  const chartColors = ['#22c55e', '#ef4444', '#3b82f6', '#f97316', '#eab308', '#14b8a6', '#a855f7'];

const pieDataGifted = Object.keys(expenseByCategory).map((key, index) => ({
  value: (expenseByCategory[key] / totalExpense) * 100, // diubah menjadi persen
  color: chartColors[index % chartColors.length],
  text: key,
}));
  // const pieData = Object.keys(expenseByCategory).map((key, index) => ({
  //   name: key,
  //   amount: expenseByCategory[key],
  //   color: chartColors[index % chartColors.length],
  //   legendFontColor: '#333',
  //   legendFontSize: 12,
  // }));



  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>📊 Analitik Transaksi</Text>
      <Text style={styles.subtitle}>Menampilkan transaksi dalam <Text style={{ fontWeight: '600' }}>7 hari terakhir</Text></Text>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 20 }} />
      ) : (
        <>
          {/* Ringkasan */}
          <View style={styles.summaryRow}>
            <View style={[styles.summaryCard, { borderLeftColor: '#22c55e' }]}>
              <Text style={styles.label}>Pemasukan</Text>
              <Text style={[styles.value, { color: '#22c55e' }]}>
                {formatCurrency(totalIncome.toString())}
              </Text>
            </View>
            <View style={[styles.summaryCard, { borderLeftColor: '#ef4444' }]}>
              <Text style={styles.label}>Pengeluaran</Text>
              <Text style={[styles.value, { color: '#ef4444' }]}>
                {formatCurrency(totalExpense.toString())}
              </Text>
            </View>
          </View>

          {/* 📉 Progress Bar Pengeluaran */}
          <View style={styles.progressContainer}>
            <Text style={styles.progressLabel}>
              {`Pengeluaran ${expensePercentage.toFixed(1)}% dari pemasukan`}
            </Text>
            <View style={styles.progressBarBackground}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${Math.min(expensePercentage, 100)}%` },
                ]}
              />
            </View>
          </View>


          {/* Chart Tren Harian */}
          <Text style={styles.chartTitle}>📈 Tren Harian</Text>
          {dates.length > 0 ? (
            <LineChart
              data={{
                labels: dates,
                datasets: [
                  { data: incomeData, color: () => '#22c55e', strokeWidth: 2 },
                  { data: expenseData, color: () => '#ef4444', strokeWidth: 2 },
                ],
                legend: ['Pemasukan', 'Pengeluaran'],
              }}
              width={screenWidth - 20}
              height={220}
              chartConfig={{
                backgroundGradientFrom: '#fff',
                backgroundGradientTo: '#fff',
                color: (opacity = 1) => `rgba(0,0,0,${opacity})`,
                labelColor: (opacity = 1) => `rgba(0,0,0,${opacity})`,
              }}
              bezier
              style={styles.chartStyle}
            />
          ) : (
            <Text style={styles.emptyText}>Belum ada transaksi minggu ini.</Text>
          )}

          {/* Donut Chart */}
          <Text style={styles.chartTitle}>🥧 Kategori Pengeluaran</Text>
{pieDataGifted.length > 0 ? (
  <View style={styles.donutContainer}>
    <PieChart
  donut
  radius={100}
  innerRadius={55}
  focusOnPress
  data={pieDataGifted}
  showExternalLabels
  externalLabelComponent={(item) => (
    <SvgText fontSize={12} fill={colors.textDark} fontWeight="400">
      {item?.value.toFixed(0)}%
    </SvgText>
  )}
  labelLineConfig={{
    color: colors.textDark,
    length: 12,
  }}
  centerLabelComponent={() => (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <MaterialCommunityIcons name="sack-percent" size={40} color="#555" />
    </View>
  )}
/>




  </View>
) : (
  <Text style={styles.emptyText}>Belum ada data pengeluaran.</Text>
)}

          {/* Chart Pie Kategori */}
          {/* <Text style={styles.chartTitle}>🥧 Kategori Pengeluaran</Text>
          {pieData.length > 0 ? (
            <PieChart
              data={pieData.map(d => ({
                ...d,
                accessor: 'amount',
              }))}
              width={screenWidth - 20}
              height={250}
              accessor="amount"
              backgroundColor="transparent"
              paddingLeft="10"
              absolute
              chartConfig={{
                color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              }}
            />
          ) : (
            <Text style={styles.emptyText}>Belum ada data pengeluaran.</Text>
          )} */}

          {/* Banner Upgrade */}
          <View style={styles.upgradeBox}>
            <Text style={styles.upgradeText}>
              Ingin melihat analitik lebih dari <Text style={{ fontWeight: '700' }}>7 hari</Text>?
            </Text>
            <Text style={styles.upgradeTextSmall}>
              Upgrade ke <Text style={{ fontWeight: '600', color: '#3b82f6' }}>Premium Member</Text> untuk membuka periode analitik yang lebih panjang 📅✨
            </Text>
            <TouchableOpacity style={styles.upgradeButton}>
              <Text style={styles.upgradeButtonText}>Upgrade Sekarang</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 4 },
  subtitle: { color: '#666', marginBottom: 20 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  summaryCard: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 5,
    alignItems: 'center',
    borderLeftWidth: 4,
  },
  label: { color: '#555', fontSize: 14 },
  value: { fontSize: 18, fontWeight: 'bold', marginTop: 5 },
  chartTitle: { fontWeight: 'bold', marginTop: 20, marginBottom: 10, fontSize: 16 },
  chartStyle: { marginVertical: 8, borderRadius: 10 },
  emptyText: { textAlign: 'center', color: '#777', marginTop: 10 },
  upgradeBox: {
    backgroundColor: '#eef6ff',
    padding: 16,
    borderRadius: 12,
    marginTop: 24,
    alignItems: 'center',
  },
  upgradeText: { fontSize: 16, fontWeight: '500', textAlign: 'center', color: '#333' },
  upgradeTextSmall: { fontSize: 14, color: '#555', textAlign: 'center', marginTop: 6 },
  upgradeButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 14,
  },
  upgradeButtonText: { color: '#fff', fontWeight: '600' },
  progressContainer: { marginTop: 10, marginBottom: 25 },
  progressLabel: { color: '#444', fontSize: 14, marginBottom: 6 },
  progressBarBackground: {
    height: 12,
    backgroundColor: '#e5e7eb',
    borderRadius: 8,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#ef4444',
    borderRadius: 8,
  },
  donutContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendContainer: {
    flex: 1,
    paddingLeft: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 14,
    color: '#333',
  },
});
