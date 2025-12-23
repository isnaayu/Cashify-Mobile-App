import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import colors from '@/theme/colors';
import { categoryService } from '@/services/categoryService';
import CategoryFormModal from './CategoryFormModal';
import { useRouter } from 'expo-router';

export default function CategoryManagementScreen() {
  const router = useRouter();

  const [categories, setCategories] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState<any | null>(null);

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const fetchCategories = async () => {
    try {
      const data = await categoryService.getCategories();
      setCategories(data);
      setFiltered(data);
    } catch (err) {
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (text: string) => {
    setSearch(text);
    if (text.trim() === '') {
      setFiltered(categories);
    } else {
      const filteredData = categories.filter((item) =>
        item.name.toLowerCase().includes(text.toLowerCase())
      );
      setFiltered(filteredData);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    try {
      await categoryService.deleteCategory(deleteId);
      setShowDeleteModal(false);
      setDeleteId(null);
      fetchCategories();
    } catch (err) {
      console.error('Error deleting category:', err);
    }
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
    setShowDeleteModal(true);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: item.color + '20' }]}
      onPress={() => {
        setEditData(item);
        setShowModal(true);
      }}>
      <View style={[styles.iconWrapper, { backgroundColor: item.color + '15' }]}>
        <MaterialCommunityIcons name={item.icon as any} size={26} color={item.color} />
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.type}>{item.type}</Text>
      </View>
      <TouchableOpacity onPress={() => handleDelete(item.id)}>
        <MaterialCommunityIcons name="delete" size={22} color="#dc2626" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.purple} />
        <Text style={{ marginTop: 10 }}>Load Category...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* 🔙 Header dengan Back dan Search */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.purple} />
        </TouchableOpacity>
        <Text style={styles.title}>Category Management</Text>
      </View>

      <TextInput
        placeholder="Search by category name..."
        placeholderTextColor="#999"
        style={styles.searchInput}
        value={search}
        onChangeText={handleSearch}
      />

      {/* 📃 List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      {/* ➕ Button Tambah */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => {
          setEditData(null);
          setShowModal(true);
        }}>
        <Ionicons name="add" size={28} color="#fff" />
        <Text style={styles.addText}>Add</Text>
      </TouchableOpacity>

      {/* ✍️ Form Modal */}
      <CategoryFormModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={fetchCategories}
        initialData={editData}
      />

      {/* 🗑️ Modal Konfirmasi Hapus */}
      <Modal visible={showDeleteModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <MaterialCommunityIcons name="alert-circle-outline" size={48} color="#dc2626" />
            <Text style={styles.modalTitle}>Delete Category?</Text>
            <Text style={styles.modalMessage}>Are you sure want to delete this category?</Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowDeleteModal(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton]}
                onPress={handleConfirmDelete}>
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa', paddingHorizontal: 16, paddingTop: 20 },

  // 🔙 Header
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  backButton: { marginRight: 10 },
  title: { fontSize: 20, fontWeight: '700', color: colors.purple },

  // 🔍 Search
  searchInput: {
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 16,
  },

  // 📃 Card
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  iconWrapper: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#333' },
  type: { fontSize: 13, color: '#777' },

  // ➕ Add Button
  addButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: colors.purple,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  addText: { color: '#fff', fontWeight: '600', marginLeft: 6 },

  // 🌀 Loading
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // 🗑️ Modal Konfirmasi
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: { fontSize: 18, fontWeight: '700', marginTop: 10, color: '#111' },
  modalMessage: { fontSize: 14, color: '#555', marginVertical: 10, textAlign: 'center' },
  modalButtons: { flexDirection: 'row', marginTop: 15 },
  modalButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginHorizontal: 6,
    alignItems: 'center',
  },
  cancelButton: { backgroundColor: '#f3f4f6' },
  deleteButton: { backgroundColor: '#dc2626' },
  cancelText: { color: '#333', fontWeight: '600' },
  deleteText: { color: '#fff', fontWeight: '600' },
});
