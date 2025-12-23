import React from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import colors from "@/theme/colors";

interface Props {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeleteConfirmModal({ visible, onClose, onConfirm }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.box}>
          <Text style={styles.title}>Hapus Dompet</Text>
          <Text style={styles.subtitle}>
            Yakin ingin menghapus dompet ini?
          </Text>

          <View style={styles.actions}>
            <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
              <Text style={{ color: "#555" }}>Batal</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onConfirm} style={styles.deleteButton}>
              <Text style={{ color: "#fff" }}>Hapus</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "center", backgroundColor: "#00000088", padding: 20 },
  box: { backgroundColor: "#fff", borderRadius: 14, padding: 20 },
  title: { fontSize: 18, fontWeight: "700", marginBottom: 8 },
  subtitle: { fontSize: 14, color: "#555", marginBottom: 16 },
  actions: { flexDirection: "row", justifyContent: "flex-end", gap: 10 },
  cancelButton: { padding: 10 },
  deleteButton: { backgroundColor: colors.red, padding: 10, borderRadius: 8 },
});
