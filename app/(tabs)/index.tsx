import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Button,
  Platform,
  ScrollView,
  Modal,
} from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { useWallet } from '@/context/WalletContext';
import { transactionService } from '@/services/transactionService';
import colors from '@/theme/colors';
import { formatCurrency } from '@/utils/format';
import { ArrowDownCircle, ArrowUpCircle, Plus, Bell } from 'lucide-react-native';
import TransactionFormModal from '../pages/TransactionFormModal';
import { invitationService } from '@/services/invitationService';
import { MaterialCommunityIcons } from '@expo/vector-icons';

dayjs.extend(isoWeek);

interface Transaction {
  id: string;
  type: 'Income' | 'Expense';
  amount: string;
  description: string;
  date: string;
  category: { name: string; color: string };
}

export default function HomeScreen() {
  const { wallets, activeWalletId } = useWallet();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  const [filter, setFilter] = useState<'Day' | 'Week' | 'Month' | 'Year' | 'Range'>('Week');
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);

  const activeWallet = wallets.find((w) => w.id === activeWalletId);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  const [invitations, setInvitations] = useState<any[]>([]);
  const [invitationModalVisible, setInvitationModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedInvitation, setSelectedInvitation] = useState<any>(null);

  const loadInvitations = async () => {
    try {
      const data = await invitationService.getInvitations();
      setInvitations(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadInvitations();
  }, []);

  const handleSave = (transaction: Transaction) => {
    if (transaction.id) {
      setTransactions((prev) =>
        prev.map((t) => (t.id === transaction.id ? { ...t, ...transaction } : t))
      );
    } else {
      setTransactions((prev) => [...prev, { ...transaction, id: Date.now().toString() }]);
    }
  };

  const loadAllTransactions = async () => {
    if (!activeWalletId) return;
    try {
      const data: Transaction[] = await transactionService.getAllTransactions(activeWalletId);
      setAllTransactions(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAllTransactions();
  }, [activeWalletId]);

  const calculateDateRange = () => {
    let from = dayjs();
    let to = dayjs();

    switch (filter) {
      case 'Day':
        from = to = dayjs();
        break;
      case 'Week':
        from = dayjs().startOf('week');
        to = dayjs().endOf('week');
        break;
      case 'Month':
        from = dayjs().startOf('month');
        to = dayjs().endOf('month');
        break;
      case 'Year':
        from = dayjs().startOf('year');
        to = dayjs().endOf('year');
        break;
      case 'Range':
        from = dayjs(fromDate);
        to = dayjs(toDate);
        break;
    }

    return { from: from.format('YYYY-MM-DD'), to: to.format('YYYY-MM-DD') };
  };

  const loadTransactions = async () => {
    if (!activeWalletId) return;
    setLoading(true);
    try {
      const { from, to } = calculateDateRange();
      const data = await transactionService.getTransactions(activeWalletId, from, to);
      setTransactions(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, [activeWalletId, filter, fromDate, toDate]);

  const totalIncome = transactions
    .filter((t) => t.type === 'Income')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'Expense')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const currentBalance =
    allTransactions.filter((t) => t.type === 'Income').reduce((s, t) => s + parseFloat(t.amount), 0) -
    allTransactions.filter((t) => t.type === 'Expense').reduce((s, t) => s + parseFloat(t.amount), 0);

  const onChangeFrom = (event: any, selectedDate?: Date) => {
    if (Platform.OS !== 'ios') setShowFromPicker(false);
    if (selectedDate) setFromDate(selectedDate);
  };

  const onChangeTo = (event: any, selectedDate?: Date) => {
    if (Platform.OS !== 'ios') setShowToPicker(false);
    if (selectedDate) setToDate(selectedDate);
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.subTitle}>Dompet Aktif</Text>
            <Text style={styles.title}>{activeWallet?.name ?? 'Your Wallet'}</Text>
          </View>
          <TouchableOpacity onPress={() => setInvitationModalVisible(true)} style={styles.bellContainer}>
            <Bell color={colors.purple} size={26} />
            {invitations.length > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{invitations.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Saldo Saat Ini</Text>
          <Text style={styles.balance}>{formatCurrency(String(currentBalance))}</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {(['Day', 'Week', 'Month', 'Year', 'Range'] as const).map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterButton, filter === f && styles.filterButtonActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={filter === f ? styles.filterTextActive : styles.filterText}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {filter === 'Range' && (
          <View style={styles.rangeContainer}>
            {Platform.OS === 'web' ? (
              <>
                <Text>From:</Text>
                <input
                  type="date"
                  value={dayjs(fromDate).format('YYYY-MM-DD')}
                  onChange={(e) => setFromDate(new Date(e.target.value))}
                  style={styles.webDateInput}
                />
                <Text>To:</Text>
                <input
                  type="date"
                  value={dayjs(toDate).format('YYYY-MM-DD')}
                  onChange={(e) => setToDate(new Date(e.target.value))}
                  style={styles.webDateInput}
                />
              </>
            ) : (
              <>
                <Button
                  title={`From: ${dayjs(fromDate).format('DD MMM YYYY')}`}
                  onPress={() => setShowFromPicker(true)}
                />
                {showFromPicker && (
                  <DateTimePicker value={fromDate} mode="date" display="calendar" onChange={onChangeFrom} />
                )}
                <Button
                  title={`To: ${dayjs(toDate).format('DD MMM YYYY')}`}
                  onPress={() => setShowToPicker(true)}
                />
                {showToPicker && (
                  <DateTimePicker value={toDate} mode="date" display="calendar" onChange={onChangeTo} />
                )}
              </>
            )}
            <Button title="Terapkan" onPress={loadTransactions} />
          </View>
        )}
      </View>

      {/* STATISTIC */}
      <View style={styles.statContainer}>
        <View style={[styles.statCard, { borderColor: '#22c55e' }]}>
          <Text style={styles.statLabel}>Income ({filter})</Text>
          <Text style={[styles.statValue, { color: '#22c55e' }]}>{formatCurrency(String(totalIncome))}</Text>
        </View>
        <View style={[styles.statCard, { borderColor: '#ef4444' }]}>
          <Text style={styles.statLabel}>Expense ({filter})</Text>
          <Text style={[styles.statValue, { color: '#ef4444' }]}>{formatCurrency(String(totalExpense))}</Text>
        </View>
      </View>

      {/* TRANSACTION LIST */}
      <Text style={styles.subtitle}>Detail Transaksi</Text>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 90 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.transactionCard}
              onPress={() => {
                setSelectedTransaction(item);
                setModalVisible(true);
              }}
            >
              <View style={styles.iconWrapper}>
                {item.type === 'Income' ? (
                  <ArrowDownCircle size={24} color="#22c55e" />
                ) : (
                  <ArrowUpCircle size={24} color="#ef4444" />
                )}
              </View>
              <View style={styles.transactionInfo}>
                <Text style={styles.transactionTitle}>{item.description}</Text>
                <Text style={styles.transactionDate}>{dayjs(item.date).format('DD MMM YYYY')}</Text>
              </View>
              <Text
                style={[
                  styles.transactionAmount,
                  item.type === 'Income' ? styles.incomeText : styles.expenseText,
                ]}
              >
                {item.type === 'Income' ? `+ ${formatCurrency(item.amount)}` : `- ${formatCurrency(item.amount)}`}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}

      {/* FAB ADD */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          setSelectedTransaction(null);
          setModalVisible(true);
        }}
      >
        <Plus color="#fff" size={28} />
      </TouchableOpacity>

      {/* Modal Transaksi */}
      <TransactionFormModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSuccess={() => {
          loadTransactions();
          loadAllTransactions();
        }}
        transaction={selectedTransaction}
        walletId={activeWalletId ?? ''}
      />

      {/* Modal Undangan */}
      <Modal
        visible={invitationModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setInvitationModalVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.closeButton} onPress={() => setInvitationModalVisible(false)}>
              <MaterialCommunityIcons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Undangan Dompet</Text>
            {invitations.length === 0 ? (
              <Text style={styles.emptyText}>Tidak ada undangan.</Text>
            ) : (
              invitations.map((inv) => (
                <TouchableOpacity
                  key={inv.id}
                  style={styles.invitationItem}
                  onPress={() => {
                    setSelectedInvitation(inv);
                    setInvitationModalVisible(false);
                    setDetailModalVisible(true);
                  }}
                >
                  <Text style={styles.invitationWallet}>{inv.wallet.name}</Text>
                  <Text style={styles.invitationFrom}>Dari: {inv.invited_by.display_name}</Text>
                </TouchableOpacity>
              ))
            )}
          </View>
        </View>
      </Modal>

      {/* Modal Detail Undangan */}
      <Modal
        visible={detailModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailModalVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.closeButton} onPress={() => setDetailModalVisible(false)}>
              <MaterialCommunityIcons name="close" size={24} color="#333" />
            </TouchableOpacity>

            <Text style={styles.modalTitle}>Detail Undangan</Text>

            {selectedInvitation ? (
              <>
                <Text style={styles.infoText}>
                  <Text style={styles.label}>Dompet:</Text> {selectedInvitation.wallet.name}
                </Text>
                <Text style={styles.infoText}>
                  <Text style={styles.label}>Diundang oleh:</Text> {selectedInvitation.invited_by.display_name}
                </Text>
                <Text style={styles.infoText}>
                  <Text style={styles.label}>Email:</Text> {selectedInvitation.email}
                </Text>

                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[styles.btn, styles.declineBtn]}
                    onPress={async () => {
                      await invitationService.declineInvitation(selectedInvitation.id);
                      setDetailModalVisible(false);
                      loadInvitations();
                    }}
                  >
                    <Text style={styles.btnText}>Tolak</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.btn, styles.acceptBtn]}
                    onPress={async () => {
                      await invitationService.acceptInvitation(selectedInvitation.id);
                      setDetailModalVisible(false);
                      loadInvitations();
                    }}
                  >
                    <Text style={styles.btnText}>Terima</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <Text style={styles.emptyText}>Tidak ada undangan yang dipilih.</Text>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9fb' },
  header: { padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#eee' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bellContainer: { position: 'relative' },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 6 },
  subTitle: { fontSize: 14, fontWeight: '600', color: '#666' },
  balanceCard: {
    backgroundColor: colors.purple,
    padding: 20,
    borderRadius: 12,
    marginTop: 10,
  },
  balanceLabel: { color: '#fff', opacity: 0.8 },
  balance: { color: '#fff', fontWeight: 'bold', fontSize: 24 },
  filterRow: { flexDirection: 'row', marginTop: 14 },
  filterButton: { backgroundColor: '#eee', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, marginRight: 8 },
  filterButtonActive: { backgroundColor: colors.purple },
  filterText: { color: '#444' },
  filterTextActive: { color: '#fff', fontWeight: '600' },
  rangeContainer: { marginTop: 12, flexDirection: 'column', gap: 6 },
  webDateInput: { padding: 8, borderWidth: 1, borderColor: '#ccc', borderRadius: 6, marginBottom: 8 },
  statContainer: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, marginTop: 16 },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#fff',
    marginHorizontal: 5,
    borderWidth: 1,
  },
  statLabel: { fontSize: 14, color: '#6b7280' },
  statValue: { fontSize: 18, fontWeight: 'bold', marginTop: 4 },
  subtitle: { fontWeight: 'bold', marginTop: 20, paddingHorizontal: 16, fontSize: 16 },
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  iconWrapper: { marginRight: 12 },
  transactionInfo: { flex: 1 },
  transactionTitle: { fontSize: 14, fontWeight: '600' },
  transactionDate: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  transactionAmount: { fontSize: 14, fontWeight: 'bold', textAlign: 'right', minWidth: 90 },
  incomeText: { color: '#22c55e' },
  expenseText: { color: '#ef4444' },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: colors.purple,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  invitationItem: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  invitationWallet: { fontWeight: 'bold', fontSize: 15 },
  invitationFrom: { fontSize: 13, color: '#666' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', borderRadius: 12, padding: 20, width: '85%', minHeight: 250, position: 'relative' },
  closeButton: { position: 'absolute', top: 10, right: 10, padding: 5 },
  modalTitle: { fontSize: 18, fontWeight: '600', marginBottom: 20, textAlign: 'center' },
  infoText: { fontSize: 15, marginBottom: 8 },
  label: { fontWeight: 'bold', color: '#444' },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 30 },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginHorizontal: 5 },
  declineBtn: { backgroundColor: '#e74c3c' },
  acceptBtn: { backgroundColor: '#27ae60' },
  btnText: { color: '#fff', fontWeight: '600' },
  emptyText: { textAlign: 'center', color: '#777', marginTop: 40, fontSize: 14 },
});
