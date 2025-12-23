import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import colors from '@/theme/colors';
import { useAuth } from '@/context/AuthContext';
import { userService } from '@/services/userService';
import { authService } from '@/services/authService';
import { useRouter } from 'expo-router';

const formatDate = (isoString?: string) => {
  if (!isoString) return '-';
  const date = new Date(isoString);
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // === OTP Related ===
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpStatus, setOtpStatus] = useState<string | null>(null);
  const [otpLoading, setOtpLoading] = useState(false);

  const fetchUser = async () => {
    if (!user?.id) return;
    try {
      const data = await userService.getUserById(user.id);
      setDisplayName(data.display_name);
    } catch (err) {
      console.error('Gagal mengambil user:', err);
    }
  };

  const handleSave = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      await userService.updateDisplayName(user.id, displayName);
      setShowSuccessModal(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      await userService.deleteAccount(user.id);
      await logout();
      router.replace('/login');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
    }
  };

  // === OTP handlers ===
  const handleSendOtp = async () => {
    if (!user?.id) return;
    try {
      const res = await authService.resendOtp(user.id);
      setOtpStatus(res.message);
    } catch (e) {
      setOtpStatus('Gagal mengirim OTP.');
    }
  };

  const handleVerifyOtp = async () => {
    if (!user?.id) return;
    setOtpLoading(true);
    try {
      const otpCode = otp.join('');
      const res = await authService.verifyOtp(user.id, otpCode);
      setOtpStatus(res.message);

      if (res.message.toLowerCase().includes('berhasil')) {
        setTimeout(() => {
          setShowOtpModal(false);
          router.replace('./ProfileScreen');

        }, 1000);
      }
    } catch (e) {
      setOtpStatus('Verifikasi OTP gagal. Silakan coba lagi.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleOtpChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text.replace(/[^0-9]/g, '');
    setOtp(newOtp);
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <ScrollView style={styles.container}>
      {/* Tombol Back */}
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color={colors.purple} />
      </TouchableOpacity>

      {/* Header */}
      <View style={styles.header}>
        <MaterialCommunityIcons
          name="account-circle"
          size={100}
          color={colors.purple}
        />
        <Text style={styles.name}>{displayName || '-'}</Text>
        <Text style={styles.email}>{user?.email ?? '-'}</Text>
      </View>

      {/* Card Info */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Informasi Akun</Text>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Email Verified</Text>
          <Text style={styles.value}>
            {user?.is_email_verified ? 'Ya' : 'Tidak'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Status Langganan</Text>
          <Text style={styles.value}>{user?.subscription_status ?? '-'}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Bergabung Sejak</Text>
          <Text style={styles.value}>{formatDate(user?.created_at)}</Text>
        </View>

        {/* Tombol verifikasi email */}
        {!user?.is_email_verified && (
          <TouchableOpacity
            style={styles.verifyBtn}
            onPress={() => {
              setShowOtpModal(true);
              handleSendOtp();
            }}
          >
            <Text style={styles.verifyText}>Verifikasi Email</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Edit Display Name */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Edit Nama Tampilan</Text>
        <TextInput
          style={styles.input}
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="Nama Tampilan"
        />
        <TouchableOpacity
          style={[styles.saveBtn, loading && { opacity: 0.6 }]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveText}>Simpan Perubahan</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Hapus Akun */}
      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={() => setShowDeleteModal(true)}
      >
        <Text style={styles.deleteText}>Hapus Akun</Text>
      </TouchableOpacity>

      {/* === Modal OTP === */}
      <Modal visible={showOtpModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.otpBox}>
            {/* Close Icon */}
            <TouchableOpacity
              style={styles.closeIcon}
              onPress={() => setShowOtpModal(false)}
            >
              <Ionicons name="close" size={22} color="#555" />
            </TouchableOpacity>

            <Text style={styles.modalTitle}>Verifikasi OTP</Text>
            <Text style={styles.modalDesc}>
              Masukkan kode OTP yang telah dikirim ke email kamu.
            </Text>

            <View style={styles.otpContainer}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  style={styles.otpInput}
                  keyboardType="numeric"
                  maxLength={1}
                  value={digit}
                  onChangeText={(text) => handleOtpChange(text, index)}
                />
              ))}
            </View>

            {otpStatus && (
              <Text
                style={[
                  styles.otpStatus,
                  otpStatus.toLowerCase().includes('berhasil')
                    ? { color: 'green' }
                    : { color: 'red' },
                ]}
              >
                {otpStatus}
              </Text>
            )}

            <TouchableOpacity
              style={[styles.saveBtn, otpLoading && { opacity: 0.6 }]}
              onPress={handleVerifyOtp}
              disabled={otpLoading}
            >
              {otpLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveText}>Verifikasi</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={handleSendOtp}>
              <Text style={styles.resendText}>Kirim Ulang OTP</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal Konfirmasi Delete */}
      <Modal visible={showDeleteModal} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.confirmBox}>
            <Text style={styles.confirmText}>
              Yakin ingin menghapus akun ini?
            </Text>
            <View style={styles.confirmActions}>
              <TouchableOpacity
                onPress={() => setShowDeleteModal(false)}
                style={styles.cancelModalBtn}
              >
                <Text style={styles.cancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleDeleteAccount}
                style={styles.confirmModalBtn}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.deleteTextModal}>Hapus</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Berhasil Update */}
      <Modal visible={showSuccessModal} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.successBox}>
            <Text style={styles.successText}>Nama berhasil diperbarui ✅</Text>
            <TouchableOpacity
              onPress={() => setShowSuccessModal(false)}
              style={styles.okBtn}
            >
              <Text style={styles.okText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7f7f7', padding: 16 },
  backBtn: { marginBottom: 10 },
  header: { alignItems: 'center', marginBottom: 20 },
  name: { fontSize: 22, fontWeight: 'bold', marginTop: 10 },
  email: { fontSize: 14, color: '#777', marginTop: 4 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  label: { fontSize: 16, color: '#555' },
  value: { fontSize: 16, fontWeight: '600', color: colors.purple },
  verifyBtn: {
    backgroundColor: colors.purple,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  verifyText: { color: '#fff', fontWeight: '600', textAlign: 'center' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  saveBtn: {
    backgroundColor: colors.purple,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveText: { color: '#fff', textAlign: 'center', fontWeight: 'bold' },
  deleteBtn: {
    padding: 14,
    backgroundColor: '#fee2e2',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ef4444',
    marginTop: 10,
  },
  deleteText: {
    color: '#ef4444',
    textAlign: 'center',
    fontWeight: '600',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  otpBox: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    position: 'relative',
  },
  closeIcon: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
  modalDesc: { textAlign: 'center', color: '#555', marginVertical: 10 },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 15,
  },
  otpInput: {
    width: 45,
    height: 55,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    textAlign: 'center',
    fontSize: 20,
    color: '#000',
  },
  resendText: {
    color: colors.purple,
    textAlign: 'center',
    marginTop: 12,
    fontWeight: '600',
  },
  otpStatus: {
    textAlign: 'center',
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  confirmBox: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    elevation: 5,
  },
  confirmText: { fontSize: 16, marginBottom: 12, textAlign: 'center' },
  confirmActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  cancelModalBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  confirmModalBtn: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  deleteTextModal: { color: '#fff', fontWeight: '600' },
  cancelText: { color: '#555' },
  successBox: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
  },
  successText: { fontSize: 16, marginBottom: 12, textAlign: 'center' },
  okBtn: {
    backgroundColor: colors.purple,
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 8,
  },
  okText: { color: '#fff', fontWeight: '600' },
});
