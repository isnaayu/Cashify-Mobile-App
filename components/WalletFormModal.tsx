// src/components/WalletFormModal.tsx
import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '@/theme/colors';
import { walletService } from '@/services/walletService';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: any;
}

export default function WalletFormModal({ visible, onClose, onSuccess, initialData }: Props) {
  const [name, setName] = useState(initialData?.name || '');
  const [privacy, setPrivacy] = useState<'Private' | 'Public'>(initialData?.privacy || 'Private');

  const handleSave = async () => {
    if (!name.trim()) return;
    try {
      if (initialData) {
        await walletService.updateWallet(initialData.id, { name, privacy });
      } else {
        await walletService.createWallet({ name, privacy });
      }
      await Promise.resolve(onSuccess());
      onClose();
    } catch (err: any) {
      console.error('Error saving wallet:', err?.message || err);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.box}>
          <Text style={styles.title}>
            {initialData ? 'Edit Dompet' : 'Tambah Dompet'}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Nama dompet"
            value={name}
            onChangeText={setName}
          />

          <View style={styles.privacyContainer}>
            <TouchableOpacity
              style={[styles.privacyButton, privacy === 'Private' && styles.privacyActive]}
              onPress={() => setPrivacy('Private')}>
              <Text style={[styles.privacyText, privacy === 'Private' && styles.privacyTextActive]}>
                Private
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.privacyButton, privacy === 'Public' && styles.privacyActive]}
              onPress={() => setPrivacy('Public')}>
              <Text style={[styles.privacyText, privacy === 'Public' && styles.privacyTextActive]}>
                Public
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
              <Text style={{ color: colors.red }}>Batal</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
              <Text style={{ color: '#fff', fontWeight: '600' }}>
                {initialData ? 'Update' : 'Simpan'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: '#00000077', justifyContent: 'center', padding: 20 },
  box: { backgroundColor: '#fff', borderRadius: 16, padding: 20 },
  title: { fontSize: 18, fontWeight: '700', textAlign: 'center', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 16 },
  privacyContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  privacyButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingVertical: 10,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  privacyActive: { backgroundColor: colors.purple + '15', borderColor: colors.purple },
  privacyText: { color: '#555' },
  privacyTextActive: { color: colors.purple, fontWeight: '600' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  cancelButton: { padding: 10 },
  saveButton: {
    backgroundColor: colors.purple,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
});
