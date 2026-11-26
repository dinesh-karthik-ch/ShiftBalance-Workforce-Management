import { useState } from "react";
import { Modal, Platform, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { dateLabel } from "./theme";

function toDate(value, mode) {
  if (mode === "time") {
    const [hours, minutes] = (value || "09:00").split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
  }
  if (!value) return new Date();
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

function fromDate(date, mode) {
  if (mode === "time") return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function PickerField({ label, mode, value, onChange, colors, minimumDate }) {
  const [visible, setVisible] = useState(false);
  const [draft, setDraft] = useState(toDate(value, mode));
  const date = toDate(value, mode);
  const minimum = minimumDate ? toDate(minimumDate, "date") : undefined;
  const display = value ? mode === "time" ? date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) : dateLabel(value, { weekday: "short", month: "short", day: "numeric", year: "numeric" }) : mode === "time" ? "Choose a time" : "Choose a date";

  function open() {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: date, mode, is24Hour: true, minimumDate: minimum,
        onValueChange: (_, selected) => { if (selected) onChange(fromDate(selected, mode)); },
      });
    } else {
      setDraft(date);
      setVisible(true);
    }
  }

  return <View style={{ marginBottom: 16 }}>
    <Text style={{ color: colors.text, fontSize: 13, fontWeight: "700", marginBottom: 8 }}>{label}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${display}`} onPress={open} style={({ pressed }) => ({ minHeight: 54, borderWidth: 1, borderColor: colors.border, borderRadius: 12, backgroundColor: pressed ? colors.subdued : colors.surface, flexDirection: "row", alignItems: "center", paddingHorizontal: 14, gap: 12 })}>
      <Ionicons name={mode === "time" ? "time-outline" : "calendar-outline"} size={21} color={colors.accent} />
      <Text style={{ flex: 1, color: value ? colors.text : colors.muted, fontSize: 15, fontWeight: value ? "600" : "500" }}>{display}</Text>
      <Ionicons name="chevron-down" size={17} color={colors.muted} />
    </Pressable>
    {Platform.OS === "ios" && <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}><View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "#0008" }}><View style={{ backgroundColor: colors.surface, padding: 20, paddingBottom: 38, borderTopLeftRadius: 20, borderTopRightRadius: 20 }}><Text style={{ color: colors.text, fontSize: 19, fontWeight: "700" }}>{label}</Text><DateTimePicker value={draft} mode={mode} display="spinner" minimumDate={minimum} onValueChange={(_, selected) => selected && setDraft(selected)} /><Pressable accessibilityRole="button" onPress={() => { onChange(fromDate(draft, mode)); setVisible(false); }} style={{ minHeight: 48, alignItems: "center", justifyContent: "center", borderRadius: 11, backgroundColor: colors.button }}><Text style={{ color: colors.onButton, fontWeight: "700" }}>Done</Text></Pressable></View></View></Modal>}
  </View>;
}
