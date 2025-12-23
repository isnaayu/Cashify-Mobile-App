import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { authService } from '@/services/authService';
import colors from '@/theme/colors';

export default function OtpScreen() {
  const router = useRouter();
  const { userId, email } = useLocalSearchParams<{ userId: string, email: string}>();

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const inputs = useRef<TextInput[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  const handleChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);
    if (text && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleVerify = async () => {
    try {
      const code = otp.join('');
      const res = await authService.verifyOtp(userId as string, code);
      setModalMessage(res.message);
      setModalVisible(true);
      setTimeout(() => {
        setModalVisible(false);
        router.replace('/(tabs)');
      }, 1500);
    } catch {
      alert('Kode OTP salah atau kadaluarsa');
    }
  };

  const handleResend = async () => {
    try {
      const res = await authService.resendOtp(userId);
      setModalMessage(res.message);
      setModalVisible(true);
      setTimeout(() => setModalVisible(false), 1500);
    } catch {
      alert('Gagal mengirim ulang OTP');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <Text style={styles.title}>Verifikasi Email</Text>
      <Text style={styles.subtitle}>Masukkan kode OTP yang dikirim ke:</Text>
      <Text style={styles.email}>{email}</Text>

      <View style={styles.otpContainer}>
  {otp.map((value, index) => (
    <TextInput
      key={index}
      ref={(ref) => {
        if (ref) inputs.current[index] = ref;
      }}
      style={styles.otpInput}
      keyboardType="numeric"
      maxLength={1}
      value={value}
      onChangeText={(text) => handleChange(text, index)}
    />
  ))}
</View>


      <TouchableOpacity style={styles.button} onPress={handleVerify}>
        <Text style={styles.buttonText}>Verifikasi</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={handleResend}>
        <Text style={styles.resendText}>Kirim Ulang OTP</Text>
      </TouchableOpacity>

      {/* Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalBox}>
            <Text style={styles.modalText}>{modalMessage}</Text>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.purple,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#444',
    textAlign: 'center',
  },
  email: {
    fontSize: 16,
    color: colors.purple,
    fontWeight: '600',
    marginBottom: 24,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 28,
    gap: 10,
  },
  otpInput: {
    width: 48,
    height: 56,
    backgroundColor: '#fff',
    borderRadius: 10,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '600',
  },
  button: {
    backgroundColor: colors.purple,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    width: '80%',
    marginTop: 8,
  },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  resendText: {
    marginTop: 16,
    color: colors.purple,
    fontWeight: '600',
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
  },
  modalText: {
    fontSize: 16,
    color: colors.purple,
    fontWeight: '600',
    textAlign: 'center',
  },
});
