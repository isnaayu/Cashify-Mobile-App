import React, { useEffect,useState} from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import ColorPicker from 'react-native-wheel-color-picker';
import colors from '@/theme/colors';
import { categoryService } from '@/services/categoryService';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: any;
}

export default function CategoryFormModal({ visible, onClose, onSuccess, initialData }: Props) {
  const [name, setName] = useState(initialData?.name || '');
  const [type, setType] = useState<'Income' | 'Expense'>(initialData?.type || 'Expense');
  const [selectedIcon, setSelectedIcon] = useState(initialData?.icon || 'gift');
  const [selectedColor, setSelectedColor] = useState(initialData?.color || '#3B82F6');
  const [showColorPicker, setShowColorPicker] = useState(false);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setType(initialData.type || 'Expense');
      setSelectedIcon(initialData.icon || 'gift');
      setSelectedColor(initialData.color || '#3B82F6');
    } else {
      setName('');
      setType('Expense');
      setSelectedIcon('gift');
      setSelectedColor('#3B82F6');
    }
  }, [initialData, visible]);
  
  const iconList = [
    'gift', 'cart', 'home', 'wallet', 'food', 'car',
    'music-note', 'truck', 'cake', 'cash', 'book', 'heart'
  ];

  const handleSave = async () => {
    if (!name.trim()) return;
    try {
      if (initialData) {
        await categoryService.updateCategory(initialData.id, {
          name,
          type,
          icon: selectedIcon,
          color: selectedColor,
        });
      } else {
        await categoryService.addCategory({
          name,
          type,
          icon: selectedIcon,
          color: selectedColor,
        });
      }
      await Promise.resolve(onSuccess());
      onClose();
    } catch (err: any) {
      console.error('Error saving category:', err?.message || err);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.box}>
          <Text style={styles.title}>
            {initialData ? 'Edit Category' : 'Add Category'}
          </Text>

          <ScrollView showsVerticalScrollIndicator={false}>
            <TextInput
              style={styles.input}
              placeholder="Category Name"
              value={name}
              onChangeText={setName}
            />

            <View style={styles.typeSelector}>
              <TouchableOpacity
                onPress={() => setType('Income')}
                style={[styles.typeButton, type === 'Income' && styles.typeActive]}>
                <Text style={[styles.typeText, type === 'Income' && styles.typeTextActive]}>
                  Income
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setType('Expense')}
                style={[styles.typeButton, type === 'Expense' && styles.typeActive]}>
                <Text style={[styles.typeText, type === 'Expense' && styles.typeTextActive]}>
                  Expense
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Choose Icon</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {iconList.map((icon) => (
                <TouchableOpacity
                  key={icon}
                  style={[
                    styles.iconPick,
                    selectedIcon === icon && { backgroundColor: selectedColor + '33', borderColor: selectedColor },
                  ]}
                  onPress={() => setSelectedIcon(icon)}
                >
                  <MaterialCommunityIcons name={icon as any} size={26} color={selectedColor} />
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.colorContainer}>
              <TouchableOpacity
                style={styles.colorButton}
                onPress={() => setShowColorPicker(!showColorPicker)}>
                <View style={[styles.colorPreview, { backgroundColor: selectedColor }]} />
                <Text style={styles.colorText}>
                  {showColorPicker ? 'Hide Picker' : 'Choose Color'}
                </Text>
              </TouchableOpacity>

              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <TouchableOpacity onPress={onClose} style={styles.cancelSmall}>
                  <Text style={{ color: colors.red }}>Cancel</Text>
                </TouchableOpacity>

                {showColorPicker && (
                  <TouchableOpacity onPress={handleSave} style={styles.saveSmall}>
                    <Text style={{ color: colors.purple, fontWeight: '600' }}>Save</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Color Picker */}
            {showColorPicker && (
              <View style={{ height: 200, marginTop: 10 }}>
                <ColorPicker
                  color={selectedColor}
                  onColorChange={(color: string) => setSelectedColor(color)}
                  thumbSize={25}
                  sliderSize={25}
                  noSnap
                  row={false}
                />
              </View>
            )}

            {!showColorPicker && (
              <TouchableOpacity style={styles.submitButton} onPress={handleSave}>
                <Text style={styles.submitText}>{initialData ? 'Update' : 'Save'}</Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', backgroundColor: '#00000077', padding: 20 },
  box: { backgroundColor: '#fff', borderRadius: 16, padding: 20, maxHeight: '90%' },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 12, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 12 },
  typeSelector: { flexDirection: 'row', marginBottom: 12 },
  typeButton: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  typeActive: { backgroundColor: colors.purple + '15', borderColor: colors.purple },
  typeText: { color: '#555' },
  typeTextActive: { color: colors.purple, fontWeight: '600' },
  label: { fontWeight: '600', marginBottom: 6 },
  iconPick: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 10,
  },
  colorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  colorButton: { flexDirection: 'row', alignItems: 'center' },
  colorPreview: { width: 24, height: 24, borderRadius: 12, marginRight: 8 },
  colorText: { color: '#333', fontWeight: '500' },
  cancelSmall: { paddingHorizontal: 8, paddingVertical: 4 },
  saveSmall: { paddingHorizontal: 8, paddingVertical: 4, marginLeft: 6 },
  submitButton: { backgroundColor: colors.purple, paddingVertical: 12, borderRadius: 10, marginTop: 20 },
  submitText: { color: '#fff', textAlign: 'center', fontWeight: '600' },
});
