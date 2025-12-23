import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { walletService } from "@/services/walletService";
import colors from "@/theme/colors";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import WalletFormModal from "@/components/WalletFormModal";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";
import { useAuth } from '@/context/AuthContext';
import { useWallet } from '@/context/WalletContext';
import SendInvitationModal from '@/components/SendInvitationModal';
import { invitationService } from '@/services/invitationService';
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";

interface Wallet {
  id: string;
  name: string;
  current_balance: string;
  privacy: string;
  member_count: number;
  members_count: number;
  admin_id: string;
}

export default function WalletScreen() {

  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const {activeWalletId, setActiveWalletId, wallets, setWallets } = useWallet();

  const [formVisible, setFormVisible] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<Wallet | null>(null);

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [inviteModalVisible, setInviteModalVisible] = useState(false);
const [inviteWalletId, setInviteWalletId] = useState<string | null>(null);

  const loadWallets = async () => {
    try {
      setLoading(true);
      const data = await walletService.getWallets();
      setWallets(data);
      if (!activeWalletId && data.length > 0) setActiveWalletId(data[0].id);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
  useCallback(() => {
    loadWallets();
  }, [])
);

  const openAddModal = () => {
    setSelectedWallet(null); 
    setFormVisible(true);
  };

  const openEditModal = (wallet: Wallet) => {
    setSelectedWallet(wallet);
    setFormVisible(true);
  };

  const openDeleteModal = (id: string) => {
    setDeleteId(id);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await walletService.deleteWallet(deleteId);
      await loadWallets();
    } finally {
      setDeleteModalVisible(false);
      setDeleteId(null);
    }
  };

  const formatCurrency = (value: string) =>
    parseFloat(value || "0").toLocaleString("id-ID", {
      style: "currency",
      currency: "IDR",
    });

    const openInviteModal = (id: string) => {
  setInviteWalletId(id);
  setInviteModalVisible(true);
};

const handleSendInvite = async (email: string) => {
  if (!inviteWalletId) return;
  await invitationService.sendInvitation(inviteWalletId, email);
};

  return (
    <View style={styles.container}>
      <ScrollView>
        <Text style={styles.title}>Dompet Saya</Text>

        {loading ? (
          <ActivityIndicator color={colors.purple} size="large" />
        ) : (
          wallets.map((item) => {
            const isActive = item.id === activeWalletId;
            const isPrivate = item.privacy === "Private";
            const isAdmin = user?.id === item.admin_id;

            return (
              <View
                key={item.id}
                style={[
                  styles.walletCard,
                  isActive ? styles.walletActive : styles.walletInactive,
                ]}
              >
                <TouchableOpacity
                  onPress={() => setActiveWalletId(item.id)}
                  style={{ flex: 1 }}
                >
                  <View style={styles.walletHeader}>
                    <Text style={styles.walletName}>{item.name}</Text>
                    {isPrivate && (
                      <MaterialCommunityIcons
                        name="lock-outline"
                        size={16}
                        color={colors.red}
                        style={{ marginLeft: 5 }}
                      />
                    )}
                    {isActive && (
                      <Text style={styles.activeTag}>(Aktif)</Text>
                    )}
                  </View>
                  <Text style={styles.balance}>
                    {formatCurrency(item.current_balance)}
                  </Text>
                  <Text style={styles.memberCount}>
                    {item.member_count + item.members_count} Pengguna
                  </Text>
                </TouchableOpacity>

                {isAdmin && (
                  <View style={styles.iconContainer}>
                    <TouchableOpacity onPress={() => openEditModal(item)}>
                      <MaterialCommunityIcons
                        name="pencil-outline"
                        size={20}
                        color={colors.purple}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => openDeleteModal(item.id)}>
                      <MaterialCommunityIcons
                        name="trash-can-outline"
                        size={20}
                        color={colors.red}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => openInviteModal(item.id)}>
                      <MaterialCommunityIcons
                        name="email-plus-outline"
                        size={20}
                        color={colors.purple}
                      />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}

        <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
          <MaterialCommunityIcons name="plus" size={20} color="#fff" />
          <Text style={styles.addButtonText}>Tambah Dompet Baru</Text>
        </TouchableOpacity>
      </ScrollView>

      <WalletFormModal
        visible={formVisible}
        onClose={() => setFormVisible(false)}
        onSuccess={loadWallets}
        initialData={selectedWallet ?? undefined}
      />

      <DeleteConfirmModal
        visible={deleteModalVisible}
        onClose={() => setDeleteModalVisible(false)}
        onConfirm={confirmDelete}
      />

      <SendInvitationModal
        visible={inviteModalVisible}
        onClose={() => setInviteModalVisible(false)}
        onSend={handleSendInvite}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  walletCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
  },
  walletActive: { backgroundColor: "#F3EDFF", borderColor: colors.purple, borderWidth: 1 },
  walletInactive: { backgroundColor: "#f9f9f9" },
  walletHeader: { flexDirection: "row", alignItems: "center" },
  walletName: { fontWeight: "bold", fontSize: 15 },
  activeTag: { fontSize: 12, color: colors.purple, marginLeft: 6 },
  balance: { fontSize: 14, marginTop: 4 },
  memberCount: { fontSize: 12, color: "#777" },
  iconContainer: { flexDirection: "row", gap: 10, marginLeft: 8 },
  addButton: {
    backgroundColor: colors.purple,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 20,
  },
  addButtonText: { color: "#fff", marginLeft: 8, fontWeight: "600" },
});
