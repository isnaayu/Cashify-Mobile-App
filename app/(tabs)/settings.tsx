import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import colors from '@/theme/colors';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'expo-router';

export default function SettingsScreen() {
    const { logout } = useAuth();
    const router = useRouter();
    const [showModal, setShowModal] = useState(false);
     const handleLogout = async () => {
    setShowModal(false);
    await logout();
    router.replace('/(auth)/login');
  };
  const menu = [
    { icon: 'person-circle-outline', text: 'Profil & Akun' , onPress: () => router.push('/pages/ProfileScreen') },
    { icon: 'notifications-outline', text: 'Notifikasi & Reminder' },
    { icon: 'list-outline', text: 'Manajemen Kategori' , onPress: () => router.push('/pages/CategoryManagementScreen') }, 
    { icon: 'card-outline', text: 'Langganan (Premium)' },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pengaturan</Text>
      {menu.map((m, i) => (
        <TouchableOpacity key={i} style={styles.menuItem} onPress={m.onPress} >
          <Ionicons  name={m.icon as any} size={22} color={colors.purple} />
          <Text style={styles.menuText}>{m.text}</Text>
        </TouchableOpacity>
      ))}
      <TouchableOpacity style={styles.logout} onPress={() => setShowModal(true)}>
        <Ionicons name="log-out-outline" size={22} color={colors.red}  />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <Modal transparent visible={showModal} animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Yakin mau logout?</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setShowModal(false)}>
                <Text style={styles.cancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmButton} onPress={handleLogout}>
                <Text style={styles.confirmText}>Ya, Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fff', flex: 1 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  menuText: { marginLeft: 10, fontSize: 16 },
  logout: { flexDirection: 'row', alignItems: 'center', marginTop: 20 },
  logoutText: { color: colors.red, marginLeft: 10, fontWeight: 'bold' },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '80%',
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  cancelButton: { padding: 10 },
  confirmButton: {
    backgroundColor: colors.purple,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
  },
  cancelText: { color: colors.textDark },
  confirmText: { color: '#fff', fontWeight: 'bold' },
});
