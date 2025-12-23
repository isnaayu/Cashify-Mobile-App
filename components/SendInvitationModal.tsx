import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Modal, ActivityIndicator } from 'react-native';
import colors from '@/theme/colors';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSend: (email: string) => Promise<void>;
}

export default function SendInvitationModal({ visible, onClose, onSend }: Props) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showErrorModal, setShowErrorModal] = useState(false);

  const handleSend = async () => {
    if (!email) return;
    try {
      setLoading(true);
      await onSend(email);
      setEmail('');
      onClose();
    } catch (err: any) {
      const message = err?.response?.data?.error || 'Terjadi kesalahan saat mengirim undangan';
      setErrorMessage(message);
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Modal Utama */}
      <Modal visible={visible} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.title}>Kirim Undangan</Text>
            <TextInput
              placeholder="Masukkan email"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <View style={styles.actions}>
              <TouchableOpacity onPress={onClose} style={[styles.button, styles.cancel]}>
                <Text style={styles.cancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSend} style={[styles.button, styles.send]} disabled={loading}>
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.sendText}>Kirim</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Error */}
      <Modal visible={showErrorModal} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.errorModal}>
            <Text style={styles.errorTitle}>Gagal Mengirim</Text>
            <Text style={styles.errorMessage}>{errorMessage}</Text>
            <TouchableOpacity
              onPress={() => setShowErrorModal(false)}
              style={[styles.button, styles.closeButton]}
            >
              <Text style={styles.closeText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modal: { backgroundColor: '#fff', width: '85%', padding: 20, borderRadius: 10 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 14 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 14 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  button: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  cancel: { backgroundColor: '#eee' },
  send: { backgroundColor: colors.purple },
  cancelText: { color: '#333' },
  sendText: { color: '#fff', fontWeight: '600' },

  // Error Modal
  errorModal: { backgroundColor: '#fff', width: '80%', padding: 20, borderRadius: 10, alignItems: 'center' },
  errorTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#ef4444' },
  errorMessage: { textAlign: 'center', marginBottom: 16, color: '#444' },
  closeButton: { backgroundColor: '#ef4444' },
  closeText: { color: '#fff', fontWeight: '600' },
});
