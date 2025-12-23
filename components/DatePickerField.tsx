import React from "react";
import { View, Text, TouchableOpacity, Platform, StyleSheet } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import dayjs from "dayjs";

export default function DatePickerField({ label, value, onChange }: any) {
  const [showPicker, setShowPicker] = React.useState(false);

  const handleChange = (_: any, selectedDate?: Date) => {
    if (Platform.OS !== "ios") setShowPicker(false);
    if (selectedDate) onChange(selectedDate);
  };

  return (
    <View style={{ marginVertical: 6 }}>
      {label && <Text style={styles.label}>{label}</Text>}

      {Platform.OS === "web" ? (
        <input
          type="date"
          value={dayjs(value).format("YYYY-MM-DD")}
          onChange={(e) => onChange(new Date(e.target.value))}
          style={styles.webDateInput}
        />
      ) : (
        <>
          <TouchableOpacity
            onPress={() => setShowPicker(true)}
          >
            <Text>{dayjs(value).format("DD MMM YYYY")}</Text>
          </TouchableOpacity>

          {showPicker && (
            <DateTimePicker
              value={value}
              mode="date"
              display="default"
              onChange={handleChange}
            />
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { marginBottom: 4, fontWeight: "500" },
  webDateInput: {
    padding: 8,
    marginBottom: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ccc',
    borderStyle: 'solid',
  },
});
