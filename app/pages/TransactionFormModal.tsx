import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Platform,
} from "react-native";
import { ArrowUpCircle, ArrowDownCircle, Trash2 } from "lucide-react-native";
import { transactionService } from "@/services/transactionService";
import { categoryService } from "@/services/categoryService";
import { Picker } from "@react-native-picker/picker";
import DatePickerField from "@/components/DatePickerField";

interface TransactionFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  transaction?: any;
  walletId: string;
}

export default function TransactionFormModal({
  visible,
  onClose,
  onSuccess,
  transaction,
  walletId,
}: TransactionFormModalProps) {
  const [type, setType] = useState<"Income" | "Expense">("Income");
  const [categories, setCategories] = useState<any[]>([]);
  const [categoryId, setCategoryId] = useState<string>("");

  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date());
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await categoryService.getCategories();
      setCategories(data);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  useEffect(() => {
    if (transaction) {
      setType(transaction.type);
      setCategoryId(transaction.category_id);
      setAmount(transaction.amount.toString());
      setDescription(transaction.description);
      setDate(new Date(transaction.date));
    } else {
      resetForm();
    }
  }, [transaction]);

  const resetForm = () => {
    setType("Income");
    setCategoryId("");
    setAmount("");
    setDescription("");
    setDate(new Date());
  };

  const handleSave = async () => {
    const payload = {
      wallet_id: walletId,
      type,
      category_id: categoryId,
      amount: Number(amount),
      description,
      date: date.toISOString(),
    };

    if (transaction) {
      await transactionService.updateTransaction(transaction.id, payload);
    } else {
      await transactionService.addTransaction(payload);
    }

    onSuccess();
    onClose();
    resetForm();
  };

  const handleDelete = async () => {
    if (!transaction) return;
    await transactionService.deleteTransaction(transaction.id);
    setShowConfirmDelete(false);
    onSuccess();
    onClose();
    resetForm();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>
            {transaction ? "Update Transaksi" : "Tambah Transaksi"}
          </Text>

          {/* Type Switch */}
          <View style={styles.typeSwitch}>
            <TouchableOpacity
              style={[
                styles.typeBtn,
                type === "Income" && styles.typeBtnActiveIncome,
              ]}
              onPress={() => setType("Income")}
            >
              <ArrowDownCircle color={type === "Income" ? "#22c55e" : "#aaa"} />
              <Text style={styles.typeText}>Income</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.typeBtn,
                type === "Expense" && styles.typeBtnActiveExpense,
              ]}
              onPress={() => setType("Expense")}
            >
              <ArrowUpCircle color={type === "Expense" ? "#ef4444" : "#aaa"} />
              <Text style={styles.typeText}>Expense</Text>
            </TouchableOpacity>
          </View>

          {/* Category Picker */}
          {/* <View style={styles.inputWrapper}>
            <Picker
              selectedValue={categoryId}
              onValueChange={(itemValue) => setCategoryId(itemValue)}
              mode={Platform.OS === "ios" ? "dialog" : "dropdown"}
              style={styles.picker}
              dropdownIconColor="#888"
            >
              <Picker.Item label="Pilih Kategori" value="" />
              {categories.map((cat) => (
                <Picker.Item key={cat.id} label={cat.name} value={cat.id} />
              ))}
            </Picker>
          </View> */}
          {/* Form Inputs */} 
          <Picker selectedValue={categoryId} onValueChange={(itemValue) => setCategoryId(itemValue)} style={styles.input} > <Picker.Item label="Pilih Kategori" value="" /> {categories.map((cat) => ( <Picker.Item key={cat.id} label={cat.name} value={cat.id} /> ))} </Picker>


          <TextInput
            style={styles.input}
            placeholder="Jumlah"
            value={amount}
            keyboardType="numeric"
            onChangeText={setAmount}
          />

          <TextInput
            style={styles.input}
            placeholder="Deskripsi"
            value={description}
            onChangeText={setDescription}
          />

          <DatePickerField
            label="Tanggal Transaksi"
            value={date}
            onChange={setDate}
          />

          {/* Action Buttons */}
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveText}>
              {transaction ? "Update" : "Simpan"}
            </Text>
          </TouchableOpacity>

          {transaction && (
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => setShowConfirmDelete(true)}
            >
              <Trash2 color="#ef4444" />
              <Text style={styles.deleteText}>Hapus</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
            <Text style={styles.cancelText}>Batal</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal Konfirmasi Delete */}
      {showConfirmDelete && (
        <Modal
          visible={showConfirmDelete}
          transparent
          animationType="fade"
          onRequestClose={() => setShowConfirmDelete(false)}
        >
          <View style={styles.overlay}>
            <View style={styles.confirmBox}>
              <Text style={styles.confirmText}>
                Yakin ingin menghapus transaksi ini?
              </Text>
              <View style={styles.confirmActions}>
                <TouchableOpacity onPress={() => setShowConfirmDelete(false)}>
                  <Text style={styles.cancelText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleDelete}>
                  <Text style={styles.deleteText}>Hapus</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    elevation: 5,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  typeSwitch: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 10,
  },
  typeBtn: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
  },
  typeBtnActiveIncome: {
    borderColor: "#22c55e",
    backgroundColor: "#dcfce7",
  },
  typeBtnActiveExpense: {
    borderColor: "#ef4444",
    backgroundColor: "#fee2e2",
  },
  typeText: { marginLeft: 6 },

  pickerContainer: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginVertical: 6,
    overflow: "hidden",
  },
  picker: {
    width: "100%",
    height: 48,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginVertical: 6,
  },

  saveBtn: {
    backgroundColor: "#3b82f6",
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  saveText: { color: "#fff", textAlign: "center", fontWeight: "bold" },
  deleteBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: "#ef4444",
    borderRadius: 8,
  },
  deleteText: { color: "#ef4444", marginLeft: 6 },
  cancelBtn: { marginTop: 10 },
  cancelText: { textAlign: "center", color: "#555" },
  confirmBox: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 16,
    elevation: 5,
  },
  confirmText: { fontSize: 16, marginBottom: 12, textAlign: "center" },
  confirmActions: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 10,
  },
  inputWrapper: {
  borderWidth: 1,
  borderColor: "#ccc",
  borderRadius: 8,
  marginVertical: 6,
  height: 48,
  justifyContent: "center",
  paddingHorizontal: Platform.OS === "android" ? 0 : 8,
  overflow: "hidden",
},

});
