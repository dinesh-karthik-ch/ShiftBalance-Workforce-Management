import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export function ThemeToggle({ colors, theme, chooseTheme }) {
  const next = theme === "dark" ? "light" : "dark";
  return <Pressable accessibilityRole="button" accessibilityLabel={`Switch to ${next} mode`} onPress={() => chooseTheme(next)} style={({ pressed }) => ({ width: 46, height: 46, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: pressed ? colors.subdued : colors.surface, borderWidth: 1, borderColor: colors.border })}><Ionicons name={theme === "dark" ? "sunny-outline" : "moon-outline"} size={22} color={colors.accent} /></Pressable>;
}

export function Action({ label, onPress, colors, secondary = false, danger = false, disabled = false, style }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [
    { minHeight: 48, alignItems: "center", justifyContent: "center", borderRadius: 12, paddingHorizontal: 18,
      backgroundColor: danger ? colors.dangerSurface : secondary ? colors.surface : colors.button,
      borderWidth: secondary || danger ? 1 : 0, borderColor: danger ? colors.danger : colors.border,
      opacity: disabled ? .5 : pressed ? .82 : 1, transform: [{ scale: pressed && !disabled ? .985 : 1 }],
      elevation: secondary || danger ? 0 : 2 }, style,
  ]}><Text style={{ color: danger ? colors.danger : secondary ? colors.text : colors.onButton, fontSize: 15, fontWeight: "700", textAlign: "center", letterSpacing: .1 }}>{label}</Text></Pressable>;
}

export function Link({ label, onPress, colors, danger = false, style, icon }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [{ minHeight: 44, paddingVertical: 9, paddingHorizontal: 2, alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 5, opacity: pressed ? .65 : 1 }, style]}>{icon ? <Ionicons name={icon} color={danger ? colors.danger : colors.accent} size={17} /> : null}<Text style={{ color: danger ? colors.danger : colors.accent, fontSize: 14, fontWeight: "700" }}>{label}</Text></Pressable>;
}

export function Field({ label, value, onChangeText, colors, placeholder, secureTextEntry, autoCapitalize, keyboardType, multiline }) {
  const [focused, setFocused] = useState(false);
  return <View style={{ marginBottom: 17 }}><Text style={{ fontSize: 13, fontWeight: "700", color: colors.text, marginBottom: 8, letterSpacing: .1 }}>{label}</Text><TextInput
    accessibilityLabel={label} value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={colors.muted}
    secureTextEntry={secureTextEntry} autoCapitalize={autoCapitalize} keyboardType={keyboardType} multiline={multiline}
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
    style={{ minHeight: multiline ? 104 : 49, borderWidth: focused ? 2 : 1, borderColor: focused ? colors.teal : colors.border, borderRadius: 11, paddingHorizontal: 14, paddingVertical: 11,
      backgroundColor: colors.surface, color: colors.text, fontSize: 16, textAlignVertical: multiline ? "top" : "center" }}
  /></View>;
}

export function Surface({ children, colors, style }) {
  return <View style={[{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 18, elevation: 1 }, style]}>{children}</View>;
}
export function Heading({ title, detail, colors, action }) {
  return <View style={{ marginTop: 29, marginBottom: 15, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }}><View style={{ flex: 1 }}><Text style={{ color: colors.text, fontSize: 21, fontWeight: "800", letterSpacing: -.55 }}>{title}</Text>{detail ? <Text style={{ color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 4 }}>{detail}</Text> : null}</View>{action}</View>;
}
export function Empty({ text, colors }) {
  return <View style={{ padding: 21, borderWidth: 1, borderStyle: "dashed", borderColor: colors.border, borderRadius: 14, backgroundColor: colors.surface }}><Text style={{ color: colors.muted, fontSize: 14, lineHeight: 22 }}>{text}</Text></View>;
}
export function Badge({ text, colors, tone = "neutral" }) {
  const backgroundColor = tone === "danger" ? colors.dangerSurface : tone === "warning" ? colors.warningSurface : colors.successSurface;
  const color = tone === "danger" ? colors.danger : tone === "warning" ? colors.warning : colors.success;
  return <Text style={{ backgroundColor, color, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 7, overflow: "hidden", fontSize: 12, fontWeight: "700", textTransform: "capitalize" }}>{text}</Text>;
}
export function Row({ label, detail, right, colors, onPress, icon }) {
  const content = <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 16, borderBottomWidth: 1, borderColor: colors.border }}>{icon ? <View style={{ width: 40, height: 40, borderRadius: 11, backgroundColor: colors.subdued, alignItems: "center", justifyContent: "center" }}><Ionicons name={icon} color={colors.accent} size={21} /></View> : null}<View style={{ flex: 1, minWidth: 0 }}><Text style={{ color: colors.text, fontSize: 15, fontWeight: "700", lineHeight: 21 }}>{label}</Text>{detail ? <Text style={{ color: colors.muted, fontSize: 13, lineHeight: 18, marginTop: 3 }}>{detail}</Text> : null}</View>{right || (onPress ? <Ionicons name="chevron-forward" color={colors.muted} size={18} accessibilityElementsHidden /> : null)}</View>;
  return onPress ? <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ backgroundColor: pressed ? colors.subdued : "transparent", borderRadius: 9 })}>{content}</Pressable> : content;
}
